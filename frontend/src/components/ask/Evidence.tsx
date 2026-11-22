import { useEffect, useState } from 'react';
import type { Entry } from '../../types';
import { PassageCard } from '../common/PassageCard';
import { Segmented } from '../common/Segmented';
import { Tick } from '../common/Tick';

interface EvidenceProps {
  entry: Entry | null;
  activeCitation: number | null;
  pinnedCitation: number | null;
  onCitation: (index: number | null) => void;
}

type View = 'cited' | 'retrieved';

/** The margin beside the answers: the source passages for the focused entry. */
export function Evidence({ entry, activeCitation, pinnedCitation, onCitation }: EvidenceProps) {
  const [view, setView] = useState<View>('cited');

  useEffect(() => {
    setView(entry && entry.citations.length === 0 ? 'retrieved' : 'cited');
  }, [entry?.id]);

  useEffect(() => {
    if (pinnedCitation === null) return;
    setView('cited');
    requestAnimationFrame(() => {
      document.getElementById(`citation-${pinnedCitation}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }, [pinnedCitation]);

  if (!entry) return <p className="evidence-empty">Cited pages appear here.</p>;

  const passages = view === 'cited' ? entry.citations : entry.retrieved;

  return (
    <div className="evidence">
      <Segmented label="Passages" value={view} onChange={setView} options={[
        { value: 'cited', label: 'Cited', count: entry.citations.length },
        { value: 'retrieved', label: 'Searched', count: entry.retrieved.length },
      ]} />
      {passages.length === 0 ? (
        <p className="evidence-empty">{view === 'cited' ? 'This answer cites no pages.' : 'No passages matched.'}</p>
      ) : (
        <div className="evidence-list">
          {passages.map((passage, index) => (
            <PassageCard key={`${view}-${index}`} id={view === 'cited' ? `citation-${index}` : undefined}
              passage={passage}
              highlighted={view === 'cited' && activeCitation === index}
              onHover={view === 'cited' ? hovering => onCitation(hovering ? index : null) : undefined}
              marker={view === 'cited' ? <span className="gutter-tick"><Tick /><span>{index + 1}</span></span> : null} />
          ))}
        </div>
      )}
    </div>
  );
}
