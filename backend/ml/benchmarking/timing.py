"""
High-resolution timing and process resource measurement utilities for offline benchmarking.
Uses time.perf_counter() and psutil.Process().memory_info().rss.
"""
import os
import platform
import sys
import time
from typing import Any, Callable, Dict, Tuple

import joblib
import numpy as np
import pandas as pd
import psutil
import sklearn
import xgboost


def measure_single_duration(fn: Callable[[], Any]) -> Tuple[Any, float]:
    """Executes `fn` once and returns (result, duration_ms) using time.perf_counter()."""
    start = time.perf_counter()
    result = fn()
    elapsed_ms = max(0.0, (time.perf_counter() - start) * 1000.0)
    return result, round(elapsed_ms, 4)


def measure_latency_stats(
    fn: Callable[[], Any],
    n_warmup: int = 10,
    n_runs: int = 100,
) -> Dict[str, float]:
    """
    Runs `n_warmup` unmeasured warm-up calls followed by `n_runs` timed calls.
    Returns mean, median (p50), p95, std, min, and max in milliseconds.
    """
    for _ in range(max(0, n_warmup)):
        fn()

    samples_ms = []
    for _ in range(max(1, n_runs)):
        start = time.perf_counter()
        fn()
        elapsed_ms = max(0.0, (time.perf_counter() - start) * 1000.0)
        samples_ms.append(elapsed_ms)

    arr = np.asarray(samples_ms, dtype=np.float64)
    return {
        "runs": int(len(samples_ms)),
        "warmup_runs": int(n_warmup),
        "mean_ms": round(float(np.mean(arr)), 4),
        "median_ms": round(float(np.median(arr)), 4),
        "p95_ms": round(float(np.percentile(arr, 95)), 4),
        "std_ms": round(float(np.std(arr)), 4),
        "min_ms": round(float(np.min(arr)), 4),
        "max_ms": round(float(np.max(arr)), 4),
    }


def get_process_rss_bytes() -> int:
    """Returns current Python process Resident Set Size (RSS) in bytes."""
    return int(psutil.Process(os.getpid()).memory_info().rss)


def get_environment_info() -> Dict[str, Any]:
    """Captures runtime software and hardware environment metadata."""
    vm = psutil.virtual_memory()
    return {
        "python_version": sys.version.split()[0],
        "platform": platform.platform(),
        "processor": platform.processor(),
        "cpu_count_logical": os.cpu_count(),
        "total_ram_gb": round(vm.total / (1024 ** 3), 2),
        "software_versions": {
            "scikit-learn": sklearn.__version__,
            "xgboost": xgboost.__version__,
            "numpy": np.__version__,
            "pandas": pd.__version__,
            "joblib": joblib.__version__,
            "psutil": psutil.__version__,
        },
    }
