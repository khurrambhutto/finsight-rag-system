import { useEffect, useMemo, useState } from 'react';
import type { Extraction, Report } from '../../types';
import { getExtraction, processReport } from '../../services/reports';
import { pdfUrl, reportName } from '../../lib/format';
import { Modal } from '../common/Modal';
import { PassageCard } from '../common/PassageCard';
import { Segmented } from '../common/Segmented';
import { StatusMark } from '../common/StatusMark';
import { IconExternal, IconRefresh, IconSearch } from '../common/Icons';

interface PassagesSheetProps {
  report: Report | null;
  onClose: () => void;
  onAsk: (report: Report) => void;
  onProcessed: () => void;
}

type Kind = 'all' | 'table' | 'text';

export function PassagesSheet({ report, onClose, onAsk, onProcessed }: PassagesSheetProps) {
  const [data, setData] = useState<Extraction | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<Kind>('all');
  const [starting, setStarting] = useState(false);
  const id = report?.id;
  const status = report?.status;

  useEffect(() => {
    setData(null); setError(''); setQuery(''); setKind('all');
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    getExtraction(id)
      .then(result => { if (active) { setData(result); setError(''); } })
      .catch(() => { if (active) setError('Could not load passages.'); });
    return () => { active = false; };
  }, [id, status]);

  const chunks = data?.chunks ?? [];
  const tables = chunks.filter(chunk => chunk.content_type === 'table').length;
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return chunks.filter(chunk =>
      (kind === 'all' || (kind === 'table') === (chunk.content_type === 'table')) &&
      (!needle || chunk.text.toLowerCase().includes(needle) || chunk.section?.toLowerCase().includes(needle)));
  }, [chunks, query, kind]);

  async function process() {
    if (!report) return;
    setStarting(true);
    try { await processReport(report.id); onProcessed(); }
    catch { setError('Could not start processing.'); }
    finally { setStarting(false); }
  }

  const actions = report && (
    <div className="sheet-actions">
      {report.status === 'ready' && <button type="button" className="primary-button" onClick={() => onAsk(report)}>Ask</button>}
      {(report.status === 'pending' || report.status === 'failed') && (
        <button type="button" className="secondary-button" onClick={() => void process()} disabled={starting}>
          <IconRefresh /> {report.status === 'failed' ? 'Try again' : 'Process'}
        </button>
      )}
      <a className="icon-button" href={pdfUrl(report.id)} target="_blank" rel="noreferrer" aria-label="Open PDF"><IconExternal size={18} /></a>
    </div>
  );

  return (
    <Modal open={Boolean(report)} onClose={onClose} variant="sheet" actions={actions}
      title={report ? reportName(report) : ''}>
      {report && (
        <div className="passages">
          <div className="passages-status">
            <StatusMark status={report.status} />
            <span className="muted file-cell" title={report.filename}>{report.filename}</span>
          </div>
          {report.error && <p className="form-error">{report.error}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}

          {chunks.length > 0 && (
            <div className="passages-filters">
              <label className="search">
                <IconSearch />
                <span className="visually-hidden">Search passages</span>
                <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search passages" />
              </label>
              <Segmented label="Passage type" value={kind} onChange={setKind} options={[
                { value: 'all', label: 'All', count: chunks.length },
                { value: 'text', label: 'Text', count: chunks.length - tables },
                { value: 'table', label: 'Tables', count: tables },
              ]} />
            </div>
          )}

          {!data && !error && <p className="muted">Loading passages…</p>}
          {data && chunks.length === 0 && (
            <p className="muted">{report.status === 'processing' ? 'Extracting text and tables. Passages appear when processing finishes.' : 'No passages yet. Process the report to extract them.'}</p>
          )}
          {chunks.length > 0 && visible.length === 0 && <p className="muted">No passages match “{query}”.</p>}

          <div className="evidence-list">
            {visible.map(chunk => <PassageCard key={chunk.id} passage={chunk} />)}
          </div>
        </div>
      )}
    </Modal>
  );
}
