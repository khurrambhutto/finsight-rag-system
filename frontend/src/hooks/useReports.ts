import { useCallback, useEffect, useState } from 'react';
import { getReports } from '../services/reports';
import type { Report } from '../types';

const POLL_MS = 3000;

/** Loads reports and keeps polling while any report is still being processed. */
export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setReports(await getReports());
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const busy = reports.some(report => report.status === 'processing');
  useEffect(() => {
    if (!busy && !error) return;
    const timer = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [busy, error, refresh]);

  const add = useCallback((report: Report) => {
    setReports(previous => [report, ...previous.filter(item => item.id !== report.id)]);
  }, []);

  return { reports, loading, error, refresh, add };
}
