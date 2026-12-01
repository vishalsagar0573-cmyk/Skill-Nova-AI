"""
Tests verifying:
1. Benchmark API authentication enforcement (401 when unauthenticated).
2. Existing AI/ML pipelines produce identical outputs with and without PipelineTimer
   while recording real non-zero stage timings via time.perf_counter().
"""
import pytest
from docx import Document
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from database import Base
from main import app
from dependencies.auth import get_current_user
from models.job import JobRole
from services.profiler import PipelineTimer
from services.parser import parse_resume
from ml.prediction.predict import MLPredictor
from services.job_matching import JobCompatibilityEngine
from services.scoring import ScoringEngine
from services.skill_gap import RuleBasedSkillGapEngine


@pytest.fixture
def db_session(tmp_path):
    """Isolated SQLite session for skill gap engine tests."""
    db_file = tmp_path / "test_skill_gap.db"
    eng = create_engine(f"sqlite:///{db_file}", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=eng)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=eng)
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
        eng.dispose()


# =============================================================================
# 1. AUTHENTICATION ENFORCEMENT TESTS
# =============================================================================

class TestBenchmarkAuthEnforcement:
    @pytest.mark.parametrize(
        "endpoint",
        [
            "/api/benchmark/pipeline/latest",
            "/api/benchmark/pipeline/latest-by-type",
            "/api/benchmark/pipeline/history",
            "/api/benchmark/pipeline/summary",
            "/api/benchmark/stages",
            "/api/benchmark/offline/latest",
        ],
    )
    def test_unauthenticated_returns_401(self, endpoint):
        """All benchmark endpoints must reject unauthenticated requests with 401."""
        saved_override = app.dependency_overrides.pop(get_current_user, None)
        try:
            client = TestClient(app)
            resp = client.get(endpoint)
            assert resp.status_code == 401
        finally:
            if saved_override is not None:
                app.dependency_overrides[get_current_user] = saved_override


# =============================================================================
# 2. EXISTING AI PIPELINE INVARIANCE & REAL TIMING TESTS
# =============================================================================

SAMPLE_COMPETENCY_DATA = {
    "skills": ["Python", "FastAPI", "SQL", "PostgreSQL", "Docker", "Git", "Machine Learning"],
    "projects": [
        {
            "project_name": "SkillNova API",
            "technology": "Python, FastAPI, PostgreSQL",
            "description": "Built REST APIs with SQLAlchemy and Docker.",
        }
    ],
    "internships": [
        {
            "company": "TechCorp",
            "role": "Backend Intern",
            "description": "Developed Python microservices and SQL queries.",
            "duration": "3 months",
        }
    ],
    "certifications": [
        {"certificate_name": "AWS Cloud Practitioner", "platform": "AWS"}
    ],
    "cgpa": 8.4,
    "dsa_level": "Intermediate",
    "scores": {
        "ai_ml": 70.0,
        "data_science": 65.0,
        "cloud": 60.0,
        "database": 80.0,
        "frontend": 40.0,
        "backend": 85.0,
        "programming": 82.0,
        "soft_skills": 75.0,
        "overall": 74.0,
    },
}


class TestAIPipelineInvarianceAndTiming:
    def test_resume_parser_invariance_and_timing(self, tmp_path):
        """parse_resume must return identical output with and without PipelineTimer."""
        doc = Document()
        doc.add_heading("Jane Doe", level=1)
        doc.add_paragraph("Email: jane.doe@example.com | Phone: +91-9876543210")
        doc.add_heading("Technical Skills", level=2)
        doc.add_paragraph("Python, FastAPI, SQL, PostgreSQL, Docker, React, Git")
        doc.add_heading("Projects", level=2)
        doc.add_paragraph("Career Prediction Engine: Built with Python, Scikit-learn, and FastAPI.")
        doc.add_heading("Experience", level=2)
        doc.add_paragraph("Software Intern at Acme Corp (May 2025 - Aug 2025): Built REST APIs.")
        resume_path = tmp_path / "sample_resume.docx"
        doc.save(str(resume_path))

        baseline = parse_resume(str(resume_path))
        timer = PipelineTimer("resume_upload")
        timer.start()
        instrumented = parse_resume(str(resume_path), timer=timer)
        timer.finish("success")

        assert instrumented == baseline
        assert timer.total_duration_ms > 0.0
        stage_names = [s.name for s in timer.stages]
        assert "docx_text_extraction" in stage_names
        assert "resume_skill_extraction" in stage_names
        assert "resume_skill_normalization" in stage_names
        assert all(s.duration_ms >= 0.0 for s in timer.stages)

    def test_xgboost_prediction_invariance_and_timing(self):
        """MLPredictor.predict must return identical output with and without PipelineTimer."""
        predictor = MLPredictor()
        baseline = predictor.predict(SAMPLE_COMPETENCY_DATA, dsa_level="Intermediate", cgpa=8.4)

        timer = PipelineTimer("career_prediction")
        timer.start()
        instrumented = predictor.predict(
            SAMPLE_COMPETENCY_DATA, dsa_level="Intermediate", cgpa=8.4, timer=timer
        )
        timer.finish("success")

        assert instrumented == baseline
        assert "predictions" in instrumented
        assert len(instrumented["predictions"]) > 0
        assert timer.total_duration_ms > 0.0
        stage_names = [s.name for s in timer.stages]
        assert "ml_feature_preparation" in stage_names
        assert "ml_encoder_scaler_transformation" in stage_names
        assert "ml_xgboost_inference" in stage_names

    def test_job_matching_tfidf_invariance_and_timing(self):
        """JobCompatibilityEngine.evaluate must return identical output with and without timer."""
        roles = [
            JobRole(
                role_name="Backend Developer",
                description="Develop and maintain server-side application logic and databases.",
                required_skills=["Python", "FastAPI", "REST API", "PostgreSQL", "SQL", "Git"],
                preferred_skills=["Docker", "Redis"],
                minimum_cgpa=6.5,
            ),
            JobRole(
                role_name="Data Scientist",
                description="Analyze complex data and build ML models.",
                required_skills=["Python", "Pandas", "NumPy", "Machine Learning", "Statistics", "SQL"],
                preferred_skills=["Power BI", "Tableau"],
                minimum_cgpa=7.0,
            ),
        ]
        engine = JobCompatibilityEngine()
        baseline = engine.evaluate(SAMPLE_COMPETENCY_DATA, roles)

        timer = PipelineTimer("job_compatibility_calculation")
        timer.start()
        instrumented = engine.evaluate(SAMPLE_COMPETENCY_DATA, roles, timer=timer)
        timer.finish("success")

        assert instrumented == baseline
        assert "best_match" in instrumented
        assert "matches" in instrumented
        assert timer.total_duration_ms > 0.0
        stage_names = [s.name for s in timer.stages]
        assert "tfidf_vectorization" in stage_names
        assert "cosine_similarity_calculation" in stage_names

    def test_competency_scoring_invariance_and_timing(self):
        """ScoringEngine.calculate_all must return identical output with and without timer."""
        engine = ScoringEngine()
        baseline_scores, baseline_expl = engine.calculate_all(SAMPLE_COMPETENCY_DATA)

        timer = PipelineTimer("competency_profile_generation")
        timer.start()
        inst_scores, inst_expl = engine.calculate_all(SAMPLE_COMPETENCY_DATA, timer=timer)
        timer.finish("success")

        assert inst_scores == baseline_scores
        assert inst_expl == baseline_expl
        assert timer.total_duration_ms > 0.0
        stage_names = [s.name for s in timer.stages]
        assert "competency_overall_score_calculation" in stage_names
        assert "competency_domain_scores_calculation" in stage_names

    def test_skill_gap_invariance_and_timing(self, db_session):
        """RuleBasedSkillGapEngine.analyze_gap must return identical output with and without timer."""
        job_match_data = {
            "role": "Backend Developer",
            "compatibility_score": 78.5,
            "missing_skills": [
                {"skill": "REST API", "importance": "high"},
                {"skill": "Redis", "importance": "medium"},
            ],
        }
        engine = RuleBasedSkillGapEngine()
        baseline = engine.analyze_gap(db_session, job_match_data, SAMPLE_COMPETENCY_DATA)

        timer = PipelineTimer("skill_gap_calculation")
        timer.start()
        instrumented = engine.analyze_gap(
            db_session, job_match_data, SAMPLE_COMPETENCY_DATA, timer=timer
        )
        timer.finish("success")

        assert instrumented == baseline
        assert timer.total_duration_ms > 0.0
        stage_names = [s.name for s in timer.stages]
        assert "skill_gap_prioritization" in stage_names
        assert "skill_gap_learning_resource_lookup" in stage_names
        assert "skill_gap_action_plan_and_roadmap_generation" in stage_names
        assert "skill_gap_readiness_calculation" in stage_names
