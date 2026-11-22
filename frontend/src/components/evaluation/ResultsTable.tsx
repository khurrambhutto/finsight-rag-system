import { Fragment, useState } from 'react';
import type { Run } from '../../services/evaluations';
import { Tick } from '../common/Tick';
import { ResultDetail } from './ResultDetail';

function Mark({ ok, label }: { ok: boolean | null; label: string }) {
  if (ok === null) return <span className="mark-unknown">Not judged</span>;
  return ok
    ? <span className="mark-ok"><Tick size={13} /><span className="visually-hidden">{label}: yes</span></span>
    : <span className="mark-no" aria-label={`${label}: no`}>No</span>;
}

interface ResultsTableProps {
  run: Run;
  onNoteSaved: (questionId: string, note: string) => void;
}

export function ResultsTable({ run, onNoteSaved }: ResultsTableProps) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="ledger-scroll">
      <table className="ledger results">
        <thead>
          <tr>
            <th scope="col">Question</th>
            <th scope="col" className="hide-narrow">Company</th>
            <th scope="col">Evidence</th>
            <th scope="col">Correct</th>
            <th scope="col">Cited</th>
            <th scope="col" className="numeric hide-narrow">Time</th>
          </tr>
        </thead>
        <tbody>
          {run.results.map(result => (
            <Fragment key={result.question_id}>
              <tr className={result.answer_correct ? '' : 'is-failed'}>
                <th scope="row">
                  <button type="button" className="row-title result-question" aria-expanded={open === result.question_id}
                    onClick={() => setOpen(open === result.question_id ? null : result.question_id)}>
                    {result.question}
                  </button>
                  {result.note && <span className="result-has-note">{result.note}</span>}
                </th>
                <td className="hide-narrow muted">{result.company}</td>
                <td><Mark ok={result.evidence_retrieved} label="Evidence retrieved" /></td>
                <td><Mark ok={result.answer_correct} label="Answer correct" /></td>
                <td><Mark ok={result.citation_supported} label="Citation supported" /></td>
                <td className="numeric hide-narrow">{result.latency_seconds.toFixed(1)} s</td>
              </tr>
              {open === result.question_id && (
                <tr className="result-open">
                  <td colSpan={6}>
                    <ResultDetail runId={run.config.run_id} result={result} onNoteSaved={note => onNoteSaved(result.question_id, note)} />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
