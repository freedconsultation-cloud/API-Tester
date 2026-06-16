import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import RequestBuilder from './components/RequestBuilder';
import ResponseViewer from './components/ResponseViewer';
import { RequestConfig, ResponseData, HistoryEntry, Collection, HttpMethod } from './types';
import { loadHistory, saveHistory, loadCollections, saveCollections } from './store';
import { nanoid } from './utils';

declare global {
  interface Window {
    api: {
      request: (opts: {
        method: string;
        url: string;
        headers: Record<string, string>;
        body?: string;
      }) => Promise<{ ok: boolean; status?: number; statusText?: string; headers?: Record<string, string>; body?: string; elapsed?: number; error?: string }>;
    };
  }
}

const defaultRequest: RequestConfig = {
  method: 'GET',
  url: '',
  headers: [{ id: nanoid(), key: 'Content-Type', value: 'application/json', enabled: true }],
  params: [],
  bodyType: 'none',
  body: '',
};

export default function App() {
  const [request, setRequest] = useState<RequestConfig>(defaultRequest);
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [collections, setCollections] = useState<Collection[]>(loadCollections);
  const [sidebarTab, setSidebarTab] = useState<'history' | 'collections'>('history');

  const buildUrl = (config: RequestConfig): string => {
    const activeParams = config.params.filter(p => p.enabled && p.key);
    if (activeParams.length === 0) return config.url;
    try {
      const url = new URL(config.url);
      activeParams.forEach(p => url.searchParams.set(p.key, p.value));
      return url.toString();
    } catch {
      const qs = activeParams.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&');
      return `${config.url}?${qs}`;
    }
  };

  const sendRequest = useCallback(async () => {
    if (!request.url.trim()) return;
    setLoading(true);
    setError(null);
    setResponse(null);

    const headersMap: Record<string, string> = {};
    request.headers.filter(h => h.enabled && h.key).forEach(h => {
      headersMap[h.key] = h.value;
    });

    let body: string | undefined;
    if (request.bodyType !== 'none' && request.body.trim()) {
      body = request.body;
    }

    const finalUrl = buildUrl(request);

    try {
      const result = await window.api.request({
        method: request.method,
        url: finalUrl,
        headers: headersMap,
        body,
      });

      if (!result.ok) {
        setError(result.error || 'Request failed');
        setLoading(false);
        return;
      }

      const resp: ResponseData = {
        status: result.status!,
        statusText: result.statusText!,
        headers: result.headers!,
        body: result.body!,
        elapsed: result.elapsed!,
        size: new Blob([result.body!]).size,
      };
      setResponse(resp);

      const entry: HistoryEntry = {
        id: nanoid(),
        timestamp: Date.now(),
        method: request.method,
        url: finalUrl,
        status: resp.status,
        elapsed: resp.elapsed,
        request: { ...request },
      };
      const newHistory = [entry, ...history];
      setHistory(newHistory);
      saveHistory(newHistory);
    } catch (err: any) {
      setError(err.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [request, history]);

  const loadFromHistory = (entry: HistoryEntry) => {
    setRequest(entry.request);
    setResponse(null);
    setError(null);
  };

  const clearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const saveToCollection = (collectionId: string, name: string) => {
    const updated = collections.map(c => {
      if (c.id !== collectionId) return c;
      return { ...c, requests: [...c.requests, { id: nanoid(), name, request: { ...request } }] };
    });
    setCollections(updated);
    saveCollections(updated);
  };

  const addCollection = (name: string) => {
    const updated = [...collections, { id: nanoid(), name, requests: [] }];
    setCollections(updated);
    saveCollections(updated);
  };

  const deleteCollection = (id: string) => {
    const updated = collections.filter(c => c.id !== id);
    setCollections(updated);
    saveCollections(updated);
  };

  const deleteSavedRequest = (collectionId: string, requestId: string) => {
    const updated = collections.map(c => {
      if (c.id !== collectionId) return c;
      return { ...c, requests: c.requests.filter(r => r.id !== requestId) };
    });
    setCollections(updated);
    saveCollections(updated);
  };

  return (
    <div className="app">
      <div className="titlebar">
        <span className="titlebar-title">API Tester</span>
      </div>
      <div className="layout">
        <Sidebar
          tab={sidebarTab}
          onTabChange={setSidebarTab}
          history={history}
          onLoadHistory={loadFromHistory}
          onClearHistory={clearHistory}
          collections={collections}
          onLoadSaved={(req) => { setRequest(req); setResponse(null); setError(null); }}
          onSaveToCollection={saveToCollection}
          onAddCollection={addCollection}
          onDeleteCollection={deleteCollection}
          onDeleteSavedRequest={deleteSavedRequest}
          currentRequest={request}
        />
        <div className="main">
          <RequestBuilder
            request={request}
            onChange={setRequest}
            onSend={sendRequest}
            loading={loading}
          />
          <ResponseViewer response={response} error={error} loading={loading} />
        </div>
      </div>
    </div>
  );
}
