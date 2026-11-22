import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { Report } from '../../types';
import { IconArrowUp } from '../common/Icons';
import { ReportPicker } from './ReportPicker';

interface ComposerProps {
  reports: Report[];
  report: Report | null;
  onSelectReport: (report: Report) => void;
  onAsk: (question: string) => void;
  busy: boolean;
  autoFocus?: boolean;
}

const MAX_HEIGHT = 200;

export function Composer({ reports, report, onSelectReport, onAsk, busy, autoFocus }: ComposerProps) {
  const [question, setQuestion] = useState('');
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const element = input.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${Math.min(element.scrollHeight, MAX_HEIGHT)}px`;
  }, [question]);

  const canAsk = Boolean(report) && !busy && question.trim().length > 0;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canAsk) return;
    onAsk(question.trim());
    setQuestion('');
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <label className="visually-hidden" htmlFor="question">Question</label>
      <textarea id="question" ref={input} rows={1} value={question} autoFocus={autoFocus}
        onChange={event => setQuestion(event.target.value)} onKeyDown={handleKeyDown}
        placeholder={report ? 'Ask a question' : 'Choose a report first'}
        disabled={!report} maxLength={2000} />
      <div className="composer-bar">
        <ReportPicker reports={reports} value={report} onChange={onSelectReport} disabled={busy} />
        <button type="submit" className="send-button" disabled={!canAsk} aria-label="Ask">
          <IconArrowUp size={18} />
        </button>
      </div>
    </form>
  );
}
