/**
 * Core HTTP layer for Boston Circular Economy API.
 * @module api/client
 */

export const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

/** The header the request id travels in, both ways (S8.3). */
export const REQUEST_ID_HEADER = 'X-Request-Id';

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

/**
 * What a failed API call throws (S8.3). The message is the server's
 * plain-words message, so screens can show it as-is; `status`, `code`
 * and `requestId` ride along for screens that need them — the explore
 * error state shows the request id so a user can quote it in feedback.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string | null;

  constructor(status: number, code: string, message: string, requestId: string | null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

/** Pull the request id out of an unknown thrown value, or null. */
export function requestIdOf(err: unknown): string | null {
  return err instanceof ApiError ? err.requestId : null;
}

/** The one error body the server sends (S8.3). */
interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    requestId?: string;
    details?: Array<{ path: string; message: string }>;
  };
}

export async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('bce_token');
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const requestId = res.headers.get(REQUEST_ID_HEADER);
    const text = await res.text().catch(() => '');
    let body: ApiErrorBody | null = null;
    try {
      body = text ? (JSON.parse(text) as ApiErrorBody) : null;
    } catch {
      body = null;
    }
    // The one error schema: message and id straight from the body.
    // Anything else (an old shape, a plain-text error page) falls back
    // to the status line, so a failed call still throws a readable error.
    if (body?.error && typeof body.error.message === 'string') {
      throw new ApiError(
        res.status,
        typeof body.error.code === 'string' ? body.error.code : 'UNKNOWN',
        body.error.message,
        typeof body.error.requestId === 'string' ? body.error.requestId : requestId,
      );
    }
    throw new ApiError(
      res.status,
      'UNKNOWN',
      `API ${res.status}: ${res.statusText} — ${text}`,
      requestId,
    );
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json();
}

/**
 * Checks the health of the API server by pinging the root endpoint.
 * @category Client
 * @returns A promise that resolves to true if the API is reachable, false otherwise.
 * @example
 * const isHealthy = await healthCheck();
 */
export async function healthCheck(): Promise<boolean> {
  try {
    await fetchJSON(`${API_BASE.replace('/api/v1', '')}/`);
    return true;
  } catch {
    return false;
  }
}
