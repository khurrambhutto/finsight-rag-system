import { useEffect, useMemo, useState } from 'react';
import type { Run, RunSummary } from '../../services/evaluations';
import { getRun, getRuns, percent, RETRIEVAL_LABELS } from '../../services/evaluations';
import { CompareChart } from './CompareChart';
import { ResultsTable } from './ResultsTable';

function runLabel(run: RunSummary) {
  const date = new Date(run.config.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `${RETRIEVAL_LABELS[run.config.retrieval] ?? run.config.retrieval}${run.config.calculator ? ' + calculator' : ''}, ${run.config.split}, ${date}`;
}

/** Latest run per retrieval setup with the selected run's split, model and calculator setting, so the chart compares like with like. */
function comparable(runs: RunSummary[], selected: RunSummary) {
  const seen = new Map<string, RunSummary>();
  for (const run of runs) {
    if (run.config.split !== selected.config.split || run.config.answer_model !== selected.config.answer_model
      || Boolean(run.config.calculator) !== Boolean(selected.config.calculator)) continue;
    if (!seen.has(run.config.retrieval)) seen.set(run.config.retrieval, run);
  }
  const order = ['dense', 'hybrid', 'hybrid_rerank'];
  return [...seen.values()].sort((a, b) => order.indexOf(a.config.retrieval) - order.indexOf(b.config.retrieval));
}

export function EvaluationView() {
  const [runs, setRuns] = useState<RunSummary[] | null>(null);
  const [error, setError] = useState('');
  const [runId, setRunId] = useState<string | null>(null);
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => {
    getRuns().then(list => { setRuns(list); setRunId(list[0]?.config.run_id ?? null); }).catch(() => setError('Could not load evaluation runs.'));
  }, []);
  useEffect(() => {
    if (!runId) return;
    setRun(null);
    getRun(runId).then(setRun).catch(() => setError('Could not load this run.'));
  }, [runId]);

  const selected = runs?.find(item => item.config.run_id === runId) ?? null;
  const compared = useMemo(() => (runs && selected ? comparable(runs, selected) : []), [runs, selected]);

  if (error && !runs) return <section className="evaluation"><p className="form-error">{error}</p></section>;
  if (!runs) return <section className="evaluation"><p className="muted">Loading runs…</p></section>;
  if (runs.length === 0) {
    return (
      <section className="evaluation">
        <h1 className="page-title">Evaluation</h1>
        <p className="muted">No runs yet. From the backend folder, run <code>python -m app.evaluation run --split dev</code>.</p>
      </section>
    );
  }

  return (
    <section className="evaluation">
      <header className="page-header">
        <h1>Evaluation</h1>
        <label className="run-picker">
          <span className="visually-hidden">Run</span>
          <select value={runId ?? ''} onChange={event => setRunId(event.target.value)}>
            {runs.map(item => <option key={item.config.run_id} value={item.config.run_id}>{runLabel(item)}</option>)}
          </select>
        </label>
      </header>

      {selected && (
        <>
          <dl className="run-facts">
            <div><dt>Questions</dt><dd>{selected.summary.questions} FinanceBench, {selected.config.split} split</dd></div>
            <div><dt>Answer model</dt><dd>{selected.config.answer_model}</dd></div>
            <div><dt>Embeddings</dt><dd>{selected.config.embedding_model.split('/').pop()}</dd></div>
            <div><dt>Median time</dt><dd>{selected.summary.median_latency_seconds ?? 'n/a'} s</dd></div>
          </dl>
          {compared.length > 0 && <CompareChart runs={compared} />}
          <p className="muted run-note">
            {selected.summary.judged_automatically} of {selected.summary.questions} prose answers were graded by an automated judge ({selected.config.judge_model}); single figures are compared by rule within 1%.
            {selected.summary.errors > 0 && ` ${selected.summary.errors} questions failed with an error.`} Accuracy here: {percent(selected.summary.answer_accuracy)}.
          </p>
        </>
      )}

      {run && run.config.run_id === runId
        ? <ResultsTable run={run} onNoteSaved={(questionId, note) => setRun({ ...run, results: run.results.map(r => r.question_id === questionId ? { ...r, note } : r) })} />
        : <p className="muted">Loading questions…</p>}
    </section>
  );
}
