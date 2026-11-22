import type { ReactNode } from 'react';
import type { Report } from '../../types';

const EXAMPLES = [
  'How did total revenue change from the previous year?',
  'What drove the change in operating income?',
  'How much cash came from operating activities?',
  'What are the main risk factors?',
];

interface AskIntroProps {
  report: Report | null;
  onPick: (question: string) => void;
  disabled: boolean;
  children: ReactNode;
}

/** First view of Ask: names the report being read and offers a few starting questions. */
export function AskIntro({ report, onPick, disabled, children }: AskIntroProps) {
  return (
    <div className="ask-intro">
      {report && (
        <h1 className="report-title">
          <span className="report-title-company">{report.company}</span>
          <span className="report-title-year">{report.year}</span>
        </h1>
      )}
      {children}
      <ul className="examples" aria-label="Example questions">
        {EXAMPLES.map(example => (
          <li key={example}>
            <button type="button" className="example" onClick={() => onPick(example)} disabled={disabled || !report}>{example}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
