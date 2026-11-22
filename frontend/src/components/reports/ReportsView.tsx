import { useCallback, useState } from 'react';
import type { Report } from '../../types';
import { useFileDrop } from '../../hooks/useFileDrop';
import { IconUpload } from '../common/Icons';
import { PassagesSheet } from './PassagesSheet';
import { ReportTable } from './ReportTable';
import { UploadDialog } from './UploadDialog';

interface ReportsViewProps {
  reports: Report[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  onUploaded: (report: Report) => void;
  onAsk: (report: Report) => void;
}

export function ReportsView({ reports, loading, error, onRetry, onUploaded, onAsk }: ReportsViewProps) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const openReport = reports.find(report => report.id === openId) ?? null;

  const startUpload = useCallback((file: File | null) => {
    setDroppedFile(file);
    setUploadOpen(true);
  }, []);
  const dragging = useFileDrop(startUpload, !uploadOpen);

  let body;
  if (loading && reports.length === 0) body = <p className="muted page-note">Loading reports…</p>;
  else if (error && reports.length === 0) body = (
    <div className="page-note">
      <p>Can't reach the FinSight server. Check that the backend is running on port 8000.</p>
      <button type="button" className="secondary-button" onClick={onRetry}>Try again</button>
    </div>
  );
  else if (reports.length === 0) body = (
    <button type="button" className="drop-slot" onClick={() => startUpload(null)}>
      <IconUpload size={22} />
      <span>Drop an annual report PDF here, or choose one</span>
    </button>
  );
  else body = <ReportTable reports={reports} onAsk={onAsk} onOpen={report => setOpenId(report.id)} />;

  return (
    <section className="reports">
      <header className="page-header">
        <h1>Reports</h1>
        <button type="button" className="primary-button" onClick={() => startUpload(null)}>
          <IconUpload /> Upload
        </button>
      </header>

      {body}

      {dragging && <div className="drop-overlay" aria-hidden="true"><span>Drop to upload</span></div>}

      <UploadDialog open={uploadOpen} initialFile={droppedFile} onClose={() => setUploadOpen(false)} onUploaded={onUploaded} />
      <PassagesSheet report={openReport} onClose={() => setOpenId(null)} onAsk={onAsk} onProcessed={onRetry} />
    </section>
  );
}
