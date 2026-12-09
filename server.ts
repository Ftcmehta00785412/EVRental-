import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// In AI Studio / Cloud Run, Nginx binds to external PORT 8080 and reverse-proxies to 3000.
// If process.env.PORT is 8080, binding to 8080 causes EADDRINUSE; the app server must listen on 3000.
const targetPort = parseInt(
  process.env.DEFAULT_APP_PORT || (process.env.PORT === '8080' ? '3000' : (process.env.PORT || '3000')),
  10
);
const host = '0.0.0.0';

// Cloudflare Worker API adapter in Node.js
let workerMod: { default?: { fetch?: (req: globalThis.Request, env: Record<string, string | undefined>) => Promise<globalThis.Response> } } | null = null;
try {
  // @ts-ignore - dist/worker.js is generated at build time
  workerMod = (await import('./dist/worker.js')) as any;
} catch (err) {
  console.warn('[Server] dist/worker.js not loaded:', err instanceof Error ? err.message : String(err));
}

// Immediate health check for container health probes (Cloud Run / Nginx / k8s)
app.all(['/health', '/api/health', '/_health', '/healthz'], (_req: Request, res: Response) => {
  res.status(200).json({ ok: true, service: 'lilypad-server', runtime: 'node', port: targetPort });
});

// Handle all other /api/* requests via Worker fetch
app.all('/api/*', express.raw({ type: '*/*', limit: '10mb' }), async (req: Request, res: Response) => {
  if (!workerMod?.default?.fetch) {
    res.status(503).json({ error: 'Worker API not initialized.' });
    return;
  }
  try {
    const proto = (req.headers['x-forwarded-proto'] as string) || 'http';
    const hostHeader = req.headers.host || `localhost:${targetPort}`;
    const url = new URL(req.originalUrl || req.url, `${proto}://${hostHeader}`);

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (typeof v === 'string') headers.set(k, v);
      else if (Array.isArray(v)) headers.set(k, v.join(', '));
    }

    const method = req.method.toUpperCase();
    const body = ['GET', 'HEAD'].includes(method)
      ? undefined
      : req.body && Buffer.isBuffer(req.body) && req.body.length > 0
        ? new Uint8Array(req.body)
        : undefined;

    const webReq = new Request(url.toString(), {
      method,
      headers,
      body,
    });

    const workerRes = await workerMod.default.fetch(webReq, process.env);
    res.status(workerRes.status);
    workerRes.headers.forEach((val, key) => {
      res.setHeader(key, val);
    });
    const ab = await workerRes.arrayBuffer();
    res.end(Buffer.from(ab));
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'API failed' });
  }
});

// Static assets from dist
const distDir = path.resolve(__dirname, 'dist');
app.use(express.static(distDir, { maxAge: '1h', index: false }));

// SPA fallback for all HTML routes
app.get('*', (_req: Request, res: Response) => {
  const indexPath = path.join(distDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(200).send('<!doctype html><html><body>Dhawak is warming up</body></html>');
  }
});

function startServer(portToListen: number) {
  const server = app.listen(portToListen, host, () => {
    console.log(`Dhawak production server listening on http://${host}:${portToListen}`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && portToListen !== 3000) {
      console.warn(`[Server] Port ${portToListen} in use (e.g. Nginx). Falling back to port 3000...`);
      startServer(3000);
    } else {
      console.error('[Server] Listen error:', err);
    }
  });
}

startServer(targetPort);
