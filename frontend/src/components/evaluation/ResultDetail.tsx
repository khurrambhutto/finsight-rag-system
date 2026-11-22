import { useEffect, useState } from 'react';
import type { RunResult } from '../../services/evaluations';
import { saveNote } from '../../services/evaluations';

interface ResultDetailProps {
  runId: string;
  result: RunResult;
  onNoteSaved: (note: string) => void;
}

/** What was expected, what FinSight said, where it looked, and the reviewer's note on why. */
export function ResultDetail({ runId, result, onNoteSaved }: ResultDetailProps) {
  const [note, setNote] = useState(result.note);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  useEffect(() => { setNote(result.note); setState('idle'); }, [result.question_id, result.note]);
  const expected = new Set(result.expected_evidence_pages);

  async function save() {
    setState('saving');
    try { await saveNote(runId, result.question_id, note); onNoteSaved(note.trim()); setState('saved'); }
    catch { setState('error'); }
  }

  return (
    <div className="result-detail">
      <div className="result-answers">
        <div><h4>Expected</h4><p>{result.expected_answer}</p></div>
        <div><h4>FinSight</h4><p>{result.error ?? result.generated_answer}</p></div>
      </div>
      <p className="muted result-judge">{result.judged_by}: {result.judge_reason}</p>
      <div className="result-pages">
        <span>Evidence on {result.expected_evidence_pages.map(p => `p. ${p}`).join(', ')}</span>
        <span>Searched {result.retrieved_pages.length ? result.retrieved_pages.map(p => `p. ${p}`).join(', ') : 'nothing'}</span>
        <span>Cited {result.cited_pages.length ? result.cited_pages.map(p => `p. ${p}`).join(', ') : 'nothing'}</span>
      </div>
      <details className="result-passages">
        <summary>Searched passages ({result.retrieved_passages.length})</summary>
        {result.retrieved_passages.map((passage, index) => (
          <div key={index} className={`result-passage${expected.has(passage.page) ? ' is-evidence' : ''}`}>
            <span className="result-passage-meta">Page {passage.page}{passage.content_type === 'table' ? ' · table' : ''}{expected.has(passage.page) ? ' · expected evidence' : ''}</span>
            <pre>{passage.text}</pre>
          </div>
        ))}
      </details>
      <label className="field result-note">
        <span>Why it failed</span>
        <textarea rows={2} value={note} maxLength={2000} onChange={event => { setNote(event.target.value); setState('idle'); }} />
      </label>
      <div className="result-note-actions">
        <button type="button" className="secondary-button" onClick={() => void save()} disabled={state === 'saving' || note === result.note}>Save note</button>
        <span className="muted" aria-live="polite">{state === 'saved' ? 'Saved' : state === 'error' ? 'Could not save the note.' : ''}</span>
      </div>
    </div>
  );
}
