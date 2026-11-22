import type { Entry as EntryData } from '../../types';
import { reportName } from '../../lib/format';
import { CopyButton } from '../common/CopyButton';
import { CalculationBlock } from './CalculationBlock';
import { Tick } from '../common/Tick';
import { IconPanel } from '../common/Icons';

interface EntryProps {
  entry: EntryData;
  focused: boolean;
  activeCitation: number | null;
  onFocus: () => void;
  onCitation: (index: number | null, pin?: boolean) => void;
  /** Shown when the evidence lives in a sheet instead of the margin. */
  onOpenSources?: () => void;
}

export function Entry({ entry, focused, activeCitation, onFocus, onCitation, onOpenSources }: EntryProps) {
  return (
    <article className={`entry${focused ? ' is-focused' : ''}`} aria-busy={entry.state === 'loading'}
      onClick={entry.state === 'done' ? onFocus : undefined}>
      <h2 className="entry-question">{entry.question}</h2>

      {entry.state === 'loading' && (
        <div className="entry-reading" role="status">
          <span className="visually-hidden">Reading {reportName(entry.report)}</span>
          <span className="reading-line" /><span className="reading-line" /><span className="reading-line" />
        </div>
      )}

      {entry.state === 'error' && <p className="entry-error" role="alert">{entry.error}</p>}

      {entry.state === 'done' && (
        <>
          <div className="entry-answer">
            {entry.answer?.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>

          {entry.calculation && <CalculationBlock calculation={entry.calculation} documentId={entry.report.id} />}

          {entry.citations.length > 0 && (
            <ul className="ticks" aria-label="Cited pages">
              {entry.citations.map((citation, index) => (
                <li key={index} style={{ '--i': index } as React.CSSProperties}>
                  <button type="button" className="tick-chip"
                    aria-pressed={focused && activeCitation === index}
                    onMouseEnter={() => focused && onCitation(index)}
                    onMouseLeave={() => focused && onCitation(null)}
                    onFocus={() => focused && onCitation(index)}
                    onClick={event => { event.stopPropagation(); onFocus(); onCitation(index, true); }}>
                    <Tick draw />
                    <span className="tick-number">{index + 1}</span>
                    <span>p.&nbsp;{citation.page}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <footer className="entry-meta">
            <span>{reportName(entry.report)}</span>
            {entry.model && <span>{entry.model}</span>}
            <span className="entry-actions">
              {onOpenSources && (entry.citations.length > 0 || entry.retrieved.length > 0) && (
                <button type="button" className="ghost-button" onClick={event => { event.stopPropagation(); onFocus(); onOpenSources(); }}>
                  <IconPanel /> Sources
                </button>
              )}
              {entry.answer && <CopyButton text={entry.answer} />}
            </span>
          </footer>
        </>
      )}
    </article>
  );
}
