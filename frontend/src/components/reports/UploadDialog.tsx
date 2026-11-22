import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Report } from '../../types';
import { uploadReport } from '../../services/reports';
import { guessReportDetails } from '../../lib/format';
import { Modal } from '../common/Modal';
import { IconUpload } from '../common/Icons';

interface UploadDialogProps {
  open: boolean;
  initialFile: File | null;
  onClose: () => void;
  onUploaded: (report: Report) => void;
}

const thisYear = new Date().getFullYear();

export function UploadDialog({ open, initialFile, onClose, onUploaded }: UploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [company, setCompany] = useState('');
  const [year, setYear] = useState(String(thisYear - 1));
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  function choose(next: File | null) {
    if (!next) return;
    if (!next.name.toLowerCase().endsWith('.pdf')) {
      setError('Choose a PDF file.');
      return;
    }
    const guess = guessReportDetails(next.name);
    setFile(next);
    setError('');
    setCompany(current => current || guess.company || '');
    if (guess.year) setYear(String(guess.year));
  }

  useEffect(() => {
    if (!open) return;
    setFile(null); setCompany(''); setYear(String(thisYear - 1)); setError('');
    choose(initialFile);
  }, [open, initialFile]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!file) { setError('Choose a PDF file.'); return; }
    setUploading(true);
    setError('');
    try {
      onUploaded(await uploadReport({ file, company: company.trim(), year: Number(year) }));
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Upload failed. Try again.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal open={open} onClose={() => { if (!uploading) onClose(); }} title="Upload a report">
      <form className="form" onSubmit={submit}>
        <input ref={picker} type="file" accept=".pdf,application/pdf" hidden onChange={event => choose(event.target.files?.[0] ?? null)} />
        <button type="button" className={`file-slot${file ? ' has-file' : ''}`} onClick={() => picker.current?.click()} disabled={uploading}>
          {file ? (
            <>
              <span className="file-slot-name">{file.name}</span>
              <span className="file-slot-size">{(file.size / 1048576).toFixed(1)} MB</span>
            </>
          ) : (
            <><IconUpload size={20} /> Choose a PDF</>
          )}
        </button>

        <div className="field-row">
          <label className="field">
            <span>Company</span>
            <input value={company} onChange={event => setCompany(event.target.value)} required maxLength={200} disabled={uploading} placeholder="Microsoft" />
          </label>
          <label className="field field-year">
            <span>Year</span>
            <input type="number" inputMode="numeric" value={year} onChange={event => setYear(event.target.value)}
              required min={1900} max={thisYear + 1} disabled={uploading} />
          </label>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onClose} disabled={uploading}>Cancel</button>
          <button type="submit" className="primary-button" disabled={uploading || !file || !company.trim()}>
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
