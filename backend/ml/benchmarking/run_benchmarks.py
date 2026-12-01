"""
CLI entry point for running SkillNova AI Offline Career Prediction Benchmarks.

Run from the project root:
    python -m backend.ml.benchmarking.run_benchmarks
"""
import argparse
import os
import sys


def main():
    parser = argparse.ArgumentParser(
        description="Run SkillNova AI Offline Career Prediction Model Benchmarks."
    )
    parser.add_argument("--dataset", type=str, default=None, help="Optional path to dataset CSV.")
    parser.add_argument("--output-dir", type=str, default=None, help="Optional output directory.")
    parser.add_argument("--runs", type=int, default=100, help="Repeated single-sample inference runs.")
    parser.add_argument("--warmup", type=int, default=10, help="Warm-up inference runs.")
    parser.add_argument("--no-plots", action="store_true", help="Skip PNG chart generation.")
    args = parser.parse_args()

    # Ensure backend/ is importable if run from project root
    backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    if backend_dir not in sys.path:
        sys.path.insert(0, backend_dir)

    from ml.benchmarking.career_prediction_benchmark import run_career_benchmark

    print("Starting SkillNova AI Offline Career Prediction Benchmark...")
    report = run_career_benchmark(
        dataset_path=args.dataset,
        output_dir=args.output_dir,
        n_warmup=args.warmup,
        n_single_runs=args.runs,
        generate_plots=not args.no_plots,
    )

    print("\nBenchmark completed successfully.")
    for k, v in report["generated_files"].items():
        print(f"  {k}: {v}")


if __name__ == "__main__":
    main()
