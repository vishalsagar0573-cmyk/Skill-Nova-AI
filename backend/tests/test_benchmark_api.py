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
