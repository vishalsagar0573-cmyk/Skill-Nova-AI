"""
Tests for the Benchmark API endpoints.
Uses FastAPI TestClient with database session override.
"""
import pytest
from datetime import datetime, timezone
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from database import Base, get_db
from main import app
from models.user import User
from models.benchmark import PipelineBenchmarkRun, PipelineStageMetric
from services.profiler import PipelineTimer


# =============================================================================
# TEST DATABASE SETUP
# =============================================================================

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_benchmark.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


# Mock auth — inject a fixed test user
TEST_USER_ID = 9999
TEST_USER_EMAIL = "benchmark_test@example.com"


def mock_current_user():
    """Returns a mock User object for authentication bypass in tests."""
    return User(
        id=TEST_USER_ID,
        email=TEST_USER_EMAIL,
        full_name="Benchmark Test User",
        password_hash="hashed_test_password",
    )


from dependencies.auth import get_current_user
app.dependency_overrides[get_current_user] = mock_current_user


client = TestClient(app)


# =============================================================================
# FIXTURES
# =============================================================================

@pytest.fixture(autouse=True)
def setup_db():
    """Create all tables before each test, drop after."""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


def _seed_benchmark_run(db, pipeline_type="resume_upload", status="success", duration_ms=123.456, num_stages=2):
    """Helper to seed a benchmark run with stages."""
    run = PipelineBenchmarkRun(
        user_id=TEST_USER_ID,
        pipeline_type=pipeline_type,
        total_duration_ms=duration_ms,
        status=status,
        started_at=datetime.now(timezone.utc),
        completed_at=datetime.now(timezone.utc),
    )
    db.add(run)
    db.flush()
    for i in range(num_stages):
        stage = PipelineStageMetric(
            run_id=run.id,
            stage_name=f"stage_{i+1}",
            order_index=i + 1,
            duration_ms=duration_ms / (num_stages or 1),
            status="success",
            started_at=datetime.now(timezone.utc),
            completed_at=datetime.now(timezone.utc),
        )
        db.add(stage)
    db.commit()
    return run


# =============================================================================
# LATEST ENDPOINT
# =============================================================================

class TestLatestEndpoint:
    def test_latest_empty(self):
        resp = client.get("/api/benchmark/pipeline/latest")
        assert resp.status_code == 200
        assert resp.json() is None

    def test_latest_returns_most_recent(self, db_session):
        _seed_benchmark_run(db_session, duration_ms=100.0)
        _seed_benchmark_run(db_session, duration_ms=200.0)
        resp = client.get("/api/benchmark/pipeline/latest")
        assert resp.status_code == 200
        data = resp.json()
        assert data is not None
        assert data["total_duration_ms"] == 200.0
        assert len(data["stages"]) == 2

    def test_latest_filter_by_pipeline_type(self, db_session):
        _seed_benchmark_run(db_session, pipeline_type="resume_upload", duration_ms=100.0)
        _seed_benchmark_run(db_session, pipeline_type="career_prediction", duration_ms=300.0)
        resp = client.get("/api/benchmark/pipeline/latest?pipeline_type=career_prediction")
        assert resp.status_code == 200
        data = resp.json()
        assert data["pipeline_type"] == "career_prediction"


# =============================================================================
# HISTORY ENDPOINT
# =============================================================================

class TestHistoryEndpoint:
    def test_history_empty(self):
        resp = client.get("/api/benchmark/pipeline/history")
        assert resp.status_code == 200
        assert resp.json() == []

    def test_history_pagination(self, db_session):
        for i in range(5):
            _seed_benchmark_run(db_session, duration_ms=float(i * 10))
        resp = client.get("/api/benchmark/pipeline/history?skip=0&limit=3")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) == 3

    def test_history_filter(self, db_session):
        _seed_benchmark_run(db_session, pipeline_type="resume_upload")
        _seed_benchmark_run(db_session, pipeline_type="career_prediction")
        resp = client.get("/api/benchmark/pipeline/history?pipeline_type=resume_upload")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) == 1
        assert data[0]["pipeline_type"] == "resume_upload"


# =============================================================================
# SUMMARY ENDPOINT
# =============================================================================

class TestSummaryEndpoint:
    def test_summary_empty(self):
        resp = client.get("/api/benchmark/pipeline/summary")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total_runs"] == 0
        assert data["successful_runs"] == 0
        assert data["failed_runs"] == 0

    def test_summary_with_data(self, db_session):
        _seed_benchmark_run(db_session, status="success", duration_ms=100.0)
        _seed_benchmark_run(db_session, status="success", duration_ms=200.0)
        _seed_benchmark_run(db_session, status="failed", duration_ms=50.0)
        resp = client.get("/api/benchmark/pipeline/summary")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total_runs"] == 3
        assert data["successful_runs"] == 2
        assert data["failed_runs"] == 1
        assert data["min_duration_ms"] == 50.0
        assert data["max_duration_ms"] == 200.0


# =============================================================================
# STAGES ENDPOINT
# =============================================================================

class TestStagesEndpoint:
    def test_stages_empty(self):
        resp = client.get("/api/benchmark/stages")
        assert resp.status_code == 200
        assert resp.json() == []

    def test_stages_returns_data(self, db_session):
        _seed_benchmark_run(db_session, pipeline_type="resume_upload", num_stages=3)
        resp = client.get("/api/benchmark/stages")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) == 3


# =============================================================================
# PROFILER DB INTEGRATION
# =============================================================================

class TestProfilerDBIntegration:
    def test_save_to_db_creates_records(self, db_session):
        timer = PipelineTimer("integration_test", user_id=TEST_USER_ID)
        timer.start()
        with timer.track_stage("step_1"):
            pass
        with timer.track_stage("step_2"):
            pass
        timer.finish("success")
        run_id = timer.save_to_db(db_session, user_id_override=TEST_USER_ID)

        assert run_id is not None
        run = db_session.query(PipelineBenchmarkRun).filter(PipelineBenchmarkRun.id == run_id).first()
        assert run is not None
        assert run.pipeline_type == "integration_test"
        assert run.user_id == TEST_USER_ID
        assert run.total_duration_ms >= 0.0
        assert len(run.stage_metrics) == 2

    def test_save_to_db_never_raises(self):
        """save_to_db should never raise exceptions even with invalid DB session."""
        timer = PipelineTimer("safe_test")
        timer.start()
        timer.finish("success")
        # Pass an invalid db session object to test exception safety
        result = timer.save_to_db(object())
        # Should return None on failure, not raise
        assert result is None


# =============================================================================
# USER ISOLATION
# =============================================================================

class TestUserIsolation:
    def test_other_user_data_not_visible(self, db_session):
        """Benchmark data from another user must not be visible."""
        other_user_run = PipelineBenchmarkRun(
            user_id=1111,  # Different user
            pipeline_type="other_pipeline",
            total_duration_ms=999.0,
            status="success",
            started_at=datetime.now(timezone.utc),
            completed_at=datetime.now(timezone.utc),
        )
        db_session.add(other_user_run)
        db_session.commit()

        resp = client.get("/api/benchmark/pipeline/latest")
        assert resp.status_code == 200
        assert resp.json() is None  # Our test user has no data

        resp = client.get("/api/benchmark/pipeline/history")
        assert resp.status_code == 200
        assert resp.json() == []


# =============================================================================
# OFFLINE BENCHMARK REPORT ENDPOINT
# =============================================================================

class TestOfflineBenchmarkEndpoint:
    def test_offline_latest_returns_sanitized_report(self):
        resp = client.get("/api/benchmark/offline/latest")
        assert resp.status_code == 200
        payload = resp.json()
        assert payload["available"] is True
        assert payload["status"] == "completed"
        report = payload["report"]
        assert len(report["models"]) == 6
        # Must not expose local filesystem paths
        assert "dataset_path" not in report["dataset_validation"]
        assert report["dataset_validation"]["dataset_name"] == "synthetic_dataset.csv"
        assert "generated_files" not in report

    def test_offline_latest_missing_file_handled_gracefully(self, monkeypatch, tmp_path):
        import routers.benchmark as bench_router
        monkeypatch.setattr(
            bench_router,
            "OFFLINE_BENCHMARK_JSON_PATH",
            str(tmp_path / "does_not_exist.json"),
        )
        resp = client.get("/api/benchmark/offline/latest")
        assert resp.status_code == 200
        payload = resp.json()
        assert payload["available"] is False
        assert payload["status"] == "not_run"
        assert payload["report"] is None

    def test_offline_latest_invalid_json_handled_gracefully(self, monkeypatch, tmp_path):
        import routers.benchmark as bench_router
        bad_file = tmp_path / "bad.json"
        bad_file.write_text("{not valid json", encoding="utf-8")
        monkeypatch.setattr(bench_router, "OFFLINE_BENCHMARK_JSON_PATH", str(bad_file))
        resp = client.get("/api/benchmark/offline/latest")
        assert resp.status_code == 200
        payload = resp.json()
        assert payload["available"] is False
        assert payload["status"] == "invalid"
        assert payload["report"] is None


# =============================================================================
# LATEST-BY-TYPE & UTC TIMESTAMP CONSISTENCY
# =============================================================================

class TestLatestByTypeEndpoint:
    def test_empty_returns_null_fields(self):
        resp = client.get("/api/benchmark/pipeline/latest-by-type")
        assert resp.status_code == 200
        data = resp.json()
        assert data["overall"] is None
        assert data["resume_upload"] is None
        assert data["career_prediction"] is None
        assert data["learning_path_generation"] is None
        assert data["by_type"] == {}

    def test_returns_latest_successful_per_type_and_ignores_failures(self, db_session):
        from datetime import timedelta
        base_t = datetime(2026, 11, 29, 6, 0, 0)

        # Older successful resume_upload
        r1 = PipelineBenchmarkRun(
            user_id=TEST_USER_ID,
            pipeline_type="resume_upload",
            total_duration_ms=210.5,
            status="success",
            started_at=base_t,
            completed_at=base_t,
            created_at=base_t,
        )
        # Newer successful resume_upload
        r2 = PipelineBenchmarkRun(
            user_id=TEST_USER_ID,
            pipeline_type="resume_upload",
            total_duration_ms=331.555,
            status="success",
            started_at=base_t + timedelta(seconds=10),
            completed_at=base_t + timedelta(seconds=10),
            created_at=base_t + timedelta(seconds=10),
        )
        # Newer FAILED resume_upload (must NOT replace r2)
        r3 = PipelineBenchmarkRun(
            user_id=TEST_USER_ID,
            pipeline_type="resume_upload",
            total_duration_ms=5.0,
            status="failed",
            started_at=base_t + timedelta(seconds=20),
            completed_at=base_t + timedelta(seconds=20),
            created_at=base_t + timedelta(seconds=20),
        )
        # Newer successful career_prediction & learning_path_generation
        r4 = PipelineBenchmarkRun(
            user_id=TEST_USER_ID,
            pipeline_type="career_prediction",
            total_duration_ms=42.1,
            status="success",
            started_at=base_t + timedelta(seconds=30),
            completed_at=base_t + timedelta(seconds=30),
            created_at=base_t + timedelta(seconds=30),
        )
        r5 = PipelineBenchmarkRun(
            user_id=TEST_USER_ID,
            pipeline_type="learning_path_generation",
            total_duration_ms=21.4,
            status="success",
            started_at=base_t + timedelta(seconds=40),
            completed_at=base_t + timedelta(seconds=40),
            created_at=base_t + timedelta(seconds=40),
        )
        # Another user's newer run (must NOT leak)
        r_other = PipelineBenchmarkRun(
            user_id=12345,
            pipeline_type="resume_upload",
            total_duration_ms=999.0,
            status="success",
            started_at=base_t + timedelta(seconds=50),
            completed_at=base_t + timedelta(seconds=50),
            created_at=base_t + timedelta(seconds=50),
        )
        db_session.add_all([r1, r2, r3, r4, r5, r_other])
        db_session.commit()

        resp = client.get("/api/benchmark/pipeline/latest-by-type")
        assert resp.status_code == 200
        data = resp.json()

        # Overall is r5 (learning_path_generation)
        assert data["overall"]["id"] == r5.id
        assert data["overall"]["pipeline_type"] == "learning_path_generation"
        assert data["overall"]["total_duration_ms"] == 21.4

        # Resume upload remains r2 (not shadowed by r5, not replaced by failed r3)
        assert data["resume_upload"]["id"] == r2.id
        assert data["resume_upload"]["total_duration_ms"] == 331.555
        assert data["resume_upload"]["created_at"].endswith("Z")
        assert data["resume_upload"]["started_at"].endswith("Z")

        # Career prediction is r4
        assert data["career_prediction"]["id"] == r4.id
        assert data["career_prediction"]["total_duration_ms"] == 42.1

        # Learning path is r5
        assert data["learning_path_generation"]["id"] == r5.id
        assert data["learning_path_generation"]["total_duration_ms"] == 21.4

    def test_profiler_uses_naive_utc_consistently(self):
        timer = PipelineTimer("utc_test", user_id=TEST_USER_ID)
        timer.start()
        with timer.track_stage("s1"):
            pass
        timer.finish("success")
        assert timer.started_at.tzinfo is None
        assert timer.completed_at.tzinfo is None
        assert timer.stages[0].started_at.tzinfo is None
        assert timer.stages[0].completed_at.tzinfo is None
        d = timer.to_dict()
        assert d["started_at"].endswith("Z")
        assert d["completed_at"].endswith("Z")

    def test_two_users_full_isolation_and_global_offline_shared(self, db_session):
        """Student A and Student B see only their own pipeline runs, but identical offline results."""
        from datetime import timedelta
        base_t = datetime(2026, 11, 29, 7, 0, 0)

        # Student A (TEST_USER_ID = 9999) has resume_upload + career_prediction + learning_path
        db_session.add_all([
            PipelineBenchmarkRun(
                user_id=TEST_USER_ID, pipeline_type="resume_upload",
                total_duration_ms=110.0, status="success",
                started_at=base_t, completed_at=base_t, created_at=base_t,
            ),
            PipelineBenchmarkRun(
                user_id=TEST_USER_ID, pipeline_type="learning_path_generation",
                total_duration_ms=18.5, status="success",
                started_at=base_t + timedelta(seconds=5),
                completed_at=base_t + timedelta(seconds=5),
                created_at=base_t + timedelta(seconds=5),
            ),
            # Student B (user_id=7777) has ONLY career_prediction
            PipelineBenchmarkRun(
                user_id=7777, pipeline_type="career_prediction",
                total_duration_ms=9.25, status="success",
                started_at=base_t + timedelta(seconds=15),
                completed_at=base_t + timedelta(seconds=15),
                created_at=base_t + timedelta(seconds=15),
            ),
        ])
        db_session.commit()

        # Verify Student A
        a_latest = client.get("/api/benchmark/pipeline/latest-by-type").json()
        a_summary = client.get("/api/benchmark/pipeline/summary").json()
        a_offline = client.get("/api/benchmark/offline/latest").json()
        assert a_latest["resume_upload"]["total_duration_ms"] == 110.0
        assert a_latest["learning_path_generation"]["total_duration_ms"] == 18.5
        assert a_latest["career_prediction"] is None
        assert a_summary["total_runs"] == 2

        # Switch current user to Student B (7777)
        app.dependency_overrides[get_current_user] = lambda: User(
            id=7777, email="student_b@example.com", full_name="Student B", password_hash="h"
        )
        try:
            b_latest = client.get("/api/benchmark/pipeline/latest-by-type").json()
            b_summary = client.get("/api/benchmark/pipeline/summary").json()
            b_history = client.get("/api/benchmark/pipeline/history").json()
            b_offline = client.get("/api/benchmark/offline/latest").json()

            # Student B sees ONLY Student B's career_prediction, null for resume & learning path
            assert b_latest["overall"]["pipeline_type"] == "career_prediction"
            assert b_latest["overall"]["total_duration_ms"] == 9.25
            assert b_latest["career_prediction"]["total_duration_ms"] == 9.25
            assert b_latest["resume_upload"] is None
            assert b_latest["learning_path_generation"] is None
            assert b_summary["total_runs"] == 1
            assert len(b_history) == 1
            assert b_history[0]["pipeline_type"] == "career_prediction"

            # Global offline benchmark is identical for both Student A and Student B
            assert b_offline["report"]["timestamp_utc"] == a_offline["report"]["timestamp_utc"]
            assert len(b_offline["report"]["models"]) == len(a_offline["report"]["models"]) == 6
        finally:
            app.dependency_overrides[get_current_user] = mock_current_user
