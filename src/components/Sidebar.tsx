import React, { useState } from 'react';
import { HistoryEntry, Collection, RequestConfig } from '../types';
import { statusColor, timeAgo } from '../utils';

const METHOD_SHORT_COLORS: Record<string, string> = {
  GET: '#4ade80', POST: '#60a5fa', PUT: '#f59e0b',
  PATCH: '#a78bfa', DELETE: '#f87171', HEAD: '#94a3b8', OPTIONS: '#94a3b8',
};

interface Props {
  tab: 'history' | 'collections';
  onTabChange: (t: 'history' | 'collections') => void;
  history: HistoryEntry[];
  onLoadHistory: (e: HistoryEntry) => void;
  onClearHistory: () => void;
  collections: Collection[];
  onLoadSaved: (r: RequestConfig) => void;
  onSaveToCollection: (colId: string, name: string) => void;
  onAddCollection: (name: string) => void;
  onDeleteCollection: (id: string) => void;
  onDeleteSavedRequest: (colId: string, reqId: string) => void;
  currentRequest: RequestConfig;
}

export default function Sidebar(props: Props) {
  const { tab, onTabChange, history, onLoadHistory, onClearHistory,
    collections, onLoadSaved, onSaveToCollection, onAddCollection,
    onDeleteCollection, onDeleteSavedRequest, currentRequest } = props;

  const [newColName, setNewColName] = useState('');
  const [showNewCol, setShowNewCol] = useState(false);
  const [expandedCol, setExpandedCol] = useState<string | null>(null);
  const [saveTarget, setSaveTarget] = useState<string | null>(null);
  const [saveName, setSaveName] = useState('');

  const handleAddCol = () => {
    if (!newColName.trim()) return;
    onAddCollection(newColName.trim());
    setNewColName('');
    setShowNewCol(false);
  };

  const handleSave = (colId: string) => {
    if (!saveName.trim()) return;
    onSaveToCollection(colId, saveName.trim());
    setSaveTarget(null);
    setSaveName('');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-tabs">
        <button className={`sidebar-tab ${tab === 'history' ? 'active' : ''}`} onClick={() => onTabChange('history')}>
          History
        </button>
        <button className={`sidebar-tab ${tab === 'collections' ? 'active' : ''}`} onClick={() => onTabChange('collections')}>
          Collections
        </button>
      </div>

      {tab === 'history' && (
        <div className="sidebar-panel">
          {history.length > 0 && (
            <button className="clear-btn" onClick={onClearHistory}>Clear all</button>
          )}
          {history.length === 0 ? (
            <div className="sidebar-empty">No requests yet</div>
          ) : (
            <div className="history-list">
              {history.map(entry => (
                <div key={entry.id} className="history-item" onClick={() => onLoadHistory(entry)}>
                  <div className="history-top">
                    <span className="method-tag" style={{ color: METHOD_SHORT_COLORS[entry.method] || '#94a3b8' }}>
                      {entry.method}
                    </span>
                    {entry.status && (
                      <span className="history-status" style={{ color: statusColor(entry.status) }}>
                        {entry.status}
                      </span>
                    )}
                    <span className="history-time">{timeAgo(entry.timestamp)}</span>
                  </div>
                  <div className="history-url">{entry.url}</div>
                  {entry.elapsed !== undefined && (
                    <div className="history-elapsed">{entry.elapsed}ms</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'collections' && (
        <div className="sidebar-panel">
          <div className="col-header">
            {showNewCol ? (
              <div className="new-col-row">
                <input
                  autoFocus
                  className="col-name-input"
                  placeholder="Collection name"
                  value={newColName}
                  onChange={e => setNewColName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleAddCol(); if (e.key === 'Escape') setShowNewCol(false); }}
                />
                <button className="col-add-confirm" onClick={handleAddCol}>+</button>
              </div>
            ) : (
              <button className="new-col-btn" onClick={() => setShowNewCol(true)}>+ New Collection</button>
            )}
          </div>

          {collections.length === 0 ? (
            <div className="sidebar-empty">No collections yet</div>
          ) : (
            <div className="collections-list">
              {collections.map(col => (
                <div key={col.id} className="collection">
                  <div className="col-title" onClick={() => setExpandedCol(expandedCol === col.id ? null : col.id)}>
                    <span className="col-chevron">{expandedCol === col.id ? '▾' : '▸'}</span>
                    <span className="col-name">{col.name}</span>
                    <span className="col-count">{col.requests.length}</span>
                    <button
                      className="col-save-btn"
                      onClick={e => { e.stopPropagation(); setSaveTarget(col.id); setSaveName(currentRequest.url || 'New Request'); }}
                      title="Save current request"
                    >↓</button>
                    <button
                      className="col-delete-btn"
                      onClick={e => { e.stopPropagation(); onDeleteCollection(col.id); }}
                      title="Delete collection"
                    >×</button>
                  </div>

                  {saveTarget === col.id && (
                    <div className="save-row">
                      <input
                        autoFocus
                        className="save-name-input"
                        placeholder="Request name"
                        value={saveName}
                        onChange={e => setSaveName(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleSave(col.id); if (e.key === 'Escape') setSaveTarget(null); }}
                      />
                      <button className="save-confirm" onClick={() => handleSave(col.id)}>Save</button>
                    </div>
                  )}

                  {expandedCol === col.id && (
                    <div className="col-requests">
                      {col.requests.length === 0 ? (
                        <div className="col-empty">Empty</div>
                      ) : (
                        col.requests.map(r => (
                          <div key={r.id} className="saved-request" onClick={() => onLoadSaved(r.request)}>
                            <span className="method-tag" style={{ color: METHOD_SHORT_COLORS[r.request.method] || '#94a3b8', fontSize: 10 }}>
                              {r.request.method}
                            </span>
                            <span className="saved-name">{r.name}</span>
                            <button
                              className="col-delete-btn"
                              onClick={e => { e.stopPropagation(); onDeleteSavedRequest(col.id, r.id); }}
                            >×</button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
