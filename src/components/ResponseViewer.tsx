import React, { useState } from 'react';
import { ResponseData } from '../types';
import { formatBytes, formatJson, statusColor } from '../utils';

interface Props {
  response: ResponseData | null;
  error: string | null;
  loading: boolean;
}

type Tab = 'body' | 'headers';

export default function ResponseViewer({ response, error, loading }: Props) {
  const [tab, setTab] = useState<Tab>('body');
  const [bodyView, setBodyView] = useState<'pretty' | 'raw'>('pretty');
  const [copied, setCopied] = useState(false);

  const isJson = response && (
    response.headers['content-type']?.includes('json') ||
    (() => { try { JSON.parse(response.body); return true; } catch { return false; } })()
  );

  const displayBody = response
    ? (bodyView === 'pretty' && isJson ? formatJson(response.body) : response.body)
    : '';

  const copyBody = () => {
    navigator.clipboard.writeText(displayBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) {
    return (
      <div className="response-viewer empty">
        <div className="response-loading">
          <div className="pulse-ring" />
          <span>Sending request…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="response-viewer empty">
        <div className="response-error">
          <div className="error-icon">!</div>
          <div className="error-title">Request Failed</div>
          <div className="error-msg">{error}</div>
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="response-viewer empty">
        <div className="response-placeholder">
          <div className="placeholder-icon">⚡</div>
          <div>Send a request to see the response</div>
          <div className="placeholder-hint">⌘ + Enter to send</div>
        </div>
      </div>
    );
  }

  return (
    <div className="response-viewer">
      <div className="response-meta">
        <span className="status-badge" style={{ color: statusColor(response.status) }}>
          {response.status} {response.statusText}
        </span>
        <span className="meta-sep">·</span>
        <span className="meta-item">{response.elapsed}ms</span>
        <span className="meta-sep">·</span>
        <span className="meta-item">{formatBytes(response.size)}</span>
        <div style={{ flex: 1 }} />
        <button className="copy-btn" onClick={copyBody}>
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>

      <div className="tabs">
        {(['body', 'headers'] as Tab[]).map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
        {tab === 'body' && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
            <button
              className={`view-toggle ${bodyView === 'pretty' ? 'active' : ''}`}
              onClick={() => setBodyView('pretty')}
            >Pretty</button>
            <button
              className={`view-toggle ${bodyView === 'raw' ? 'active' : ''}`}
              onClick={() => setBodyView('raw')}
            >Raw</button>
          </div>
        )}
      </div>

      <div className="response-body-wrap">
        {tab === 'body' && (
          <pre className="response-body">{displayBody || <span className="empty-body">Empty response body</span>}</pre>
        )}
        {tab === 'headers' && (
          <div className="headers-list">
            {Object.entries(response.headers).map(([k, v]) => (
              <div key={k} className="header-row">
                <span className="header-key">{k}</span>
                <span className="header-val">{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
