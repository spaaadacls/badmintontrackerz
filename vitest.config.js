import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    exclude: ['tests/firestore.rules.test.js', 'node_modules/**', 'dist/**', 'functions/**'],
    coverage: {
      reporter: ['text', 'html']
    }
  }
});
