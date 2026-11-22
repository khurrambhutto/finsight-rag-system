import type { GenerationConfig } from '../../types';
import { saveConfig } from '../../services/models';
import { Modal } from '../common/Modal';
import { ModelSettings } from './ModelSettings';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  config: GenerationConfig;
  onChange: (config: GenerationConfig) => void;
}

export function SettingsDialog({ open, onClose, config, onChange }: SettingsDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title="Answer model">
      <form className="form" onSubmit={event => { event.preventDefault(); onClose(); }}>
        <ModelSettings value={config} onChange={next => { onChange(next); saveConfig(next); }} />
        <div className="form-actions">
          <button type="submit" className="primary-button">Done</button>
        </div>
      </form>
    </Modal>
  );
}
