import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

// Writes /version.json with the commit Netlify built, so the editor can tell when a save is live.
const versionFile = (): Plugin => ({
  name: 'version-file',
  apply: 'build',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'version.json',
      source: JSON.stringify({ commit: process.env.COMMIT_REF || 'local', builtAt: new Date().toISOString() }),
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), versionFile()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
