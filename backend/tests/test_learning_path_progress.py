"""
Tests for Learning Path progress calculation, In-Progress behavior,
empty-stage denominator handling, zero-step safety, and target role consistency.
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from database import Base, get_db
from main import app
from dependencies.auth import get_current_user
from models.user import User
from models.skill_gap import LearningProgress, LearningResource, SkillGapAnalysis
from services.learning_path import LearningPathService


TEST_USER_ID = 8888


@pytest.fixture
def lp_db(tmp_path):
    db_file = tmp_path / "test_lp.db"
    eng = create_engine(f"sqlite:///{db_file}", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=eng)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=eng)

    def override_get_db():
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()

    def override_user():
        return User(
            id=TEST_USER_ID,
            email="lp_test@example.com",
            full_name="LP Test Student",
            password_hash="hash",
        )

    prev_db = app.dependency_overrides.get(get_db)
    prev_user = app.dependency_overrides.get(get_current_user)
    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = override_user

    db = SessionLocal()
    try:
        user = User(
            id=TEST_USER_ID,
            email="lp_test@example.com",
            full_name="LP Test Student",
            password_hash="hash",
        )
        db.add(user)

        # Seed 5 skills: 4 in Stage 2 (django, fastapi, postgresql, redis), 1 in Stage 3 (docker) -> Stage 1 has 0 steps
        resources = [
            LearningResource(id=1, skill_name="django", resource_type="Documentation", title="Django Docs", provider="DSF", url="https://docs.djangoproject.com", difficulty="Beginner", estimated_duration=10.0),
            LearningResource(id=2, skill_name="fastapi", resource_type="Documentation", title="FastAPI Docs", provider="FastAPI", url="https://fastapi.tiangolo.com", difficulty="Intermediate", estimated_duration=8.0),
            LearningResource(id=3, skill_name="postgresql", resource_type="Documentation", title="Postgres Docs", provider="PostgreSQL", url="https://postgresql.org", difficulty="Intermediate", estimated_duration=8.0),
            LearningResource(id=4, skill_name="redis", resource_type="Documentation", title="Redis Docs", provider="Redis", url="https://redis.io", difficulty="Intermediate", estimated_duration=6.0),
            LearningResource(id=5, skill_name="docker", resource_type="Documentation", title="Docker Docs", provider="Docker", url="https://docs.docker.com", difficulty="Intermediate", estimated_duration=10.0),
        ]
        db.add_all(resources)

        gap = SkillGapAnalysis(
            user_id=TEST_USER_ID,
            target_role="Python Developer",
            overall_gap_percentage=40.0,
            missing_skills_json=[
                {"skill": "Django", "importance": "high"},
                {"skill": "FastAPI", "importance": "high"},
                {"skill": "PostgreSQL", "importance": "medium"},
                {"skill": "Redis", "importance": "medium"},
                {"skill": "Docker", "importance": "medium"},
            ],
            recommended_resources_json={},
            action_plan_json=[{"week": 1, "task": "Capstone", "task_type": "capstone", "status": "Not Started"}],
            career_roadmap_json=[],
            career_readiness_score=60.0,
        )
        db.add(gap)
        db.commit()
        yield db
    finally:
        db.close()
        eng.dispose()
        if prev_db is not None:
            app.dependency_overrides[get_db] = prev_db
        else:
            app.dependency_overrides.pop(get_db, None)
        if prev_user is not None:
            app.dependency_overrides[get_current_user] = prev_user
        else:
            app.dependency_overrides.pop(get_current_user, None)


class TestLearningPathProgressFix:
    def test_starting_step_does_not_increase_overall_completion(self, lp_db):
        client = TestClient(app)

        # Complete 1 of 5 (Django -> resource_id 1)
        r1 = client.post("/api/learning-path/progress", json={"resource_id": 1, "status": "Completed"})
        assert r1.status_code == 200
        assert r1.json()["completed_steps"] == 1
        assert r1.json()["total_steps"] == 5
        assert r1.json()["path_progress_percentage"] == 20.0

        # Start Step on 2nd skill (FastAPI -> resource_id 2 = In Progress)
        r2 = client.post("/api/learning-path/progress", json={"resource_id": 2, "status": "In Progress"})
        assert r2.status_code == 200
        assert r2.json()["completed_steps"] == 1
        assert r2.json()["total_steps"] == 5
        # Must remain 20.0%, NOT jump to 30.0%!
        assert r2.json()["path_progress_percentage"] == 20.0
        # Individual step progress remains 50.0%
        assert r2.json()["step_progress_percentage"] == 50.0

        # Verify GET /api/learning-path/me retains full state & 20% overall
        full = client.get("/api/learning-path/me").json()
        assert full["target_role"] == "Python Developer"
        assert full["total_steps"] == 5
        assert full["completed_steps"] == 1
        assert full["in_progress_steps"] == 1
        assert full["path_progress_percentage"] == 20.0
        # Stage 1 has 0 steps (empty stage does not inflate denominator)
        assert len(full["stages"][0]["steps"]) == 0
        assert len(full["stages"][1]["steps"]) == 4

        # Verify FastAPI step retains 50.0% individual progress
        fastapi_step = next(s for s in full["stages"][1]["steps"] if s["skill"] == "FastAPI")
        assert fastapi_step["progress_percentage"] == 50.0
        assert fastapi_step["step_status"] == "In Progress"

        # Existing completed Django record preserved
        django_step = next(s for s in full["stages"][1]["steps"] if s["skill"] == "Django")
        assert django_step["step_status"] == "Completed"
        assert django_step["is_completed"] is True

    def test_completing_second_step_increases_progress_to_40(self, lp_db):
        client = TestClient(app)
        client.post("/api/learning-path/progress", json={"resource_id": 1, "status": "Completed"})
        r2 = client.post("/api/learning-path/progress", json={"resource_id": 2, "status": "Completed"})
        assert r2.status_code == 200
        assert r2.json()["completed_steps"] == 2
        assert r2.json()["path_progress_percentage"] == 40.0

    def test_zero_step_path_no_division_error(self, lp_db):
        gap = lp_db.query(SkillGapAnalysis).filter(SkillGapAnalysis.user_id == TEST_USER_ID).first()
        gap.missing_skills_json = []
        lp_db.commit()

        path = LearningPathService.build_student_learning_path(lp_db, TEST_USER_ID)
        assert path["total_steps"] == 0
        assert path["path_progress_percentage"] == 100.0
        assert path["is_role_ready"] is True

    def test_capstone_update_preserves_full_state_on_me(self, lp_db):
        client = TestClient(app)
        cap = client.post("/api/learning-path/capstone-status", json={"status": "In Progress"})
        assert cap.status_code == 200
        full = client.get("/api/learning-path/me").json()
        assert full["capstone_project"]["status"] == "In Progress"
        assert len(full["stages"]) == 3
        assert full["target_role"] == "Python Developer"

    def test_skill_gap_me_matches_learning_path_target_role(self, lp_db):
        client = TestClient(app)
        sg = client.get("/api/skill-gap/me")
        lp = client.get("/api/learning-path/me")
        assert sg.status_code == 200
        assert lp.status_code == 200
        assert sg.json()["target_role"] == lp.json()["target_role"] == "Python Developer"
