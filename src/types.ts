export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface KeyValue {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface RequestConfig {
  method: HttpMethod;
  url: string;
  headers: KeyValue[];
  params: KeyValue[];
  bodyType: 'none' | 'json' | 'form' | 'raw';
  body: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  method: HttpMethod;
  url: string;
  status?: number;
  elapsed?: number;
  request: RequestConfig;
}

export interface Collection {
  id: string;
  name: string;
  requests: SavedRequest[];
}

export interface SavedRequest {
  id: string;
  name: string;
  request: RequestConfig;
}

export interface ResponseData {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  elapsed: number;
  size: number;
}
