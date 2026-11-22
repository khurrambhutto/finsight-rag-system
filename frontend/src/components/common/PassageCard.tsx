import type { ReactNode } from 'react';
import type { Passage } from '../../types';
import { pdfUrl } from '../../lib/format';
import { CopyButton } from './CopyButton';
import { IconExternal } from './Icons';

interface PassageCardProps {
  passage: Pick<Passage, 'document_id' | 'page' | 'section' | 'content_type' | 'text'>;
  /** Left gutter content, e.g. the citation tick or nothing. */
  marker?: ReactNode;
  highlighted?: boolean;
  id?: string;
  onHover?: (hovering: boolean) => void;
}

/** One extracted passage, set like a ledger line: the gutter holds the mark, the body holds the source text. */
export function PassageCard({ passage, marker, highlighted, id, onHover }: PassageCardProps) {
  const isTable = passage.content_type === 'table';
  return (
    <article id={id} className={`passage${marker ? ' has-marker' : ''}${highlighted ? ' is-highlighted' : ''}`}
      onMouseEnter={onHover && (() => onHover(true))} onMouseLeave={onHover && (() => onHover(false))}>
      {marker && <div className="passage-gutter">{marker}</div>}
      <div className="passage-main">
        <header className="passage-meta">
          <a className="page-link" href={pdfUrl(passage.document_id, passage.page)} target="_blank" rel="noreferrer">
            Page {passage.page}
            <IconExternal size={13} />
          </a>
          {isTable && <span className="kind">Table</span>}
          {passage.section && <span className="passage-section" title={passage.section}>{passage.section}</span>}
          <span className="passage-copy"><CopyButton text={passage.text} /></span>
        </header>
        {isTable ? <pre className="passage-table">{passage.text}</pre> : <p className="passage-text">{passage.text}</p>}
      </div>
    </article>
  );
}
