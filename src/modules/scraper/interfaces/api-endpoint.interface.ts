export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD';
  url: string;
  headers?: Record<string, string>;
  bodySchema?: Record<string, unknown>;
  queryParams?: Record<string, string>;
  description?: string;
}

export interface ExtractionResult {
  sourceUrl: string;
  endpoints: ApiEndpoint[];
  extractedAt: string;
  javascriptFilesAnalyzed: number;
  metadata?: {
    baseUrl?: string;
    apiVersion?: string;
  };
}
