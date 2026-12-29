// Copies the app to dist/ with the types removed: one file out for each file
// in, nothing bundled, minified or hashed.
//
//   node scripts/build.ts [--base /path/] [--outDir dist]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { renameImports, setBase, strip } from './transform.ts';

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

export function build(root: string, outDir: string, base = '/') {
  const out = outputFolder(root, outDir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(path.join(root, 'public'), out, { recursive: true });

  const src = path.join(root, 'src');
  for (const entry of fs.readdirSync(src, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile() || NOT_SERVED.test(entry.name)) continue;
    const from = path.join(entry.parentPath, entry.name);
    const to = path.join(out, 'src', path.relative(src, from));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (entry.name.endsWith('.ts')) {
      const code = renameImports(strip(fs.readFileSync(from, 'utf8')));
      fs.writeFileSync(to.replace(/\.ts$/, '.js'), code);
    } else {
      fs.copyFileSync(from, to);
    }
  }

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  fs.writeFileSync(
    path.join(out, 'index.html'),
    setBase(html, base).replace('src/main.ts', 'src/main.js')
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
