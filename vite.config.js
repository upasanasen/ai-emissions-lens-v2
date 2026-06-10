import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE is set in CI for GitHub Pages (e.g. "/ai-emissions-lens/").
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
  test: {
    environment: 'node',
  },
});
