"""
Unit tests for Phase 2: Offline Career Prediction Benchmarking.
Uses small fixtures so tests execute quickly without modifying production artifacts.
"""
import hashlib
import json
import os
import joblib
import numpy as np
import pandas as pd
import pytest

from ml.benchmarking.career_prediction_benchmark import (
    ALL_MODEL_FEATURES,
    NUMERICAL_FEATURES,
    build_pipeline,
    get_benchmark_algorithms,
    load_and_validate_dataset,
    prepare_features_and_splits,
    run_career_benchmark,
)
from ml.benchmarking.metrics import compute_classification_metrics
from ml.benchmarking.timing import measure_latency_stats, measure_single_duration
from ml.prediction.predict import MLPredictor


def _hash_dir_files(directory: str) -> dict:
    hashes = {}
    for fname in sorted(os.listdir(directory)):
        fpath = os.path.join(directory, fname)
        if os.path.isfile(fpath):
            with open(fpath, "rb") as f:
                hashes[fname] = hashlib.sha256(f.read()).hexdigest()
    return hashes


@pytest.fixture
def tiny_dataset_csv(tmp_path):
    """Creates a small 90-row, 3-class CSV fixture with the exact dataset schema."""
    rng = np.random.default_rng(42)
    roles = ["AI Engineer", "Backend Developer", "Frontend Developer"]
    rows = []
    for i, role in enumerate(roles):
        for _ in range(30):
            base = {f: float(rng.integers(20, 60)) for f in NUMERICAL_FEATURES if f != "cgpa"}
            base["cgpa"] = round(float(rng.uniform(6.5, 9.5)), 2)
            if role == "AI Engineer":
                base["ai_ml_score"] = float(rng.integers(75, 98))
            elif role == "Backend Developer":
                base["backend_score"] = float(rng.integers(75, 98))
            else:
                base["frontend_score"] = float(rng.integers(75, 98))
            base["overall_competency_score"] = round(sum(
                base[k] for k in NUMERICAL_FEATURES if k not in ("cgpa", "overall_competency_score")
            ) / 8.0, 2)
            base["dsa_level"] = str(rng.choice(["Beginner", "Intermediate", "Advanced"]))
            base["target_role"] = role
            rows.append(base)
    df = pd.DataFrame(rows)
    csv_path = tmp_path / "tiny_career_dataset.csv"
    df.to_csv(csv_path, index=False)
    return str(csv_path)


class TestDatasetAndSplits:
    def test_dataset_loading_and_validation(self, tiny_dataset_csv):
        df, validation = load_and_validate_dataset(tiny_dataset_csv)
        assert len(df) == 90
        assert validation["record_count"] == 90
        assert validation["num_classes"] == 3
        assert validation["missing_values_total"] == 0
        assert validation["duplicate_records"] == 0
        assert "synthetic" in validation["dataset_provenance"].lower()

    def test_feature_and_target_selection(self, tiny_dataset_csv):
        df, _ = load_and_validate_dataset(tiny_dataset_csv)
        splits = prepare_features_and_splits(df, test_size=0.2, random_state=42)
        assert splits["feature_names"] == ALL_MODEL_FEATURES
        assert list(splits["X"].columns) == ALL_MODEL_FEATURES
        assert len(splits["class_names"]) == 3
        assert len(splits["X_train"]) == 72
        assert len(splits["X_test"]) == 18

    def test_reproducible_train_test_split(self, tiny_dataset_csv):
        df, _ = load_and_validate_dataset(tiny_dataset_csv)
        s1 = prepare_features_and_splits(df, test_size=0.2, random_state=42)
        s2 = prepare_features_and_splits(df, test_size=0.2, random_state=42)
        assert list(s1["X_train"].index) == list(s2["X_train"].index)
        assert list(s1["X_test"].index) == list(s2["X_test"].index)

    def test_no_preprocessing_leakage(self, tiny_dataset_csv):
        """Scaler inside Pipeline must fit only on X_train, not X_test."""
        df, _ = load_and_validate_dataset(tiny_dataset_csv)
        splits = prepare_features_and_splits(df, test_size=0.2, random_state=42)
        algos = get_benchmark_algorithms(random_state=42)
        pipe = build_pipeline(algos["Logistic Regression"])
        pipe.fit(splits["X_train"], splits["y_train"])
        scaler = pipe.named_steps["scaler"]
        expected_train_mean = splits["X_train"].mean().values
        np.testing.assert_allclose(scaler.mean_, expected_train_mean, rtol=1e-6)


class TestAlgorithmsMetricsAndTiming:
    def test_all_six_algorithms_instantiated(self):
        algos = get_benchmark_algorithms(random_state=42)
        expected = {
            "Tuned XGBoost",
            "Default XGBoost",
            "Random Forest",
            "SVM",
            "MLP Neural Network",
            "Logistic Regression",
        }
        assert set(algos.keys()) == expected

    def test_all_six_models_train_on_fixture(self, tiny_dataset_csv):
        df, _ = load_and_validate_dataset(tiny_dataset_csv)
        splits = prepare_features_and_splits(df, test_size=0.2, random_state=42)
        for name, est in get_benchmark_algorithms(random_state=42).items():
            pipe = build_pipeline(est)
            pipe.fit(splits["X_train"], splits["y_train"])
            preds = pipe.predict(splits["X_test"])
            assert len(preds) == len(splits["y_test"]), f"{name} prediction length mismatch"

    def test_metrics_calculation(self):
        y_true = np.array([0, 1, 2, 0, 1, 2])
        y_pred = np.array([0, 1, 1, 0, 1, 2])
        m = compute_classification_metrics(y_true, y_pred, ["A", "B", "C"])
        assert 0.0 <= m["accuracy"] <= 1.0
        assert 0.0 <= m["macro_f1"] <= 1.0
        assert len(m["confusion_matrix"]) == 3
        assert set(m["per_class"].keys()) == {"A", "B", "C"}

    def test_timing_measurements_non_negative(self):
        res, dur = measure_single_duration(lambda: sum(range(1000)))
        assert res == 499500
        assert dur >= 0.0

        stats = measure_latency_stats(lambda: sum(range(100)), n_warmup=2, n_runs=10)
        assert stats["runs"] == 10
        assert stats["mean_ms"] >= 0.0
        assert stats["median_ms"] >= 0.0
        assert stats["p95_ms"] >= 0.0

    def test_serialization_and_file_size(self, tmp_path, tiny_dataset_csv):
        df, _ = load_and_validate_dataset(tiny_dataset_csv)
        splits = prepare_features_and_splits(df, test_size=0.2, random_state=42)
        pipe = build_pipeline(get_benchmark_algorithms()["Logistic Regression"])
        pipe.fit(splits["X_train"], splits["y_train"])
        out_file = tmp_path / "lr_test.joblib"
        joblib.dump(pipe, out_file)
        assert os.path.getsize(out_file) > 0


class TestEndToEndFixtureAndProtection:
    def test_benchmark_outputs_and_production_unchanged(self, tiny_dataset_csv, tmp_path):
        models_dir = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "ml", "models")
        )
        before_hashes = _hash_dir_files(models_dir)

        out_dir = tmp_path / "bench_out"
        report = run_career_benchmark(
            dataset_path=tiny_dataset_csv,
            output_dir=str(out_dir),
            random_state=42,
            n_warmup=2,
            n_single_runs=5,
            n_cv_splits=2,
            generate_plots=True,
        )

        after_hashes = _hash_dir_files(models_dir)
        assert after_hashes == before_hashes

        assert len(report["models"]) == 6
        assert os.path.exists(report["generated_files"]["csv"])
        assert os.path.exists(report["generated_files"]["json"])
        assert os.path.exists(report["generated_files"]["txt"])
        assert len(report["generated_files"]["charts"]) == 5
        for cpath in report["generated_files"]["charts"]:
            assert os.path.exists(cpath)

        with open(report["generated_files"]["json"], "r", encoding="utf-8") as f:
            loaded = json.load(f)
        assert len(loaded["models"]) == 6

    def test_production_predictor_unaffected(self):
        pred = MLPredictor()
        result = pred.predict(
            {
                "frontend_score": 40,
                "backend_score": 85,
                "database_score": 80,
                "ai_ml_score": 50,
                "data_science_score": 45,
                "cloud_score": 55,
                "programming_score": 82,
                "soft_skill_score": 70,
                "overall_competency_score": 70,
            },
            dsa_level="Intermediate",
            cgpa=8.2,
        )
        assert "predictions" in result
        assert len(result["predictions"]) == 3
