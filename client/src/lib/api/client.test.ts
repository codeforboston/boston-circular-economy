import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchJSON, requestIdOf } from './client';

// S8.3: a failed call throws an ApiError whose message is the server's
// plain-words message and whose requestId is the id to quote in
// feedback. The fetch layer is stubbed here; the live shape is checked
// against the real server in the endpoint proof and the Playwright gates.
function stubFailedFetch(status: number, body: unknown, requestId: string | null) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: false,
      status,
      statusText: status === 404 ? 'Not Found' : 'Bad Request',
      headers: { get: () => requestId },
      text: () => Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body)),
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchJSON errors (S8.3)', () => {
  it('throws the server message with the request id from the body', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    stubFailedFetch(
      404,
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Location not found',
          requestId: 'req-123',
        },
      },
      'req-123',
    );
    const caught = await fetchJSON('/api/v1/locations/999999').catch((err: unknown) => err);
    expect(caught).toBeInstanceOf(ApiError);
    const apiErr = caught as ApiError;
    expect(apiErr.message).toBe('Location not found');
    expect(apiErr.status).toBe(404);
    expect(apiErr.code).toBe('NOT_FOUND');
    expect(apiErr.requestId).toBe('req-123');
    expect(requestIdOf(apiErr)).toBe('req-123');
  });

  it('keeps the 400 details readable and the id from the header', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    stubFailedFetch(
      400,
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid query parameters',
          requestId: 'req-456',
          details: [{ path: 'zipcode', message: 'ZIP code must be exactly five digits' }],
        },
      },
      'req-456',
    );
    const caught = await fetchJSON('/api/v1/locations?zipcode=abc').catch((err: unknown) => err);
    expect((caught as ApiError).message).toBe('Invalid query parameters');
    expect((caught as ApiError).requestId).toBe('req-456');
  });

  it('falls back to the status line for a non-JSON error page', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    stubFailedFetch(404, 'Not Found', null);
    const caught = await fetchJSON('/api/v1/locations/999999').catch((err: unknown) => err);
    expect(caught).toBeInstanceOf(ApiError);
    expect((caught as ApiError).message).toContain('API 404');
    expect((caught as ApiError).requestId).toBeNull();
    expect(requestIdOf(new Error('plain'))).toBeNull();
  });
});
