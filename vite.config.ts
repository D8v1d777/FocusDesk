import { defineConfig } from 'vite';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  // plugins: [react()], // removed
  root: 'src',
  base: './',
  build: {
    outDir: '../../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    hmr: {
      overlay: false,
    },
  },
  esbuild: {
    jsx: 'automatic' // or 'classic' for React 17
  },
  define: {
    'process.env.NODE_DEBUG': false,
  },
});