import React, { useState } from 'react';
import { RequestConfig, HttpMethod, KeyValue } from '../types';
import { nanoid } from '../utils';
import KeyValueEditor from './KeyValueEditor';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: '#4ade80',
  POST: '#60a5fa',
  PUT: '#f59e0b',
  PATCH: '#a78bfa',
  DELETE: '#f87171',
  HEAD: '#94a3b8',
  OPTIONS: '#94a3b8',
};

interface Props {
  request: RequestConfig;
  onChange: (r: RequestConfig) => void;
  onSend: () => void;
  loading: boolean;
}

type Tab = 'params' | 'headers' | 'body';

export default function RequestBuilder({ request, onChange, onSend, loading }: Props) {
  const [tab, setTab] = useState<Tab>('headers');

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') onSend();
  };

  const set = (patch: Partial<RequestConfig>) => onChange({ ...request, ...patch });

  return (
    <div className="request-builder" onKeyDown={handleKeyDown}>
      <div className="url-bar">
        <select
          className="method-select"
          value={request.method}
          onChange={e => set({ method: e.target.value as HttpMethod })}
          style={{ color: METHOD_COLORS[request.method] }}
        >
          {METHODS.map(m => (
            <option key={m} value={m} style={{ color: METHOD_COLORS[m] }}>{m}</option>
          ))}
        </select>
        <input
          className="url-input"
          placeholder="https://api.example.com/endpoint"
          value={request.url}
          onChange={e => set({ url: e.target.value })}
          onKeyDown={e => e.key === 'Enter' && onSend()}
        />
        <button
          className={`send-btn ${loading ? 'loading' : ''}`}
          onClick={onSend}
          disabled={loading || !request.url.trim()}
        >
          {loading ? <span className="spinner" /> : 'Send'}
        </button>
      </div>

      <div className="tabs">
        {(['params', 'headers', 'body'] as Tab[]).map(t => (
          <button
            key={t}
            className={`tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t === 'params' && request.params.filter(p => p.enabled && p.key).length > 0 && (
              <span className="badge">{request.params.filter(p => p.enabled && p.key).length}</span>
            )}
            {t === 'headers' && request.headers.filter(h => h.enabled && h.key).length > 0 && (
              <span className="badge">{request.headers.filter(h => h.enabled && h.key).length}</span>
            )}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {tab === 'params' && (
          <KeyValueEditor
            items={request.params}
            onChange={params => set({ params })}
            keyPlaceholder="param"
            valuePlaceholder="value"
          />
        )}
        {tab === 'headers' && (
          <KeyValueEditor
            items={request.headers}
            onChange={headers => set({ headers })}
            keyPlaceholder="Header-Name"
            valuePlaceholder="value"
          />
        )}
        {tab === 'body' && (
          <BodyEditor
            bodyType={request.bodyType}
            body={request.body}
            onChange={(bodyType, body) => set({ bodyType, body })}
          />
        )}
      </div>
    </div>
  );
}

function BodyEditor({ bodyType, body, onChange }: {
  bodyType: RequestConfig['bodyType'];
  body: string;
  onChange: (type: RequestConfig['bodyType'], body: string) => void;
}) {
  return (
    <div className="body-editor">
      <div className="body-type-row">
        {(['none', 'json', 'raw', 'form'] as const).map(t => (
          <label key={t} className="radio-label">
            <input
              type="radio"
              name="bodyType"
              value={t}
              checked={bodyType === t}
              onChange={() => onChange(t, body)}
            />
            {t === 'none' ? 'None' : t === 'json' ? 'JSON' : t === 'raw' ? 'Raw' : 'Form'}
          </label>
        ))}
      </div>
      {bodyType !== 'none' && (
        <textarea
          className="body-textarea"
          value={body}
          onChange={e => onChange(bodyType, e.target.value)}
          placeholder={bodyType === 'json' ? '{\n  "key": "value"\n}' : 'Request body...'}
          spellCheck={false}
        />
      )}
      {bodyType === 'none' && (
        <div className="body-empty">No body for this request.</div>
      )}
    </div>
  );
}
