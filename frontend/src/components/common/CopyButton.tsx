import { useClipboard } from '../../hooks/useClipboard';
import { IconCheck, IconCopy } from './Icons';

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const { copied, copy } = useClipboard();
  const done = copied === 'text';
  return (
    <button type="button" className="ghost-button" onClick={() => copy('text', text)} aria-label={done ? 'Copied' : label}>
      {done ? <IconCheck /> : <IconCopy />}
      <span aria-live="polite">{done ? 'Copied' : label}</span>
    </button>
  );
}
