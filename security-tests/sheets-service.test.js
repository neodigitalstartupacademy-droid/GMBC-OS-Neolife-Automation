import { afterEach, describe, expect, it, vi } from 'vitest';
import { appendLeadToSheet } from '../src/services/sheetsService.ts';

describe('appendLeadToSheet', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('maps all six lead fields into the six-column append range', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ updates: { updatedRows: 1 } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await appendLeadToSheet('test-access-token', {
      timestamp: '2026-12-06T00:00:00.000Z',
      intent: 'health',
      message: 'Interested in product information',
      distributorId: 'distributor-123',
      status: 'new',
      country: 'Benin',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain('/values/Page1!A:F:append?valueInputOption=USER_ENTERED');
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer test-access-token');

    const payload = JSON.parse(options.body);
    expect(payload.values).toEqual([[
      '2026-12-06T00:00:00.000Z',
      'health',
      'Interested in product information',
      'distributor-123',
      'new',
      'Benin',
    ]]);
    expect(payload.values[0]).toHaveLength(6);
  });
});
