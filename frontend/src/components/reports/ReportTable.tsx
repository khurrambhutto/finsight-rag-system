import type { Report } from '../../types';
import { formatDate, pdfUrl } from '../../lib/format';
import { StatusMark } from '../common/StatusMark';
import { IconExternal } from '../common/Icons';

interface ReportTableProps {
  reports: Report[];
  onAsk: (report: Report) => void;
  onOpen: (report: Report) => void;
}

export function ReportTable({ reports, onAsk, onOpen }: ReportTableProps) {
  return (
    <div className="ledger-scroll">
      <table className="ledger">
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col" className="numeric">Year</th>
            <th scope="col" className="hide-narrow">File</th>
            <th scope="col" className="hide-narrow">Uploaded</th>
            <th scope="col">Status</th>
            <th scope="col"><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {reports.map(report => (
            <tr key={report.id}>
              <th scope="row">
                <button type="button" className="row-title" onClick={() => onOpen(report)}>{report.company}</button>
              </th>
              <td className="numeric">{report.year}</td>
              <td className="hide-narrow file-cell" title={report.filename}>{report.filename}</td>
              <td className="hide-narrow muted">{formatDate(report.uploaded_at)}</td>
              <td>
                <StatusMark status={report.status} />
                {report.status === 'failed' && report.error && <span className="row-error" title={report.error}>{report.error}</span>}
              </td>
              <td className="row-actions">
                {report.status === 'ready' && <button type="button" className="text-button" onClick={() => onAsk(report)}>Ask</button>}
                <button type="button" className="text-button" onClick={() => onOpen(report)}>Passages</button>
                <a className="icon-button hide-narrow" href={pdfUrl(report.id)} target="_blank" rel="noreferrer" aria-label={`Open ${report.filename}`}>
                  <IconExternal />
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
