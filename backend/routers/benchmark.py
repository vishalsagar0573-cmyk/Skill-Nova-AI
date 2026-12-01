import json
import os
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, desc
from pydantic import BaseModel, Field, field_serializer
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone

from database import get_db
from dependencies.auth import get_current_user
from models.user import User
from models.benchmark import PipelineBenchmarkRun, PipelineStageMetric

router = APIRouter()


def _serialize_utc_dt(dt: Optional[datetime]) -> Optional[str]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.isoformat() + "Z"
    return dt.astimezone(timezone.utc).replace(tzinfo=None).isoformat() + "Z"


# =============================================================================
# RESPONSE SCHEMAS
# =============================================================================

class StageMetricResponse(BaseModel):
    id: int
    stage_name: str
    parent_stage: Optional[str] = None
    order_index: int
    duration_ms: float
    status: str
    error_type: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    @field_serializer("started_at", "completed_at")
    def serialize_dt(self, dt: Optional[datetime]) -> Optional[str]:
        return _serialize_utc_dt(dt)

    class Config:
        from_attributes = True


class BenchmarkRunResponse(BaseModel):
    id: int
    pipeline_type: str
    total_duration_ms: float
    status: str
    error_message: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    stages: List[StageMetricResponse] = []

    @field_serializer("started_at", "completed_at", "created_at")
    def serialize_dt(self, dt: Optional[datetime]) -> Optional[str]:
        return _serialize_utc_dt(dt)

    class Config:
        from_attributes = True


class LatestByTypeResponse(BaseModel):
    overall: Optional[BenchmarkRunResponse] = None
    resume_upload: Optional[BenchmarkRunResponse] = None
    career_prediction: Optional[BenchmarkRunResponse] = None
    learning_path_generation: Optional[BenchmarkRunResponse] = None
    by_type: Dict[str, BenchmarkRunResponse] = {}


class BenchmarkSummaryResponse(BaseModel):
    total_runs: int
    successful_runs: int
    failed_runs: int
    avg_duration_ms: Optional[float] = None
    min_duration_ms: Optional[float] = None
    max_duration_ms: Optional[float] = None
    pipelines: Dict[str, Any] = {}
    slowest_stage: Optional[Dict[str, Any]] = None


class StageDescriptionResponse(BaseModel):
    stage_name: str
    pipeline_type: str
    avg_duration_ms: float
    total_executions: int


# =============================================================================
# ENDPOINTS
# =============================================================================

def _to_run_response(run: PipelineBenchmarkRun) -> BenchmarkRunResponse:
    return BenchmarkRunResponse(
        id=run.id,
        pipeline_type=run.pipeline_type,
        total_duration_ms=run.total_duration_ms,
        status=run.status,
        error_message=run.error_message,
        started_at=run.started_at,
        completed_at=run.completed_at,
        created_at=run.created_at,
        stages=[
            StageMetricResponse(
                id=s.id,
                stage_name=s.stage_name,
                parent_stage=s.parent_stage,
                order_index=s.order_index,
                duration_ms=s.duration_ms,
                status=s.status,
                error_type=s.error_type,
                started_at=s.started_at,
                completed_at=s.completed_at,
            )
            for s in run.stage_metrics
        ],
    )


@router.get("/pipeline/latest", response_model=Optional[BenchmarkRunResponse])
def get_latest_benchmark(
    pipeline_type: Optional[str] = Query(None, description="Filter by pipeline type"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Returns the most recent benchmark run for the authenticated user."""
    query = (
        db.query(PipelineBenchmarkRun)
        .options(joinedload(PipelineBenchmarkRun.stage_metrics))
        .filter(PipelineBenchmarkRun.user_id == current_user.id)
    )
    if pipeline_type:
        query = query.filter(PipelineBenchmarkRun.pipeline_type == pipeline_type)

    run = query.order_by(desc(PipelineBenchmarkRun.created_at), desc(PipelineBenchmarkRun.id)).first()
    if not run:
        return None

    return _to_run_response(run)


@router.get("/pipeline/latest-by-type", response_model=LatestByTypeResponse)
def get_latest_benchmark_by_type(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns the latest SUCCESSFUL execution for each pipeline type and overall
    for the authenticated user, using a single window-function query.
    """
    ranked_subq = (
        db.query(
            PipelineBenchmarkRun.id.label("run_id"),
            func.row_number()
            .over(
                partition_by=PipelineBenchmarkRun.pipeline_type,
                order_by=(
                    desc(PipelineBenchmarkRun.created_at),
                    desc(PipelineBenchmarkRun.id),
                ),
            )
            .label("rn"),
        )
        .filter(
            PipelineBenchmarkRun.user_id == current_user.id,
            PipelineBenchmarkRun.status == "success",
        )
        .subquery()
    )

    latest_runs = (
        db.query(PipelineBenchmarkRun)
        .options(joinedload(PipelineBenchmarkRun.stage_metrics))
        .join(ranked_subq, PipelineBenchmarkRun.id == ranked_subq.c.run_id)
        .filter(ranked_subq.c.rn == 1)
        .order_by(desc(PipelineBenchmarkRun.created_at), desc(PipelineBenchmarkRun.id))
        .all()
    )

    by_type: Dict[str, BenchmarkRunResponse] = {}
    overall_run: Optional[BenchmarkRunResponse] = None

    for run in latest_runs:
        resp = _to_run_response(run)
        by_type[run.pipeline_type] = resp
        if overall_run is None:
            overall_run = resp

    return LatestByTypeResponse(
        overall=overall_run,
        resume_upload=by_type.get("resume_upload"),
        career_prediction=by_type.get("career_prediction"),
        learning_path_generation=by_type.get("learning_path_generation"),
        by_type=by_type,
    )


@router.get("/pipeline/history", response_model=List[BenchmarkRunResponse])
def get_benchmark_history(
    pipeline_type: Optional[str] = Query(None, description="Filter by pipeline type"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Returns paginated benchmark history for the authenticated user."""
    query = (
        db.query(PipelineBenchmarkRun)
        .options(joinedload(PipelineBenchmarkRun.stage_metrics))
        .filter(PipelineBenchmarkRun.user_id == current_user.id)
    )
    if pipeline_type:
        query = query.filter(PipelineBenchmarkRun.pipeline_type == pipeline_type)

    runs = (
        query.order_by(desc(PipelineBenchmarkRun.created_at), desc(PipelineBenchmarkRun.id))
        .offset(skip)
        .limit(limit)
        .all()
    )

    # Deduplicate due to joinedload producing repeated parent rows
    seen_ids = set()
    unique_runs = []
    for run in runs:
        if run.id not in seen_ids:
            seen_ids.add(run.id)
            unique_runs.append(run)

    return [
        BenchmarkRunResponse(
            id=run.id,
            pipeline_type=run.pipeline_type,
            total_duration_ms=run.total_duration_ms,
            status=run.status,
            error_message=run.error_message,
            started_at=run.started_at,
            completed_at=run.completed_at,
            created_at=run.created_at,
            stages=[
                StageMetricResponse(
                    id=s.id,
                    stage_name=s.stage_name,
                    parent_stage=s.parent_stage,
                    order_index=s.order_index,
                    duration_ms=s.duration_ms,
                    status=s.status,
                    error_type=s.error_type,
                    started_at=s.started_at,
                    completed_at=s.completed_at
                )
                for s in run.stage_metrics
            ]
        )
        for run in unique_runs
    ]


@router.get("/pipeline/summary", response_model=BenchmarkSummaryResponse)
def get_benchmark_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Returns aggregate benchmark statistics for the authenticated user."""
    user_id = current_user.id

    # Overall aggregates
    overall = (
        db.query(
            func.count(PipelineBenchmarkRun.id).label("total"),
            func.avg(PipelineBenchmarkRun.total_duration_ms).label("avg_ms"),
            func.min(PipelineBenchmarkRun.total_duration_ms).label("min_ms"),
            func.max(PipelineBenchmarkRun.total_duration_ms).label("max_ms"),
        )
        .filter(PipelineBenchmarkRun.user_id == user_id)
        .first()
    )

    total_runs = overall.total or 0
    successful = (
        db.query(func.count(PipelineBenchmarkRun.id))
        .filter(PipelineBenchmarkRun.user_id == user_id, PipelineBenchmarkRun.status == "success")
        .scalar()
    ) or 0
    failed = total_runs - successful

    # Per-pipeline breakdown
    pipeline_stats = (
        db.query(
            PipelineBenchmarkRun.pipeline_type,
            func.count(PipelineBenchmarkRun.id).label("count"),
            func.avg(PipelineBenchmarkRun.total_duration_ms).label("avg_ms"),
        )
        .filter(PipelineBenchmarkRun.user_id == user_id)
        .group_by(PipelineBenchmarkRun.pipeline_type)
        .all()
    )
    pipelines = {
        row.pipeline_type: {
            "total_runs": row.count,
            "avg_duration_ms": round(float(row.avg_ms), 3) if row.avg_ms else 0.0
        }
        for row in pipeline_stats
    }

    # Slowest stage (average across all runs for this user)
    slowest = (
        db.query(
            PipelineStageMetric.stage_name,
            func.avg(PipelineStageMetric.duration_ms).label("avg_ms"),
            func.count(PipelineStageMetric.id).label("count"),
        )
        .join(PipelineBenchmarkRun, PipelineStageMetric.run_id == PipelineBenchmarkRun.id)
        .filter(PipelineBenchmarkRun.user_id == user_id)
        .group_by(PipelineStageMetric.stage_name)
        .order_by(func.avg(PipelineStageMetric.duration_ms).desc())
        .first()
    )
    slowest_stage = None
    if slowest:
        slowest_stage = {
            "stage_name": slowest.stage_name,
            "avg_duration_ms": round(float(slowest.avg_ms), 3),
            "total_executions": slowest.count
        }

    return BenchmarkSummaryResponse(
        total_runs=total_runs,
        successful_runs=successful,
        failed_runs=failed,
        avg_duration_ms=round(float(overall.avg_ms), 3) if overall.avg_ms else None,
        min_duration_ms=round(float(overall.min_ms), 3) if overall.min_ms else None,
        max_duration_ms=round(float(overall.max_ms), 3) if overall.max_ms else None,
        pipelines=pipelines,
        slowest_stage=slowest_stage
    )


@router.get("/stages", response_model=List[StageDescriptionResponse])
def get_all_stages(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Returns all distinct instrumented stage names with execution statistics."""
    user_id = current_user.id

    rows = (
        db.query(
            PipelineStageMetric.stage_name,
            PipelineBenchmarkRun.pipeline_type,
            func.avg(PipelineStageMetric.duration_ms).label("avg_ms"),
            func.count(PipelineStageMetric.id).label("count"),
        )
        .join(PipelineBenchmarkRun, PipelineStageMetric.run_id == PipelineBenchmarkRun.id)
        .filter(PipelineBenchmarkRun.user_id == user_id)
        .group_by(PipelineStageMetric.stage_name, PipelineBenchmarkRun.pipeline_type)
        .order_by(PipelineBenchmarkRun.pipeline_type, PipelineStageMetric.stage_name)
        .all()
    )

    return [
        StageDescriptionResponse(
            stage_name=row.stage_name,
            pipeline_type=row.pipeline_type,
            avg_duration_ms=round(float(row.avg_ms), 3),
            total_executions=row.count
        )
        for row in rows
    ]


# =============================================================================
# READ-ONLY OFFLINE BENCHMARK REPORT ENDPOINT (PHASE 2 INTEGRATION)
# =============================================================================

OFFLINE_BENCHMARK_JSON_PATH = str(
    Path(__file__).resolve().parent.parent
    / "ml"
    / "evaluation"
    / "results"
    / "offline_benchmarks"
    / "career_model_benchmark.json"
)


def _sanitize_offline_report(raw: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Validates required top-level fields and strips local filesystem paths
    before returning offline benchmark results to the frontend.
    """
    if not isinstance(raw, dict):
        return None
    models = raw.get("models")
    ds_val = raw.get("dataset_validation")
    if not isinstance(models, list) or not models or not isinstance(ds_val, dict):
        return None

    for m in models:
        if not isinstance(m, dict) or not all(
            k in m for k in ("model_name", "holdout_metrics", "cv_metrics", "timing", "resources")
        ):
            return None

    sanitized_ds = dict(ds_val)
    if "dataset_path" in sanitized_ds and sanitized_ds["dataset_path"]:
        sanitized_ds["dataset_name"] = os.path.basename(str(sanitized_ds["dataset_path"]))
        sanitized_ds.pop("dataset_path", None)

    return {
        "timestamp_utc": raw.get("timestamp_utc"),
        "dataset_validation": sanitized_ds,
        "features": raw.get("features", []),
        "classes": raw.get("classes", []),
        "random_state": raw.get("random_state"),
        "train_test_split": raw.get("train_test_split", {}),
        "cv_config": raw.get("cv_config"),
        "environment": raw.get("environment", {}),
        "models": models,
    }


@router.get("/offline/latest")
def get_latest_offline_benchmark(
    current_user: User = Depends(get_current_user),
) -> Dict[str, Any]:
    """
    Read-only endpoint returning the latest completed offline career-prediction
    benchmark JSON report. Never executes benchmarks or exposes local paths.
    """
    if not os.path.isfile(OFFLINE_BENCHMARK_JSON_PATH):
        return {
            "available": False,
            "status": "not_run",
            "reason": "Offline benchmark report has not been generated yet.",
            "report": None,
        }

    try:
        with open(OFFLINE_BENCHMARK_JSON_PATH, "r", encoding="utf-8") as f:
            raw = json.load(f)
    except Exception:
        return {
            "available": False,
            "status": "invalid",
            "reason": "Offline benchmark report could not be parsed.",
            "report": None,
        }

    sanitized = _sanitize_offline_report(raw)
    if sanitized is None:
        return {
            "available": False,
            "status": "invalid",
            "reason": "Offline benchmark report is incomplete or invalid.",
            "report": None,
        }

    return {
        "available": True,
        "status": "completed",
        "reason": None,
        "report": sanitized,
    }
