import type { Report } from '../../types';
import { reportName } from '../../lib/format';
import { IconChevron } from '../common/Icons';

interface ReportPickerProps {
  reports: Report[];
  value: Report | null;
  onChange: (report: Report) => void;
  disabled?: boolean;
}

/** A native select dressed as a chip, so it stays keyboard and mobile friendly. */
export function ReportPicker({ reports, value, onChange, disabled }: ReportPickerProps) {
  return (
    <label className="report-picker">
      <span className="visually-hidden">Report</span>
      <select value={value?.id ?? ''} disabled={disabled || reports.length === 0}
        onChange={event => {
          const next = reports.find(report => report.id === event.target.value);
          if (next) onChange(next);
        }}>
        {!value && <option value="" disabled>Choose a report</option>}
        {reports.map(report => <option key={report.id} value={report.id}>{reportName(report)}</option>)}
      </select>
      <IconChevron size={14} />
    </label>
  );
}
