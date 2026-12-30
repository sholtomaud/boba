// The development server, and with --dist a preview of a build.
//
//   node scripts/serve.ts [--port 5173] [--host] [--dist dist] [--base /path/]
//
// In development it serves src/ and public/ as they are on disk, with the
// types removed from .ts files as they are requested, and reloads the page
// when a file changes.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { setBase, strip } from './transform.ts';

const TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ts': 'text/javascript',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const RELOAD = `new EventSource('/@reload').onmessage = () => location.reload();`;

interface Options {
  /** Serve this built folder instead of the source. */
  dist?: string;
  base?: string;
}

/** The file for a URL path, or undefined if there is none to serve. */
function findFile(root: string, urlPath: string, dist?: string) {
  // Only these folders: never .env, package.json or node_modules.
  const folders = dist
    ? [[path.join(root, dist), '/']]
    : [
        [path.join(root, 'public'), '/'],
        [path.join(root, 'src'), '/src/'],
      ];
  for (const [folder, prefix] of folders) {
    if (!urlPath.startsWith(prefix)) continue;
    const file = path.join(folder, urlPath.slice(prefix.length));
    if (!file.startsWith(folder + path.sep)) continue;
    if (fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return file;
  }
}

export function createServer(root: string, { dist, base = '/' }: Options = {}) {
  const pages = new Set<http.ServerResponse>();
  if (!dist) {
    const reload = () => pages.forEach((page) => page.write('data: 1\n\n'));
    for (const name of ['src', 'public', 'index.html']) {
      fs.watch(path.join(root, name), { recursive: true }, reload).unref();
    }
  }

  return http.createServer((request, response) => {
    const send = (status: number, type: string, body: string | Buffer) => {
      response.writeHead(status, {
        'content-type': type,
        'cache-control': 'no-cache',
      });
      response.end(body);
    };

    let urlPath: string;
    try {
      const { pathname } = new URL(request.url ?? '/', 'http://localhost');
      urlPath = decodeURIComponent(pathname);
      if (urlPath.includes('\0')) throw new Error('Null byte in the path');
    } catch {
      return send(400, 'text/plain', 'Bad request');
    }

    if (!dist && urlPath === '/@reload.js') {
      return send(200, 'text/javascript', RELOAD);
    }
    if (!dist && urlPath === '/@reload') {
      response.writeHead(200, { 'content-type': 'text/event-stream' });
      response.flushHeaders();
      pages.add(response);
      return request.on('close', () => pages.delete(response));
    }
    if (!urlPath.startsWith(base)) return send(404, 'text/plain', 'Not found');

    const relative = '/' + urlPath.slice(base.length);
    try {
      const file = findFile(root, relative, dist);
      if (file) {
        const extension = path.extname(file);
        const type = TYPES[extension] ?? 'application/octet-stream';
        const body = fs.readFileSync(file);
        return extension === '.ts'
          ? send(200, type, strip(body.toString()))
          : send(200, type, body);
      }
      // A missing file is a 404; any other path is a route of the app.
      if (/^\/src\/|\.(css|js|json|svg|png|ts)$/.test(relative)) {
        return send(404, 'text/plain', 'Not found');
      }
      const index = path.join(root, dist ?? '', 'index.html');
      const html = fs.readFileSync(index, 'utf8');
      const page = dist
        ? html
        : setBase(html, base).replace(
            '</head>',
            '<script type="module" src="/@reload.js"></script></head>'
          );
      return send(200, 'text/html', page);
    } catch (error) {
      // Mostly TypeScript that Node can't strip, such as an enum.
      console.error(`${urlPath}: ${(error as Error).message}`);
      return send(500, 'text/plain', (error as Error).message);
    }
  });
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      port: { type: 'string', default: '5173' },
      host: { type: 'boolean', default: false },
      dist: { type: 'string' },
      base: { type: 'string', default: '/' },
    },
  });
  // Only this computer can connect, unless --host is given.
  const address = values.host ? undefined : 'localhost';
  createServer(process.cwd(), values).listen(
    Number(values.port),
    address,
    () => {
      console.log(`http://localhost:${values.port}${values.base}`);
    }
  );
}
