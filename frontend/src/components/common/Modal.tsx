import { useId, type ReactNode } from 'react';
import { useDialog } from '../../hooks/useDialog';
import { IconClose } from './Icons';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  variant?: 'modal' | 'sheet';
  actions?: ReactNode;
}

/** A centered modal, or a sheet that slides in from the right edge. */
export function Modal({ open, onClose, title, children, variant = 'modal', actions }: ModalProps) {
  const ref = useDialog(open, onClose);
  const titleId = useId();

  return (
    <dialog ref={ref} className={`dialog dialog-${variant}`} aria-labelledby={titleId}>
      {open && (
        <div className="dialog-frame">
          <header className="dialog-header">
            <h2 id={titleId} className="dialog-title">{title}</h2>
            {actions}
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
              <IconClose size={18} />
            </button>
          </header>
          <div className="dialog-body">{children}</div>
        </div>
      )}
    </dialog>
  );
}
