import time
from datetime import datetime, timezone
from contextlib import contextmanager
from typing import Dict, Any, List, Optional
import logging

logger = logging.getLogger("pipeline_profiler")


def _utcnow_naive() -> datetime:
    """
    Returns naive UTC datetime (tzinfo=None) to match PostgreSQL
    TIMESTAMP WITHOUT TIME ZONE columns without local timezone conversion.
    """
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _format_utc_iso(dt: Optional[datetime]) -> Optional[str]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.isoformat() + "Z"
    return dt.astimezone(timezone.utc).replace(tzinfo=None).isoformat() + "Z"


class StageMetricRecord:
    """Represents a single measured execution stage within a pipeline workflow."""

    def __init__(self, name: str, parent: Optional[str] = None, order_index: int = 0):
        self.name: str = name
        self.parent: Optional[str] = parent
        self.order_index: int = order_index
        self.start_perf: float = 0.0
        self.end_perf: float = 0.0
        self.duration_ms: float = 0.0
        self.status: str = "running"
        self.error_type: Optional[str] = None
        self.error_message: Optional[str] = None
        self.started_at: datetime = _utcnow_naive()
        self.completed_at: Optional[datetime] = None

    def finish(self, status: str = "success", error: Optional[Exception] = None):
        self.end_perf = time.perf_counter()
        self.duration_ms = max(0.0, round((self.end_perf - self.start_perf) * 1000, 3))
        self.status = status
        self.completed_at = _utcnow_naive()
        if error is not None:
            self.error_type = type(error).__name__
            self.error_message = str(error)[:500]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "stage_name": self.name,
            "parent_stage": self.parent,
            "order_index": self.order_index,
            "duration_ms": self.duration_ms,
            "status": self.status,
            "error_type": self.error_type,
            "error_message": self.error_message,
            "started_at": _format_utc_iso(self.started_at),
            "completed_at": _format_utc_iso(self.completed_at),
        }


class PipelineTimer:
    """
    High-resolution monotonic timer for tracking end-to-end and stage-level execution times.
    Thread-safe and request-isolated (no shared mutable global state).
    """

    def __init__(self, pipeline_type: str, user_id: Optional[int] = None):
        self.pipeline_type: str = pipeline_type
        self.user_id: Optional[int] = user_id
        self.start_perf: float = 0.0
        self.end_perf: float = 0.0
        self.total_duration_ms: float = 0.0
        self.status: str = "initialized"
        self.error_message: Optional[str] = None
        self.started_at: Optional[datetime] = None
        self.completed_at: Optional[datetime] = None
        self.stages: List[StageMetricRecord] = []
        self._stage_stack: List[str] = []
        self._order_counter: int = 0
        self.metadata: Dict[str, Any] = {}

    def start(self) -> "PipelineTimer":
        """Marks the beginning of the entire pipeline workflow."""
        self.start_perf = time.perf_counter()
        self.started_at = _utcnow_naive()
        self.status = "running"
        return self

    @contextmanager
    def track_stage(self, stage_name: str):
        """
        Context manager to measure the latency of an individual processing stage.
        Supports nesting and preserves timing even when exceptions are raised.
        """
        if self.status != "running":
            self.start()

        parent = self._stage_stack[-1] if self._stage_stack else None
        self._order_counter += 1
        metric = StageMetricRecord(name=stage_name, parent=parent, order_index=self._order_counter)
        metric.started_at = _utcnow_naive()
        metric.start_perf = time.perf_counter()

        self.stages.append(metric)
        self._stage_stack.append(stage_name)

        try:
            yield metric
            metric.finish(status="success")
        except Exception as exc:
            metric.finish(status="failed", error=exc)
            raise
        finally:
            if self._stage_stack and self._stage_stack[-1] == stage_name:
                self._stage_stack.pop()

    def record_stage_instant(
        self,
        stage_name: str,
        duration_ms: float,
        status: str = "success",
        error: Optional[Exception] = None,
        started_at: Optional[datetime] = None,
        completed_at: Optional[datetime] = None,
    ):
        """Manually records a stage metric when measured via a helper or callback."""
        parent = self._stage_stack[-1] if self._stage_stack else None
        self._order_counter += 1
        metric = StageMetricRecord(name=stage_name, parent=parent, order_index=self._order_counter)
        metric.duration_ms = max(0.0, round(duration_ms, 3))
        metric.status = status
        if started_at:
            metric.started_at = started_at
        metric.completed_at = completed_at or _utcnow_naive()
        if error:
            metric.error_type = type(error).__name__
            metric.error_message = str(error)[:500]
        self.stages.append(metric)

    def finish(self, status: str = "success", error_message: Optional[str] = None) -> "PipelineTimer":
        """Marks the completion of the entire pipeline workflow."""
        self.end_perf = time.perf_counter()
        if self.start_perf > 0:
            self.total_duration_ms = max(0.0, round((self.end_perf - self.start_perf) * 1000, 3))
        else:
            self.total_duration_ms = sum(s.duration_ms for s in self.stages if not s.parent)

        self.status = status
        self.completed_at = _utcnow_naive()
        if error_message:
            self.error_message = str(error_message)[:1000]
        return self

    def to_dict(self) -> Dict[str, Any]:
        """Serializes the timer run and all stages to a dictionary."""
        return {
            "pipeline_type": self.pipeline_type,
            "user_id": self.user_id,
            "status": self.status,
            "total_duration_ms": self.total_duration_ms,
            "started_at": _format_utc_iso(self.started_at),
            "completed_at": _format_utc_iso(self.completed_at),
            "stages": [s.to_dict() for s in self.stages],
            "metadata": self.metadata,
        }

    def save_to_db(self, db, user_id_override: Optional[int] = None) -> Optional[int]:
        """
        Safely persists the benchmark run and stage metrics to the database.
        Never raises exceptions to callers — guarantees core business workflow continues unhindered.
        """
        if self.completed_at is None:
            self.finish(status=self.status)

        try:
            from models.benchmark import PipelineBenchmarkRun, PipelineStageMetric

            uid = user_id_override if user_id_override is not None else self.user_id
            run_record = PipelineBenchmarkRun(
                user_id=uid,
                pipeline_type=self.pipeline_type,
                total_duration_ms=self.total_duration_ms,
                status=self.status,
                error_message=self.error_message,
                started_at=self.started_at,
                completed_at=self.completed_at,
            )
            db.add(run_record)
            db.flush()

            stage_records = []
            for s in self.stages:
                stage_records.append(
                    PipelineStageMetric(
                        run_id=run_record.id,
                        stage_name=s.name,
                        parent_stage=s.parent,
                        order_index=s.order_index,
                        duration_ms=s.duration_ms,
                        status=s.status,
                        error_type=s.error_type,
                        started_at=s.started_at,
                        completed_at=s.completed_at or s.started_at,
                    )
                )

            if stage_records:
                db.add_all(stage_records)

            db.commit()
            return run_record.id
        except Exception as e:
            logger.warning(f"Failed to persist benchmark metric to DB: {e}", exc_info=True)
            try:
                db.rollback()
            except Exception:
                pass
            return None
