"""
Tests for PipelineTimer — the reusable timing utility for SkillNova AI backend.
Validates accuracy, isolation, nesting, failure handling and DB persistence.
"""
import time
import pytest
from services.profiler import PipelineTimer, StageMetricRecord


# =============================================================================
# StageMetricRecord unit tests
# =============================================================================

class TestStageMetricRecord:
    def test_basic_creation(self):
        rec = StageMetricRecord(name="test_stage", parent=None, order_index=1)
        assert rec.name == "test_stage"
        assert rec.parent is None
        assert rec.order_index == 1
        assert rec.status == "running"
        assert rec.duration_ms == 0.0

    def test_finish_records_duration(self):
        rec = StageMetricRecord(name="timed")
        rec.start_perf = time.perf_counter()
        time.sleep(0.01)  # ~10ms
        rec.finish(status="success")
        assert rec.status == "success"
        assert rec.duration_ms > 0.0
        assert rec.completed_at is not None

    def test_finish_with_error(self):
        rec = StageMetricRecord(name="failing")
        rec.start_perf = time.perf_counter()
        err = ValueError("test error message")
        rec.finish(status="failed", error=err)
        assert rec.status == "failed"
        assert rec.error_type == "ValueError"
        assert "test error message" in rec.error_message

    def test_to_dict(self):
        rec = StageMetricRecord(name="dict_test", parent="parent_stage", order_index=5)
        rec.start_perf = time.perf_counter()
        rec.finish(status="success")
        d = rec.to_dict()
        assert d["stage_name"] == "dict_test"
        assert d["parent_stage"] == "parent_stage"
        assert d["order_index"] == 5
        assert d["status"] == "success"
        assert d["duration_ms"] >= 0.0


# =============================================================================
# PipelineTimer unit tests
# =============================================================================

class TestPipelineTimer:
    def test_initialization(self):
        timer = PipelineTimer("test_pipeline", user_id=42)
        assert timer.pipeline_type == "test_pipeline"
        assert timer.user_id == 42
        assert timer.status == "initialized"
        assert timer.stages == []

    def test_start_sets_state(self):
        timer = PipelineTimer("start_test")
        timer.start()
        assert timer.status == "running"
        assert timer.start_perf > 0
        assert timer.started_at is not None

    def test_finish_calculates_duration(self):
        timer = PipelineTimer("duration_test")
        timer.start()
        time.sleep(0.01)
        timer.finish("success")
        assert timer.status == "success"
        assert timer.total_duration_ms > 0.0
        assert timer.completed_at is not None

    def test_track_stage_records_timing(self):
        timer = PipelineTimer("stage_test")
        timer.start()
        with timer.track_stage("stage_a"):
            time.sleep(0.005)
        timer.finish("success")

        assert len(timer.stages) == 1
        assert timer.stages[0].name == "stage_a"
        assert timer.stages[0].status == "success"
        assert timer.stages[0].duration_ms > 0.0

    def test_multiple_stages_independent(self):
        timer = PipelineTimer("multi_stage")
        timer.start()
        with timer.track_stage("first"):
            time.sleep(0.005)
        with timer.track_stage("second"):
            time.sleep(0.005)
        timer.finish("success")

        assert len(timer.stages) == 2
        assert timer.stages[0].name == "first"
        assert timer.stages[1].name == "second"
        assert timer.stages[0].order_index < timer.stages[1].order_index

    def test_nested_stages(self):
        timer = PipelineTimer("nested_test")
        timer.start()
        with timer.track_stage("parent"):
            with timer.track_stage("child"):
                time.sleep(0.002)
        timer.finish("success")

        assert len(timer.stages) == 2
        parent_stage = timer.stages[0]
        child_stage = timer.stages[1]
        assert parent_stage.name == "parent"
        assert child_stage.name == "child"
        assert child_stage.parent == "parent"

    def test_stage_failure_preserves_timing(self):
        timer = PipelineTimer("failure_test")
        timer.start()
        with pytest.raises(RuntimeError):
            with timer.track_stage("failing_stage"):
                time.sleep(0.005)
                raise RuntimeError("simulated error")
        timer.finish("failed", error_message="simulated error")

        assert len(timer.stages) == 1
        stage = timer.stages[0]
        assert stage.status == "failed"
        assert stage.duration_ms > 0.0
        assert stage.error_type == "RuntimeError"

    def test_record_stage_instant(self):
        timer = PipelineTimer("instant_test")
        timer.start()
        timer.record_stage_instant("manual_stage", duration_ms=42.5, status="success")
        timer.finish("success")

        assert len(timer.stages) == 1
        assert timer.stages[0].name == "manual_stage"
        assert timer.stages[0].duration_ms == 42.5

    def test_to_dict_serialization(self):
        timer = PipelineTimer("dict_test", user_id=10)
        timer.start()
        with timer.track_stage("s1"):
            pass
        timer.finish("success")

        d = timer.to_dict()
        assert d["pipeline_type"] == "dict_test"
        assert d["user_id"] == 10
        assert d["status"] == "success"
        assert d["total_duration_ms"] >= 0.0
        assert len(d["stages"]) == 1
        assert d["stages"][0]["stage_name"] == "s1"

    def test_timer_isolation_no_cross_contamination(self):
        """Two independent PipelineTimer instances must not share state."""
        t1 = PipelineTimer("pipeline_a", user_id=1)
        t2 = PipelineTimer("pipeline_b", user_id=2)

        t1.start()
        with t1.track_stage("a_stage"):
            pass
        t1.finish("success")

        t2.start()
        with t2.track_stage("b_stage"):
            pass
        t2.finish("success")

        assert len(t1.stages) == 1
        assert len(t2.stages) == 1
        assert t1.stages[0].name == "a_stage"
        assert t2.stages[0].name == "b_stage"
        assert t1.user_id == 1
        assert t2.user_id == 2

    def test_auto_start_on_track_stage(self):
        """track_stage should auto-start the timer if not started."""
        timer = PipelineTimer("auto_start")
        with timer.track_stage("auto"):
            pass
        assert timer.status == "running"
        assert timer.start_perf > 0

    def test_finish_without_start_uses_stage_sum(self):
        """If finish is called without start, total_duration_ms sums top-level stages."""
        timer = PipelineTimer("no_explicit_start")
        timer.record_stage_instant("s1", duration_ms=10.0)
        timer.record_stage_instant("s2", duration_ms=20.0)
        timer.finish("success")
        assert timer.total_duration_ms == 30.0
