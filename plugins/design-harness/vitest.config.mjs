import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.mjs', 'lib/**/*.test.mjs', 'tools/**/*.test.mjs'],
    exclude: ['**/node_modules/**', 'tests/fixtures/**'],
    testTimeout: 30000,
    // No test keeps the machine it runs on awake, but those of tools/run/awake.test.mjs.
    env: { DESIGN_HARNESS_KEEP_AWAKE: '0' },
  },
});
