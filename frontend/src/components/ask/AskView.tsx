import { useEffect, useRef, useState } from 'react';
import type { Entry as EntryData, GenerationConfig, Report } from '../../types';
import { askQuestion } from '../../services/questions';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Modal } from '../common/Modal';
import { IconUpload } from '../common/Icons';
import { AskIntro } from './AskIntro';
import { Composer } from './Composer';
import { Entry } from './Entry';
import { Evidence } from './Evidence';

interface AskViewProps {
  reports: Report[];
  report: Report | null;
  onSelectReport: (report: Report) => void;
  generation: GenerationConfig;
  entries: EntryData[];
  setEntries: React.Dispatch<React.SetStateAction<EntryData[]>>;
  onGoToReports: () => void;
}

export function AskView({ reports, report, onSelectReport, generation, entries, setEntries, onGoToReports }: AskViewProps) {
  const ready = reports.filter(item => item.status === 'ready');
  const wide = useMediaQuery('(min-width: 1100px)');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  const busy = entries.some(entry => entry.state === 'loading');
  const focused = entries.find(entry => entry.id === focusedId && entry.state === 'done')
    ?? [...entries].reverse().find(entry => entry.state === 'done') ?? null;
  const activeCitation = hovered ?? pinned;

  useEffect(() => {
    if (!report && ready.length > 0) onSelectReport(ready[0]);
  }, [report, ready, onSelectReport]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [entries.length, entries.at(-1)?.state]);

  function focusEntry(id: string) {
    if (id !== focused?.id) { setPinned(null); setHovered(null); }
    setFocusedId(id);
  }

  async function ask(question: string) {
    if (!report || busy) return;
    const id = crypto.randomUUID();
    setEntries(previous => [...previous, { id, question, report, state: 'loading', citations: [], retrieved: [] }]);
    try {
      const result = await askQuestion({ question, documentId: report.id, generation });
      setEntries(previous => previous.map(entry => entry.id === id
        ? { ...entry, state: 'done', answer: result.answer, citations: result.citations, retrieved: result.retrieved_passages, model: result.model, calculation: result.calculation }
        : entry));
      setFocusedId(id);
      setPinned(null);
    } catch (error) {
      setEntries(previous => previous.map(entry => entry.id === id
        ? { ...entry, state: 'error', error: error instanceof Error ? error.message : 'Could not answer the question.' }
        : entry));
    }
  }

  if (ready.length === 0) {
    return (
      <section className="ask-blank">
        <h1>No reports ready to ask yet</h1>
        <p>{reports.length === 0 ? 'Upload an annual report to start.' : 'Your reports are still being processed.'}</p>
        <button type="button" className="primary-button" onClick={onGoToReports}>
          <IconUpload /> {reports.length === 0 ? 'Upload a report' : 'View reports'}
        </button>
      </section>
    );
  }

  const composer = <Composer reports={ready} report={report} onSelectReport={onSelectReport} onAsk={question => void ask(question)} busy={busy} autoFocus />;

  if (entries.length === 0) {
    return (
      <section className="ask ask-start">
        <AskIntro report={report} onPick={question => void ask(question)} disabled={busy}>{composer}</AskIntro>
      </section>
    );
  }

  const evidence = (
    <Evidence entry={focused} activeCitation={activeCitation} pinnedCitation={pinned} onCitation={setHovered} />
  );

  return (
    <section className="ask ask-log">
      <div className="log">
        <div className="log-header">
          <button type="button" className="ghost-button" onClick={() => { setEntries([]); setFocusedId(null); }} disabled={busy}>
            Clear questions
          </button>
        </div>
        <div className="log-entries">
          {entries.map(entry => (
            <Entry key={entry.id} entry={entry} focused={entry.id === focused?.id}
              activeCitation={activeCitation}
              onFocus={() => focusEntry(entry.id)}
              onCitation={(index, pin) => {
                if (pin) { setPinned(index); if (!wide) setSheetOpen(true); } else setHovered(index);
              }}
              onOpenSources={wide ? undefined : () => setSheetOpen(true)} />
          ))}
          <div ref={end} />
        </div>
        <div className="log-composer">{composer}</div>
      </div>

      {wide ? (
        <aside className="margin" aria-label="Sources">{evidence}</aside>
      ) : (
        <Modal open={sheetOpen} onClose={() => setSheetOpen(false)} variant="sheet" title="Sources">{evidence}</Modal>
      )}
    </section>
  );
}
