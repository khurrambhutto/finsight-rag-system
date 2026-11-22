import type { GenerationConfig, Page } from '../../types';
import { modelLabel } from '../../services/models';
import { Tick } from '../common/Tick';
import { IconChevron, IconSliders } from '../common/Icons';

interface TopBarProps {
  page: Page;
  onNavigate: (page: Page) => void;
  reportCount: number;
  generation: GenerationConfig;
  onOpenSettings: () => void;
}

export function TopBar({ page, onNavigate, reportCount, generation, onOpenSettings }: TopBarProps) {
  return (
    <header className="topbar">
      <a className="wordmark" href="/" onClick={event => { event.preventDefault(); onNavigate('ask'); }}>
        <Tick size={18} />
        FinSight
      </a>

      <nav className="nav" aria-label="Main">
        <button type="button" className="nav-link" aria-current={page === 'ask' ? 'page' : undefined} onClick={() => onNavigate('ask')}>
          Ask
        </button>
        <button type="button" className="nav-link" aria-current={page === 'reports' ? 'page' : undefined} onClick={() => onNavigate('reports')}>
          Reports
          {reportCount > 0 && <span className="nav-count">{reportCount}</span>}
        </button>
        <button type="button" className="nav-link" aria-current={page === 'evaluation' ? 'page' : undefined} onClick={() => onNavigate('evaluation')}>
          Evaluation
        </button>
      </nav>

      <button type="button" className="model-button" onClick={onOpenSettings} aria-label={`Answer model: ${modelLabel(generation)}. Change`}>
        <IconSliders size={16} className="model-icon" />
        <span className="model-name">{modelLabel(generation)}</span>
        <IconChevron size={14} className="model-chevron" />
      </button>
    </header>
  );
}
