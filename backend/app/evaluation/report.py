"""Write a readable Markdown report for one evaluation run."""


def percent(value):
    return '-' if value is None else f'{value * 100:.0f}%'


def write_report(output, path):
    config, summary, results = output['config'], output['summary'], output['results']
    lines = [
        f"# Evaluation run {config['run_id']}",
        '',
        f"- Questions: {summary['questions']} ({config['split']} split of the FinanceBench subset)",
        f"- Retrieval: `{config['retrieval']}`, embeddings `{config['embedding_model']}`"
        + (f", reranker `{config['reranker']}`" if config.get('reranker') else ''),
        f"- Answer model: `{config['answer_model']}`",
        f"- Prose answers judged by an automated judge (`{config['judge_model']}`): "
        f"{summary['judged_automatically']} of {summary['questions']}. Figures are compared by rule.",
        '',
        '| Metric | Result |',
        '|---|---|',
        f"| Evidence retrieval rate | {percent(summary['evidence_retrieval_rate'])} |",
        f"| Answer accuracy | {percent(summary['answer_accuracy'])} |",
        f"| Citation support rate | {percent(summary['citation_support_rate'])} |",
        f"| Median latency | {summary['median_latency_seconds']} s |",
        f"| Errors | {summary['errors']} |",
        '',
        '## Questions',
        '',
        '| Question | Type | Evidence pages | Retrieved pages | Evidence | Correct | Cited | Latency |',
        '|---|---|---|---|---|---|---|---|',
    ]
    for r in results:
        lines.append(f"| {r['question_id']} | {r['question_type']} | {r['expected_evidence_pages']} | "
                     f"{r['retrieved_pages']} | {'yes' if r['evidence_retrieved'] else 'no'} | "
                     f"{'yes' if r['answer_correct'] else 'no'} | {'yes' if r['citation_supported'] else 'no'} | "
                     f"{r['latency_seconds']} s |")
    failed = [r for r in results if not r['answer_correct']]
    if failed:
        lines += ['', '## Failed questions', '']
        for r in failed:
            lines += [
                f"### {r['question_id']} ({r['company']})",
                '',
                f"**Question:** {r['question']}",
                '',
                f"**Expected:** {r['expected_answer']}",
                '',
                f"**Generated:** {r['error'] or r['generated_answer']}",
                '',
                f"**Expected evidence pages:** {r['expected_evidence_pages']}. **Retrieved:** {r['retrieved_pages']}. "
                f"**Cited:** {r['cited_pages']}.",
                '',
                f"**Judge ({r['judged_by']}):** {r['judge_reason']}",
                '',
            ]
    path.write_text('\n'.join(lines) + '\n')
