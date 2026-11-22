"""Run benchmark questions through FinSight's real search and answer path, then score and save them."""
import json
import statistics
import time
from datetime import datetime, timezone

from app.evaluation import metrics
from app.evaluation.financebench import EVALUATION, load_document, load_subset
from app.evaluation.judge import judge
from app.generation.config import GeminiConfig, GenerationError
from app.generation.llm import INSUFFICIENT, answer

RUNS = EVALUATION / 'runs'


def run_question(question, model: str, retrieval: str, calculator: bool = False, judge_model: str | None = None):
    from app.retrieval.search import search
    document, chunks = load_document(question['doc_name'])
    started = time.perf_counter()
    result = {'question_id': question['id'], 'split': question['split'], 'doc_name': question['doc_name'],
              'company': question['company'], 'question_type': question['question_type'],
              'question': question['question'], 'expected_answer': question['answer'],
              'expected_evidence_pages': question['evidence_pages'], 'error': None}
    passages, citations, text = [], [], ''
    try:
        passages = search(document, chunks, question['question'], mode=retrieval)
        if passages:
            generated = answer(question['question'], passages, GeminiConfig(model=model), document=document, calculator=calculator)
            text, citations = generated.text, generated.citations
            result['calculation'] = generated.calculation
            result['served_model'] = generated.model
        else:
            text = INSUFFICIENT
    except GenerationError as exc:
        result['error'] = str(exc)
    result['latency_seconds'] = round(time.perf_counter() - started, 2)
    result.update({
        'generated_answer': text,
        'retrieved_pages': metrics.pages(passages),
        'cited_pages': metrics.pages(citations),
        'retrieved_passages': [{'page': p['page'], 'section': p.get('section'), 'content_type': p['content_type'],
                                'text': p['text'][:1200]} for p in passages],
        'evidence_retrieved': metrics.evidence_retrieved(question['evidence_pages'], passages),
        'citation_supported': metrics.citation_supported(question['evidence_pages'], question['answer'], citations),
    })
    result.update(score_answer(question['question'], question['answer'], text, result['error'], judge_model or model))
    return result


def score_answer(question: str, expected: str, text: str, error: str | None, judge_model: str) -> dict:
    """Figures are compared by rule; prose goes to the labelled automated judge."""
    if error or not text or text == INSUFFICIENT:
        return dict(answer_correct=False, judged_by='rule', judge_reason='No answer was produced.')
    if metrics.is_numeric_answer(expected):
        return dict(answer_correct=metrics.numbers_match(expected, text), judged_by='rule',
                    judge_reason='Figures compared after unit conversion, within 1%.')
    correct, reason = judge(question, expected, text, judge_model)
    return dict(answer_correct=correct, judged_by=f'automated judge ({judge_model})', judge_reason=reason)


def rescore(run_id: str, judge_model: str, log=print):
    """Grade a saved run again with the current rules and judge, without asking the answer model again."""
    folder = RUNS / run_id
    output = json.loads((folder / 'results.json').read_text())
    for result in output['results']:
        result.update(score_answer(result['question'], result['expected_answer'], result['generated_answer'],
                                   result['error'], judge_model))
        log(f"{result['question_id']} correct={result['answer_correct']}")
    output['config']['judge_model'] = f'gemini/{judge_model}'
    output['config']['rescored_at'] = datetime.now(timezone.utc).isoformat()
    output['summary'] = summarise(output['results'])
    (folder / 'results.json').write_text(json.dumps(output, indent=2))
    from app.evaluation.report import write_report
    write_report(output, folder / 'report.md')
    return output


def rate(results, key):
    values = [r[key] for r in results if r[key] is not None]
    return round(sum(values) / len(values), 3) if values else None


def summarise(results):
    latencies = [r['latency_seconds'] for r in results if not r['error']]
    return {
        'questions': len(results),
        'errors': sum(1 for r in results if r['error']),
        'evidence_retrieval_rate': rate(results, 'evidence_retrieved'),
        'answer_accuracy': rate(results, 'answer_correct'),
        'citation_support_rate': rate(results, 'citation_supported'),
        'median_latency_seconds': round(statistics.median(latencies), 2) if latencies else None,
        'mean_latency_seconds': round(statistics.mean(latencies), 2) if latencies else None,
        'judged_automatically': sum(1 for r in results if r['judged_by'].startswith('automated')),
        'unjudged': sum(1 for r in results if r['answer_correct'] is None),
    }


def run(split: str, model: str, retrieval: str, pause: float = 4.0, calculator: bool = False, judge_model: str | None = None, log=print):
    from app.retrieval.search import MODEL_NAME, RERANKER_NAME
    subset = load_subset()
    questions = [q for q in subset['questions'] if split == 'all' or q['split'] == split]
    stamp = datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')
    run_id = f'{stamp}-{split}-{retrieval}' + ('-calc' if calculator else '')
    config = {'run_id': run_id, 'created_at': datetime.now(timezone.utc).isoformat(), 'split': split,
              'question_ids': [q['id'] for q in questions], 'retrieval': retrieval,
              'embedding_model': MODEL_NAME, 'reranker': RERANKER_NAME if 'rerank' in retrieval else None,
              'answer_model': f'gemini/{model}', 'calculator': calculator, 'judge_model': f'gemini/{judge_model or model}', 'source': subset['source']}
    results = []
    for index, question in enumerate(questions, 1):
        result = run_question(question, model, retrieval, calculator, judge_model)
        results.append(result)
        mark = 'ok' if result['answer_correct'] else ('error' if result['error'] else 'wrong')
        log(f"[{index}/{len(questions)}] {question['id']} {mark} evidence={result['evidence_retrieved']} "
            f"cited={result['citation_supported']} {result['latency_seconds']}s")
        recent = results[-2:]
        if len(recent) == 2 and all(r['error'] and 'quota' in r['error'] for r in recent):
            raise SystemExit('Stopped: Gemini quota is used up. Nothing was saved; run again when the quota resets.')
        if index < len(questions):
            time.sleep(pause)
    config['served_models'] = sorted({r['served_model'] for r in results if r.get('served_model')})
    output = {'config': config, 'summary': summarise(results), 'results': results}
    folder = RUNS / run_id
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'results.json').write_text(json.dumps(output, indent=2))
    from app.evaluation.report import write_report
    write_report(output, folder / 'report.md')
    log(f'Saved {folder}')
    return output
