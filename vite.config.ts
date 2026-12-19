import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { attachGlobalWorldHub } from './globalHub.mjs';
import { handleApi } from './api.mjs';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'speaksharp-global-ws-hub',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url || '';
          if (url === '/api' || url.startsWith('/api/')) {
            handleApi(req, res);
            return;
          }
          next();
        });
        if (server.httpServer) {
          attachGlobalWorldHub(server.httpServer);
        }
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url || '';
          if (url === '/api' || url.startsWith('/api/')) {
            handleApi(req, res);
            return;
          }
          next();
        });
      },
    },
  ],
  assetsInclude: ['**/*.glb', '**/*.gltf'],
  server: {
    port: 5173,
    host: true,
    watch: {
      ignored: ['**/public/models/**'],
    },
  },
  preview: {
    port: process.env.PORT ? parseInt(process.env.PORT) : 5173,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
