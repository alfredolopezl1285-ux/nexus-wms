import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build:html` (mode "singlefile") produces one self-contained HTML file
// that opens straight from disk: all JS and CSS inlined, hash-based routing.
export default defineConfig(({ mode }) => {
  const singleFile = mode === 'singlefile';
  return {
    plugins: singleFile ? [react(), viteSingleFile()] : [react()],
    build: singleFile ? { outDir: 'dist-html' } : undefined,
  };
});
