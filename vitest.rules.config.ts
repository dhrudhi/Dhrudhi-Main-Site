import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@firebase/app-compat': path.resolve(__dirname, 'node_modules/@firebase/app-compat'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/rules/**/*.test.ts'],
    testTimeout: 15000,
    hookTimeout: 15000,
    server: {
      deps: {
        inline: [/@?firebase/],
      },
    },
  },
});
