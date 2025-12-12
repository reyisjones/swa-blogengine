import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/**',
        'dist/**',
        '.astro/**',
        'tests/**',
        '**/*.config.*',
        '**/types.ts',
      ],
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@blog-engine': resolve(__dirname, './src/blog-engine'),
      '@plugins': resolve(__dirname, './src/plugins'),
      '@themes': resolve(__dirname, './src/themes'),
      '@ai': resolve(__dirname, './ai'),
      '@api': resolve(__dirname, './api'),
    },
  },
});
