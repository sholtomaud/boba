// Copies the app to dist/ with the types removed: one module out for each
// module in, nothing bundled, minified or hashed. Two steps are there only to
// load faster: markup and styles go into the module that imports them, and
// index.html lists the first modules, so they download side by side.
//
//   node scripts/build.ts [--base /path/] [--outDir dist]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import {
  inlineText,
  renameImports,
  setBase,
  staticImports,
  strip,
} from './transform.ts';

const NOT_SERVED = /\.(test|d)\.ts$/;

/**
 * The folder to build into. A build empties it first, so only a folder in the
 * app whose name starts with "dist" is accepted.
 */
export function outputFolder(root: string, outDir: string): string {
  const out = path.resolve(root, outDir);
  if (!/^dist[\w.-]*$/.test(path.relative(root, out))) {
    throw new Error(`--outDir must be a folder named dist…, not "${outDir}"`);
  }
  return out;
}

/** The modules that `file` needs before it can run, itself not included. */
function dependencies(file: string, found = new Set<string>()): Set<string> {
  for (const name of staticImports(fs.readFileSync(file, 'utf8'))) {
    const dependency = path.join(path.dirname(file), name);
    if (found.has(dependency)) continue;
    found.add(dependency);
    dependencies(dependency, found);
  }
  return found;
}

export function build(root: string, outDir: string, base = '/') {
  const out = outputFolder(root, outDir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(path.join(root, 'public'), out, { recursive: true });
  const url = (file: string) =>
    path.relative(out, file).replaceAll(path.sep, '/');

  const src = path.join(root, 'src');
  const offline = ['./'];
  for (const entry of fs.readdirSync(src, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile() || NOT_SERVED.test(entry.name)) continue;
    const from = path.join(entry.parentPath, entry.name);
    const to = path.join(out, 'src', path.relative(src, from));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (entry.name.endsWith('.ts')) {
      const code = inlineText(
        renameImports(strip(fs.readFileSync(from, 'utf8'))),
        (name) => fs.readFileSync(path.join(entry.parentPath, name), 'utf8')
      );
      const module = to.replace(/\.ts$/, '.js');
      fs.writeFileSync(module, code);
      offline.push(url(module));
    } else {
      fs.copyFileSync(from, to);
      // A component's own CSS is already in its module.
      if (path.dirname(from) === path.join(src, 'styles')) {
        offline.push(url(to));
      }
    }
  }

  const worker = path.join(out, 'sw.js');
  if (fs.existsSync(worker)) {
    const list = `const FILES = ${JSON.stringify(offline.sort())};`;
    const code = fs.readFileSync(worker, 'utf8');
    fs.writeFileSync(
      worker,
      code.replace('const FILES = [];', () => list)
    );
  }

  const preloads = Array.from(
    dependencies(path.join(out, 'src/main.js')),
    (file) => `<link rel="modulepreload" href="${url(file)}" />`
  );
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  fs.writeFileSync(
    path.join(out, 'index.html'),
    setBase(html, base)
      .replace('src/main.ts', 'src/main.js')
      .replace('</head>', `${preloads.join('')}</head>`)
  );
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      base: { type: 'string', default: '/' },
      outDir: { type: 'string', default: 'dist' },
    },
  });
  build(process.cwd(), values.outDir, values.base);
  console.log(`Built ${values.outDir}/ for ${values.base}`);
}
