import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['firestore-admin.rules.test.js'],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
