import { FREE_ROUTER, GEMINI_MODEL, type GenerationConfig } from '../../services/models';
import { Segmented } from '../common/Segmented';
import { CloudModelFields } from './CloudModelFields';

type Provider = GenerationConfig['provider'];

const DEFAULTS: Record<Provider, GenerationConfig> = {
  openrouter: { provider: 'openrouter', model: FREE_ROUTER, api_key: '' },
  gemini: { provider: 'gemini', model: GEMINI_MODEL, api_key: '' },
  ollama: { provider: 'ollama' },
};

interface ModelSettingsProps {
  value: GenerationConfig;
  onChange: (value: GenerationConfig) => void;
}

export function ModelSettings({ value, onChange }: ModelSettingsProps) {
  return (
    <>
      <div className="field">
        <span id="provider-label">Provider</span>
        <Segmented<Provider> label="Provider" value={value.provider} onChange={provider => onChange(DEFAULTS[provider])} options={[
          { value: 'openrouter', label: 'OpenRouter' },
          { value: 'gemini', label: 'Gemini' },
          { value: 'ollama', label: 'Ollama' },
        ]} />
      </div>
      {value.provider === 'ollama'
        ? <p className="muted">Answers run on the Ollama model configured on the server.</p>
        : <CloudModelFields key={value.provider} value={value} onChange={onChange} />}
    </>
  );
}
