import { useCallback, useState } from 'react';
import type { Entry, GenerationConfig, Page, Report } from './types';
import { loadSavedConfig } from './services/models';
import { useReports } from './hooks/useReports';
import { TopBar } from './components/shell/TopBar';
import { AskView } from './components/ask/AskView';
import { ReportsView } from './components/reports/ReportsView';
import { EvaluationView } from './components/evaluation/EvaluationView';
import { SettingsDialog } from './components/settings/SettingsDialog';

export function App() {
  const { reports, loading, error, refresh, add } = useReports();
  const [page, setPage] = useState<Page>('ask');
  const [reportId, setReportId] = useState<string | null>(null);
  const [generation, setGeneration] = useState<GenerationConfig>(loadSavedConfig);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const report = reports.find(item => item.id === reportId && item.status === 'ready') ?? null;
  const selectReport = useCallback((next: Report) => setReportId(next.id), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  function askReport(next: Report) {
    setReportId(next.id);
    setPage('ask');
  }

  return (
    <div className="app">
      <TopBar page={page} onNavigate={setPage} reportCount={reports.length} generation={generation} onOpenSettings={() => setSettingsOpen(true)} />
      <main className="main" id="main">
        {page === 'ask' ? (
          <AskView reports={reports} report={report} onSelectReport={selectReport} generation={generation}
            entries={entries} setEntries={setEntries} onGoToReports={() => setPage('reports')} />
        ) : page === 'evaluation' ? (
          <EvaluationView />
        ) : (
          <ReportsView reports={reports} loading={loading} error={error} onRetry={() => void refresh()}
            onUploaded={add} onAsk={askReport} />
        )}
      </main>
      <SettingsDialog open={settingsOpen} onClose={closeSettings} config={generation} onChange={setGeneration} />
    </div>
  );
}
