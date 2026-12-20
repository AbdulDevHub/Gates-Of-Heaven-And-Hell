// serve.mjs — open the extension's pages with fake demo data, outside Chrome's
// extension system. Every pages/*.html gets dev/chrome-stub.js injected first,
// so nothing reads the real extension's storage.
//   node dev/serve.mjs            → http://localhost:5178/pages/options.html
//   node dev/serve.mjs 8080       → custom port
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.argv[2]) || 5178;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  if (path.startsWith('..') || /bookOfLinks/i.test(path) || /(^|[/\\])\./.test(path)) { res.writeHead(403).end(); return; }
  const file = join(root, path || 'pages/options.html');
  try {
    let body = await readFile(file);
    if (extname(file) === '.html' && /^pages[/\\]/.test(path)) {
      body = String(body).replace('<head>', '<head>\n<script src="/dev/chrome-stub.js"></script>');
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`Demo pages: http://localhost:${port}/pages/options.html`));
