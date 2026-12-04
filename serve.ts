import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./game/', import.meta.url));
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8' };
createServer((request,response) => {
  try {
    const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    if (!file.startsWith(resolve(root) + sep)) {response.writeHead(403).end('Forbidden');return;}
    if (!statSync(file).isFile()) throw new Error('Missing file');
    response.writeHead(200, {'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control':'no-store'});
    response.end(readFileSync(file));
  } catch { response.writeHead(404).end('Not found'); }
}).listen(8080, '127.0.0.1', () => console.log('Stellar Drift: http://localhost:8080'));
