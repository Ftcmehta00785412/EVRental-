import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

dotenv.config();

/**
 * Local dev adapter that forwards `/api/*` requests directly to `worker.ts`
 * so local AI Studio preview (port 3000) exercises the exact Cloudflare Worker
 * ES module without Express or any Node server dependency in production.
 */
function cloudflareWorkerDevPlugin(): Plugin {
  return {
    name: 'dhawak-worker-dev-adapter',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          next();
          return;
        }
        try {
          const workerMod = (await server.ssrLoadModule('/worker.ts')) as {
            default: { fetch: (request: Request, env: Record<string, string | undefined>) => Promise<Response> };
          };
          const proto = (req.headers['x-forwarded-proto'] as string) || 'http';
          const host = req.headers.host || 'localhost:3000';
          const origin = `${proto}://${host}`;
          const targetUrl = new URL(req.url, origin).toString();
          const method = (req.method || 'GET').toUpperCase();

          let bodyBytes: Uint8Array | undefined;
          if (method !== 'GET' && method !== 'HEAD') {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
            }
            bodyBytes = Buffer.concat(chunks);
          }

          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === 'string') headers.set(k, v);
            else if (Array.isArray(v)) headers.set(k, v.join(', '));
          }

          const webReq = new Request(targetUrl, {
            method,
            headers,
            body: bodyBytes && bodyBytes.byteLength > 0 ? new Uint8Array(bodyBytes) : undefined,
          });

          const workerRes = await workerMod.default.fetch(webReq, process.env);
          res.statusCode = workerRes.status;
          workerRes.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          const buf = Buffer.from(await workerRes.arrayBuffer());
          res.end(buf);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Local Worker adapter failed.',
            })
          );
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      cloudflareWorkerDevPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
