import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const WORKSPACE = process.cwd();
const DIST_DIR = path.join(WORKSPACE, 'dist');
const PORT = Number(process.env.PLAYWRIGHT_PORT || 4179);

const vercelCfg = JSON.parse(
  fs.readFileSync(path.join(WORKSPACE, 'vercel.json'), 'utf8')
);

const headerRules = (vercelCfg.headers || []).map((rule) => ({
  regex: new RegExp(`^${rule.source}$`),
  headers: rule.headers || [],
}));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json; charset=utf-8',
};

function resolveHeadersForPath(urlPath) {
  const out = {};
  for (const rule of headerRules) {
    if (rule.regex.test(urlPath)) {
      for (const h of rule.headers) {
        out[h.key] = h.value;
      }
    }
  }
  return out;
}

const server = http.createServer((req, res) => {
  const rawUrl = req.url || '/';
  const cleanPath = rawUrl.split('?')[0].split('#')[0] || '/';
  const safeRelative = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, '');
  let targetPath = path.join(DIST_DIR, safeRelative === path.sep || safeRelative === '/' ? 'index.html' : safeRelative);

  if (!fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
    const htmlCandidate = `${targetPath}.html`;
    if (fs.existsSync(htmlCandidate) && !fs.statSync(htmlCandidate).isDirectory()) {
      targetPath = htmlCandidate;
    } else {
      const notFoundPath = path.join(DIST_DIR, '404.html');
      const headers = resolveHeadersForPath(cleanPath);
      if (fs.existsSync(notFoundPath)) {
        res.writeHead(404, { ...headers, 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(notFoundPath).pipe(res);
      } else {
        res.writeHead(404, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
      }
      return;
    }
  }

  const ext = path.extname(targetPath).toLowerCase();
  const headers = resolveHeadersForPath(cleanPath);
  const stat = fs.statSync(targetPath);
  const range = req.headers.range;

  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
    const start = Math.max(0, parseInt(startStr, 10) || 0);
    const end = endStr ? Math.min(stat.size - 1, parseInt(endStr, 10)) : stat.size - 1;
    res.writeHead(206, {
      ...headers,
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(end - start + 1),
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    fs.createReadStream(targetPath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    ...headers,
    'Accept-Ranges': 'bytes',
    'Content-Length': String(stat.size),
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(targetPath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[preview-with-headers] Serving dist/ with vercel.json headers at http://127.0.0.1:${PORT}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
