import type { Report } from '../../types';
import { Tick } from './Tick';

const LABELS: Record<Report['status'], string> = {
  ready: 'Ready',
  processing: 'Processing',
  pending: 'Not processed',
  failed: 'Failed',
};

export function StatusMark({ status }: { status: Report['status'] }) {
  return (
    <span className={`status status-${status}`}>
      {status === 'ready' ? <Tick size={13} /> : <span className="status-dot" aria-hidden="true" />}
      {LABELS[status]}
    </span>
  );
}
