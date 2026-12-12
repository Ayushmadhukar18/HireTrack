import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    env: { NODE_ENV: 'test', JWT_SECRET: 'test-secret' },
    testTimeout: 20_000,
    hookTimeout: 120_000,
  },
});
