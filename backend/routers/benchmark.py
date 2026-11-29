from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, desc
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

from database import get_db
from dependencies.auth import get_current_user
from models.user import User
from models.benchmark import PipelineBenchmarkRun, PipelineStageMetric

router = APIRouter()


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

    class Config:
        from_attributes = True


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

    run = query.order_by(desc(PipelineBenchmarkRun.created_at)).first()
    if not run:
        return None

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
                completed_at=s.completed_at
            )
            for s in run.stage_metrics
        ]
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
        query.order_by(desc(PipelineBenchmarkRun.created_at))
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
