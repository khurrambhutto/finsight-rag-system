import { useEffect, useState } from 'react';
import { FREE_ROUTER, GEMINI_MODEL, getModels, type CloudConfig, type ModelCatalog } from '../../services/models';
import { IconExternal, IconRefresh } from '../common/Icons';

type CatalogState = { kind: 'loading' } | { kind: 'ready'; data: ModelCatalog } | { kind: 'error' };

const PROVIDERS = {
  openrouter: { fallback: { id: FREE_ROUTER, name: 'Best free model (auto)' }, keyUrl: 'https://openrouter.ai/settings/keys', name: 'OpenRouter' },
  gemini: { fallback: { id: GEMINI_MODEL, name: 'Gemini 3.5 Flash-Lite' }, keyUrl: 'https://aistudio.google.com/apikey', name: 'Gemini' },
} as const;

interface CloudModelFieldsProps {
  value: CloudConfig;
  onChange: (value: CloudConfig) => void;
}

export function CloudModelFields({ value, onChange }: CloudModelFieldsProps) {
  const [catalog, setCatalog] = useState<CatalogState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const provider = PROVIDERS[value.provider];

  useEffect(() => {
    const controller = new AbortController();
    setCatalog({ kind: 'loading' });
    getModels({ provider: value.provider, signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setCatalog({ kind: 'ready', data }); })
      .catch(() => { if (!controller.signal.aborted) setCatalog({ kind: 'error' }); });
    return () => controller.abort();
  }, [value.provider, attempt]);

  const listed = catalog.kind === 'ready' && catalog.data.models.length > 0 ? catalog.data.models : [provider.fallback];
  const models = listed.some(model => model.id === value.model) ? listed : [...listed, { id: value.model, name: value.model }];
  const serverKey = catalog.kind === 'ready' && catalog.data.api_key_configured;

  return (
    <>
      <label className="field">
        <span className="field-label-row">
          Model
          {catalog.kind === 'loading' && <span className="muted">Loading…</span>}
          {catalog.kind === 'error' && (
            <button type="button" className="text-button" onClick={() => setAttempt(count => count + 1)}>
              <IconRefresh size={14} /> Couldn't load models. Retry
            </button>
          )}
        </span>
        <select value={value.model} onChange={event => onChange({ ...value, model: event.target.value })}>
          {models.map(model => <option key={model.id} value={model.id}>{model.name}</option>)}
        </select>
      </label>

      <label className="field">
        <span className="field-label-row">
          API key
          <a className="text-button" href={provider.keyUrl} target="_blank" rel="noreferrer">Get a key <IconExternal size={13} /></a>
        </span>
        <input type="password" autoComplete="off" spellCheck={false} value={value.api_key}
          onChange={event => onChange({ ...value, api_key: event.target.value })}
          placeholder={serverKey ? 'Using the server key' : `${provider.name} API key`} />
      </label>
    </>
  );
}
