const http = require('http');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const ROOT = path.join(DIR, '..');
const PORT = 18267;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const IMG_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp']);

function resolve(base, f) {
  const resolved = path.join(base, f);
  if (!resolved.startsWith(base)) return null;
  return resolved;
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // API: read config
  if (req.method === 'GET' && req.url === '/api/config') {
    try {
      const data = fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8');
      res.writeHead(200, { 'Content-Type': MIME['.json'] });
      res.end(data);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': MIME['.json'] });
      res.end('{"error":"read failed"}');
    }
    return;
  }

  // API: write config
  if (req.method === 'POST' && req.url === '/api/config') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try {
        JSON.parse(body);
        fs.writeFileSync(path.join(ROOT, 'config.json'), body, 'utf8');
        res.writeHead(200, { 'Content-Type': MIME['.json'] });
        res.end('{"ok":true}');
      } catch (e) {
        res.writeHead(400, { 'Content-Type': MIME['.json'] });
        res.end('{"ok":false,"error":"Invalid JSON"}');
      }
    });
    return;
  }

  // API: list images
  if (req.method === 'GET' && req.url === '/api/images') {
    try {
      const imgDir = path.join(ROOT, 'images');
      if (!fs.existsSync(imgDir)) { res.writeHead(200, { 'Content-Type': MIME['.json'] }); res.end('[]'); return; }
      const files = fs.readdirSync(imgDir).filter(f => IMG_EXTS.has(path.extname(f).toLowerCase()));
      res.writeHead(200, { 'Content-Type': MIME['.json'] });
      res.end(JSON.stringify(files));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': MIME['.json'] });
      res.end('[]');
    }
    return;
  }

  // Static files: /images/* → wallpaper/images/
  let url = req.url.split('?')[0];
  if (url.startsWith('/images/')) {
    const filePath = resolve(path.join(ROOT, 'images'), url.slice('/images/'.length));
    if (!filePath) { res.writeHead(403); res.end('Forbidden'); return; }
    const ext = path.extname(filePath);
    if (!MIME[ext]) { res.writeHead(415); res.end('Unsupported type'); return; }
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); }
      else { res.writeHead(200, { 'Content-Type': MIME[ext] }); res.end(data); }
    });
    return;
  }

  // Static files: /fonts/* → wallpaper/fonts/
  if (url.startsWith('/fonts/')) {
    const filePath = resolve(path.join(ROOT, 'fonts'), url.slice('/fonts/'.length));
    if (!filePath) { res.writeHead(403); res.end('Forbidden'); return; }
    const ext = path.extname(filePath);
    if (!MIME[ext]) { res.writeHead(415); res.end('Unsupported type'); return; }
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); }
      else { res.writeHead(200, { 'Content-Type': MIME[ext] }); res.end(data); }
    });
    return;
  }

  // Static files: settings/ directory
  let filePath = url === '/' ? '/settings.html' : url;
  const resolved = resolve(DIR, filePath);
  if (!resolved) { res.writeHead(403); res.end('Forbidden'); return; }

  const ext = path.extname(resolved);
  if (!MIME[ext]) { res.writeHead(415); res.end('Unsupported type'); return; }

  fs.readFile(resolved, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); }
    else { res.writeHead(200, { 'Content-Type': MIME[ext] }); res.end(data); }
  });
});

server.listen(PORT, () => {
  console.log(`\n  \u2699  壁纸设置面板已启动\n\n  \u2192  http://localhost:${PORT}\n\n  修改会自动同步到壁纸（3秒内生效）\n  按 Ctrl+C 关闭\n`);
  const cmd = process.platform === 'win32' ? 'start' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  require('child_process').exec(`${cmd} http://localhost:${PORT}`);
});
