import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);
const host = '0.0.0.0';

// Cloudflare Worker API adapter in Node.js
let workerMod = null;
try {
  workerMod = await import('./dist/worker.js');
} catch (err) {
  console.warn('[Server] dist/worker.js not loaded:', err instanceof Error ? err.message : String(err));
}

// Handle all /api/* requests via Worker fetch
app.all('/api/*', express.raw({ type: '*/*', limit: '10mb' }), async (req, res) => {
  if (!workerMod?.default?.fetch) {
    res.status(503).json({ error: 'Worker API not initialized.' });
    return;
  }
  try {
    const proto = req.headers['x-forwarded-proto'] || 'http';
    const hostHeader = req.headers.host || `localhost:${port}`;
    const url = new URL(req.originalUrl || req.url, `${proto}://${hostHeader}`);

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (typeof v === 'string') headers.set(k, v);
      else if (Array.isArray(v)) headers.set(k, v.join(', '));
    }

    const body = ['GET', 'HEAD'].includes(req.method.toUpperCase())
      ? undefined
      : req.body && Buffer.isBuffer(req.body) && req.body.length > 0
        ? new Uint8Array(req.body)
        : undefined;

    const webReq = new Request(url.toString(), {
      method: req.method,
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
app.get('*', (req, res) => {
  const indexPath = path.join(distDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('App build not found. Run npm run build first.');
  }
});

app.listen(port, host, () => {
  console.log(`Dhawak production server listening on http://${host}:${port}`);
});
