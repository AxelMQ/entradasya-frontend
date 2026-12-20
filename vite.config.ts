import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';

// @mock-only: public/mockServiceWorker.js solo sirve en `npm run dev:mock`;
// se quita del build de produccion para no publicarlo en dist/.
const stripMockWorker = (): Plugin => ({
  name: 'strip-mock-worker',
  apply: 'build',
  closeBundle() {
    rmSync(resolve(__dirname, 'dist/mockServiceWorker.js'), { force: true });
  },
});

export default defineConfig({
  plugins: [react(), stripMockWorker()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api/v1/auth': { target: 'http://localhost:8001', changeOrigin: true },
      '/api/v1/events': { target: 'http://localhost:8002', changeOrigin: true },
      '/api/v1/organizer': { target: 'http://localhost:8002', changeOrigin: true },
      '/api/v1/orders': { target: 'http://localhost:8003', changeOrigin: true },
      '/api/v1/tickets': { target: 'http://localhost:8005', changeOrigin: true },
      '/api/v1/checkin': { target: 'http://localhost:8007', changeOrigin: true },
    },
  },
});
