import { useState } from 'react';
import type { RunSummary } from '../../services/evaluations';
import { RETRIEVAL_LABELS, percent } from '../../services/evaluations';

const METRICS = [
  { key: 'evidence_retrieval_rate', label: 'Evidence retrieved' },
  { key: 'answer_accuracy', label: 'Answer correct' },
  { key: 'citation_support_rate', label: 'Citation supported' },
] as const;

interface CompareChartProps {
  runs: RunSummary[];
}

/** Grouped horizontal bars: one group per metric, one bar per retrieval setup. Values are always labelled. */
export function CompareChart({ runs }: CompareChartProps) {
  const [hover, setHover] = useState<string | null>(null);
  return (
    <figure className="compare" aria-label="Metrics by retrieval setup">
      <ul className="compare-legend">
        {runs.map((run, index) => (
          <li key={run.config.run_id}><span className={`swatch series-${index + 1}`} aria-hidden="true" />{RETRIEVAL_LABELS[run.config.retrieval] ?? run.config.retrieval}</li>
        ))}
      </ul>
      <div className="compare-groups">
        {METRICS.map(metric => (
          <div key={metric.key} className="compare-group" role="group" aria-label={metric.label}>
            <span className="compare-metric">{metric.label}</span>
            <div className="compare-bars">
              {runs.map((run, index) => {
                const value = run.summary[metric.key];
                const id = `${metric.key}-${run.config.run_id}`;
                const name = RETRIEVAL_LABELS[run.config.retrieval] ?? run.config.retrieval;
                return (
                  <div key={id} className="compare-row" onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)}
                    tabIndex={0} onFocus={() => setHover(id)} onBlur={() => setHover(null)}
                    aria-label={`${name}: ${metric.label} ${percent(value)}`}>
                    <span className="compare-track">
                      <span className={`compare-bar series-${index + 1}`} style={{ width: `${(value ?? 0) * 100}%` }} />
                    </span>
                    <span className="compare-value">{percent(value)}</span>
                    {hover === id && (
                      <span className="compare-tip" role="tooltip">
                        <b>{name}</b> {metric.label.toLowerCase()} on {Math.round((value ?? 0) * run.summary.questions)} of {run.summary.questions} questions
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}
