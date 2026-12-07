/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the build works from a GitHub Pages project path.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node' },
});
