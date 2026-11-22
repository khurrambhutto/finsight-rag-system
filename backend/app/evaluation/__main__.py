"""Command line for the FinanceBench evaluation.

    python -m app.evaluation prepare            # download the subset's questions and PDFs
    python -m app.evaluation ingest             # process the reports with Docling (slow on CPU)
    python -m app.evaluation run --split dev    # answer, score and save a run
"""
import argparse
import os
from pathlib import Path


def load_env():
    """Read KEY=VALUE lines from the project's .env without overriding the real environment."""
    path = Path(__file__).resolve().parents[3] / '.env'
    if not path.exists():
        return
    for line in path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith('#') and '=' in line:
            key, value = line.split('=', 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def main():
    load_env()
    parser = argparse.ArgumentParser(prog='python -m app.evaluation')
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('prepare', help='Download the subset questions and PDFs')
    commands.add_parser('ingest', help='Process the subset reports')
    run = commands.add_parser('run', help='Run and score the benchmark')
    run.add_argument('--split', choices=['dev', 'test', 'all'], default='dev')
    run.add_argument('--model', default='gemini-2.5-flash', help='Gemini model that answers the questions')
    run.add_argument('--judge-model', default='gemini-flash-lite-latest', help='Gemini model for the automated judge')
    run.add_argument('--retrieval', default='dense', help='dense, hybrid or hybrid_rerank')
    run.add_argument('--calculator', action='store_true', help='Let the model request controlled calculations')
    run.add_argument('--pause', type=float, default=4.0, help='Seconds between questions (rate limits)')
    args = parser.parse_args()

    from app.evaluation import financebench
    if args.command == 'prepare':
        subset = financebench.prepare()
        print(f"Prepared {len(subset['questions'])} questions from {len(subset['documents'])} reports.")
    elif args.command == 'ingest':
        financebench.ensure_documents(financebench.load_subset())
    else:
        from app.evaluation.runner import run as run_benchmark
        output = run_benchmark(args.split, args.model, args.retrieval, args.pause, args.calculator, args.judge_model)
        for key, value in output['summary'].items():
            print(f'{key}: {value}')


if __name__ == '__main__':
    main()
