from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class PipelineBenchmarkRun(Base):
    __tablename__ = "pipeline_benchmark_runs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    pipeline_type = Column(String, index=True, nullable=False)
    total_duration_ms = Column(Float, nullable=False, default=0.0)
    status = Column(String, default="success", index=True, nullable=False)
    error_message = Column(Text, nullable=True)
    started_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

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
    started_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    benchmark_run = relationship("PipelineBenchmarkRun", back_populates="stage_metrics")
