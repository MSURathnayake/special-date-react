import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Set VITE_BASE=/your-repo/ when hosting under a sub-path (e.g. GitHub Pages).
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
});
