const http = require('http');
const fs = require('fs');
const path = require('path');

const HOST = '127.0.0.1';
const START_PORT = Number(process.env.PORT) || 5500;
const ROOT = __dirname;

const PAGE_ALIASES = {
  '/contactus': '/pages/contact.html',
  '/contactus.html': '/pages/contact.html',
  '/staff-login': '/pages/login.html',
  '/staff-login.html': '/pages/login.html',
  '/register-donor': '/pages/register.html',
  '/register-donor.html': '/pages/register.html',
  '/find-blood': '/pages/find_blood.html',
  '/find-blood.html': '/pages/find_blood.html'
};

const PUBLIC_PAGE_FILES = new Set([
  '/index.html',
  '/register.html',
  '/login.html',
  '/find_blood.html',
  '/about.html',
  '/contact.html'
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function safeResolve(urlPath) {
  const normalized = decodeURIComponent(urlPath.split('?')[0]).replace(/\\/g, '/');
  let relative = normalized;

  if (relative === '/') {
    relative = '/pages/index.html';
  } else if (PAGE_ALIASES[relative]) {
    relative = PAGE_ALIASES[relative];
  } else if (PUBLIC_PAGE_FILES.has(relative)) {
    relative = `/pages${relative}`;
  } else if (!path.extname(relative) && PAGE_ALIASES[`${relative}.html`]) {
    relative = PAGE_ALIASES[`${relative}.html`];
  }

  const abs = path.resolve(ROOT, '.' + relative);
  if (!abs.startsWith(path.resolve(ROOT))) {
    return null;
  }
  return abs;
}

function serveFile(filePath, res) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const resolvedPath = safeResolve(req.url || '/');
  if (!resolvedPath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (!err && stats.isDirectory()) {
      return serveFile(path.join(resolvedPath, 'index.html'), res);
    }
    serveFile(resolvedPath, res);
  });
});

function startServer(port) {
  server.listen(port, HOST, () => {
    console.log(`LifeFlow frontend running at http://${HOST}:${port}`);
    console.log('Entry page: /pages/index.html');
  });
}

server.on('error', async (err) => {
  if (err && err.code === 'EADDRINUSE') {
    // If STRICT_PORT is set, attempt to free the desired port and retry the same port.
    if (process.env.STRICT_PORT === 'true') {
      console.log(`Port ${START_PORT} is busy. Attempting to free it (STRICT_PORT=true)...`);
      try {
        // Use kill-port if available (script installs it via devDependencies or use npx in start script)
        // eslint-disable-next-line global-require
        const killPort = require('kill-port');
        await killPort(START_PORT);
        console.log(`Freed port ${START_PORT}, retrying...`);
        startServer(START_PORT);
      } catch (e) {
        console.error('Failed to free port:', e && e.message ? e.message : e);
        process.exit(1);
      }
      return;
    }

    // Default behaviour: try next port (+1) once.
    const retryPort = Number(err.port || START_PORT) + 1;
    console.log(`Port ${err.port || START_PORT} is busy, retrying on ${retryPort}...`);
    setTimeout(() => startServer(retryPort), 100);
    return;
  }
  console.error('Frontend dev server failed:', err && err.message ? err.message : err);
  process.exit(1);
});

startServer(START_PORT);
