import { afterEach, describe, expect, it, vi } from 'vitest';
import { isAuthorizedFirebaseAdmin } from '../netlify/functions/_shared/firebase-auth.ts';

const originalEnv = {
  apiKey: process.env.FIREBASE_WEB_API_KEY,
  projectId: process.env.FIREBASE_PROJECT_ID,
  databaseId: process.env.FIRESTORE_DATABASE_ID,
};

function setFirebaseEnv() {
  process.env.FIREBASE_WEB_API_KEY = 'test-web-api-key';
  process.env.FIREBASE_PROJECT_ID = 'test-project';
  process.env.FIRESTORE_DATABASE_ID = '(default)';
}

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalEnv.apiKey === undefined) delete process.env.FIREBASE_WEB_API_KEY;
  else process.env.FIREBASE_WEB_API_KEY = originalEnv.apiKey;
  if (originalEnv.projectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
  else process.env.FIREBASE_PROJECT_ID = originalEnv.projectId;
  if (originalEnv.databaseId === undefined) delete process.env.FIRESTORE_DATABASE_ID;
  else process.env.FIRESTORE_DATABASE_ID = originalEnv.databaseId;
});

describe('isAuthorizedFirebaseAdmin', () => {
  it('rejects an oversized token without making network requests', async () => {
    setFirebaseEnv();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(isAuthorizedFirebaseAdmin('x'.repeat(8193))).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects invalid Firebase ID tokens', async () => {
    setFirebaseEnv();
    const fetchMock = vi.fn().mockResolvedValue({ ok: false });
    vi.stubGlobal('fetch', fetchMock);

    await expect(isAuthorizedFirebaseAdmin('invalid-token')).resolves.toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('accepts a valid Firebase identity with an accessible admin marker', async () => {
    setFirebaseEnv();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ users: [{ localId: 'admin_123' }] }),
      })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    await expect(isAuthorizedFirebaseAdmin('valid-id-token')).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toContain('/documents/admins/admin_123');
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe('Bearer valid-id-token');
  });

  it('rejects a valid Firebase identity without an admin marker', async () => {
    setFirebaseEnv();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ users: [{ localId: 'regular_user' }] }),
      })
      .mockResolvedValueOnce({ ok: false, status: 404 });
    vi.stubGlobal('fetch', fetchMock);

    await expect(isAuthorizedFirebaseAdmin('valid-user-token')).resolves.toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('fails closed when server configuration is incomplete', async () => {
    delete process.env.FIREBASE_PROJECT_ID;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(isAuthorizedFirebaseAdmin('valid-id-token')).rejects.toThrow(
      'Firebase server authentication is not configured',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
