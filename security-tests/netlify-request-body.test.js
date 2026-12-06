import { describe, expect, it } from 'vitest';
import { readLimitedBody } from '../netlify/functions/_shared/read-limited-body.ts';

describe('readLimitedBody', () => {
  it('accepts a body within the configured byte limit', async () => {
    const request = new Request('https://example.test/function', {
      method: 'POST',
      body: JSON.stringify({ message: 'hello' }),
    });

    await expect(readLimitedBody(request, 100)).resolves.toEqual({
      ok: true,
      body: JSON.stringify({ message: 'hello' }),
    });
  });

  it('rejects a body larger than the configured byte limit', async () => {
    const request = new Request('https://example.test/function', {
      method: 'POST',
      body: 'x'.repeat(128),
    });

    await expect(readLimitedBody(request, 32)).resolves.toEqual({
      ok: false,
      reason: 'too_large',
    });
  });

  it('counts UTF-8 bytes rather than JavaScript characters', async () => {
    const request = new Request('https://example.test/function', {
      method: 'POST',
      body: 'é'.repeat(10),
    });

    await expect(readLimitedBody(request, 10)).resolves.toEqual({
      ok: false,
      reason: 'too_large',
    });
  });

  it('handles an empty request body', async () => {
    const request = new Request('https://example.test/function', { method: 'POST' });

    await expect(readLimitedBody(request, 10)).resolves.toEqual({
      ok: true,
      body: '',
    });
  });
});
