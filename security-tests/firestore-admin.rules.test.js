import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from 'firebase/firestore';

const projectId = 'demo-konex-admin-rules';
let testEnv;

beforeAll(async () => {
  const rules = readFileSync(resolve(process.cwd(), '../firestore.rules'), 'utf8');
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: { rules },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'admins', 'admin-uid'), { role: 'admin' });
    await setDoc(doc(db, 'admins', 'other-admin-uid'), { role: 'admin' });
    await setDoc(doc(db, 'users', 'sample-user'), {
      id: 'sample-user',
      email: 'sample@example.test',
      referralCode: 'SAMPLE',
      role: 'user',
      createdAt: '2026-01-01T00:00:00.000Z',
    });
  });
});

afterAll(async () => {
  await testEnv?.cleanup();
});

describe('Firestore admin marker access', () => {
  it('allows an authenticated user to get their own admin marker', async () => {
    const db = testEnv.authenticatedContext('admin-uid').firestore();

    await assertSucceeds(getDoc(doc(db, 'admins', 'admin-uid')));
  });

  it('allows users to read their own profile', async () => {
    const db = testEnv.authenticatedContext('sample-user').firestore();

    await assertSucceeds(getDoc(doc(db, 'users', 'sample-user')));
  });

  it('denies users from reading another user profile', async () => {
    const db = testEnv.authenticatedContext('regular-user').firestore();

    await assertFails(getDoc(doc(db, 'users', 'sample-user')));
  });

  it('allows admins to read user profiles', async () => {
    const db = testEnv.authenticatedContext('admin-uid').firestore();

    await assertSucceeds(getDoc(doc(db, 'users', 'sample-user')));
  });

  it('denies reading another user admin marker', async () => {
    const db = testEnv.authenticatedContext('regular-user').firestore();

    await assertFails(getDoc(doc(db, 'admins', 'other-admin-uid')));
  });

  it('denies listing the admins collection', async () => {
    const db = testEnv.authenticatedContext('regular-user').firestore();

    await assertFails(getDocs(collection(db, 'admins')));
  });

  it('preserves admin authorization through the isAdmin marker check', async () => {
    const db = testEnv.authenticatedContext('admin-uid').firestore();

    const users = await assertSucceeds(getDocs(collection(db, 'users')));

    expect(users.size).toBe(1);
  });
});
