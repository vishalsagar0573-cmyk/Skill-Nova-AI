from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


def utcnow_naive() -> datetime:
    """
    Returns the current UTC timestamp as a naive datetime (tzinfo=None).
    Convention: All benchmark DateTime columns are TIMESTAMP WITHOUT TIME ZONE
    and store UTC values consistently without local timezone conversion.
    """
    return datetime.now(timezone.utc).replace(tzinfo=None)


class PipelineBenchmarkRun(Base):
    __tablename__ = "pipeline_benchmark_runs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    pipeline_type = Column(String, index=True, nullable=False)
    total_duration_ms = Column(Float, nullable=False, default=0.0)
    status = Column(String, default="success", index=True, nullable=False)
    error_message = Column(Text, nullable=True)
    started_at = Column(DateTime, default=utcnow_naive, nullable=False)
    completed_at = Column(DateTime, default=utcnow_naive, nullable=False)
    created_at = Column(DateTime, default=utcnow_naive, nullable=False)

    stage_metrics = relationship(
        "PipelineStageMetric",
        back_populates="benchmark_run",
        cascade="all, delete-orphan",
        order_by="PipelineStageMetric.order_index",
    )
    user = relationship("User", backref="benchmark_runs")


class PipelineStageMetric(Base):
    __tablename__ = "pipeline_stage_metrics"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(
        Integer,
        ForeignKey("pipeline_benchmark_runs.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    stage_name = Column(String, index=True, nullable=False)
    parent_stage = Column(String, nullable=True)
    order_index = Column(Integer, default=0, nullable=False)
    duration_ms = Column(Float, nullable=False, default=0.0)
    status = Column(String, default="success", nullable=False)
    error_type = Column(String, nullable=True)
    started_at = Column(DateTime, default=utcnow_naive, nullable=False)
    completed_at = Column(DateTime, default=utcnow_naive, nullable=False)

    benchmark_run = relationship("PipelineBenchmarkRun", back_populates="stage_metrics")
