"""
Classification and cross-validation metric calculation utilities.
"""
from typing import Any, Dict, List

import numpy as np
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)


def compute_classification_metrics(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    class_names: List[str],
) -> Dict[str, Any]:
    """
    Computes holdout classification metrics with zero_division=0 handling.
    Returns aggregate metrics, per-class precision/recall/F1/support, and confusion matrix.
    """
    acc = accuracy_score(y_true, y_pred)
    macro_prec = precision_score(y_true, y_pred, average="macro", zero_division=0)
    macro_rec = recall_score(y_true, y_pred, average="macro", zero_division=0)
    macro_f1 = f1_score(y_true, y_pred, average="macro", zero_division=0)
    weighted_f1 = f1_score(y_true, y_pred, average="weighted", zero_division=0)

    labels = list(range(len(class_names)))
    report_dict = classification_report(
        y_true,
        y_pred,
        labels=labels,
        target_names=class_names,
        output_dict=True,
        zero_division=0,
    )

    per_class = {}
    for cname in class_names:
        entry = report_dict.get(cname, {})
        per_class[cname] = {
            "precision": round(float(entry.get("precision", 0.0)), 4),
            "recall": round(float(entry.get("recall", 0.0)), 4),
            "f1_score": round(float(entry.get("f1-score", 0.0)), 4),
            "support": int(entry.get("support", 0)),
        }

    cm = confusion_matrix(y_true, y_pred, labels=labels).tolist()

    return {
        "accuracy": round(float(acc), 4),
        "macro_precision": round(float(macro_prec), 4),
        "macro_recall": round(float(macro_rec), 4),
        "macro_f1": round(float(macro_f1), 4),
        "weighted_f1": round(float(weighted_f1), 4),
        "per_class": per_class,
        "confusion_matrix": cm,
    }


def compute_cv_summary(cv_results: Dict[str, np.ndarray]) -> Dict[str, float]:
    """Computes mean and standard deviation across CV folds."""
    return {
        "cv_mean_accuracy": round(float(np.mean(cv_results["test_accuracy"])), 4),
        "cv_std_accuracy": round(float(np.std(cv_results["test_accuracy"])), 4),
        "cv_mean_macro_precision": round(float(np.mean(cv_results["test_precision"])), 4),
        "cv_std_macro_precision": round(float(np.std(cv_results["test_precision"])), 4),
        "cv_mean_macro_recall": round(float(np.mean(cv_results["test_recall"])), 4),
        "cv_std_macro_recall": round(float(np.std(cv_results["test_recall"])), 4),
        "cv_mean_macro_f1": round(float(np.mean(cv_results["test_f1"])), 4),
        "cv_std_macro_f1": round(float(np.std(cv_results["test_f1"])), 4),
    }
