#!/usr/bin/env node

// Moves a Boba 1.x app to 2.0: makes the changes that are the same in every
// app, and lists the ones that need a person. Run it in the app's directory:
//
//   npx -p github:sholtomaud/boba boba-migrate
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const template = path.join(import.meta.dirname, '..', 'template');
const inApp = (file) => path.join(root, file);
const exists = (file) => fs.existsSync(inApp(file));
const read = (file) => fs.readFileSync(inApp(file), 'utf8');

const changed = new Set();
const todo = [];

/** Applies replacements to a file; one that finds nothing is skipped. */
function edit(file, ...replacements) {
  if (!exists(file)) return;
  const before = read(file);
  const after = replacements.reduce(
    (text, [from, to]) => text.replaceAll(from, to),
    before
  );
  if (after === before) return;
  fs.writeFileSync(inApp(file), after);
  changed.add(file);
}

/** Copies a file of the 2.0 template, unless the app has one of that name. */
function copy(file) {
  if (exists(file))
    return todo.push(
      `${file} already exists; compare it with the 2.0 template's`
    );
  fs.mkdirSync(path.dirname(inApp(file)), { recursive: true });
  fs.copyFileSync(path.join(template, file), inApp(file));
  changed.add(file);
}

function files(dir, extension) {
  if (!exists(dir)) return [];
  return fs
    .readdirSync(inApp(dir), { recursive: true })
    .filter((file) => file.endsWith(extension))
    .map((file) => path.posix.join(dir, file.replaceAll(path.sep, '/')));
}

function checkApp() {
  if (!exists('src/core/base-component.ts') || !exists('package.json')) {
    throw new Error('Run this in the directory of a Boba app.');
  }
  if (exists('scripts/build.ts')) {
    throw new Error('This app has scripts/build.ts, so it looks migrated.');
  }
  if (process.argv.includes('--force')) return;
  let status;
  try {
    status = execFileSync('git', ['status', '--porcelain'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    throw new Error(
      'Not a git repository, so changes could not be undone. Use --force to go on.'
    );
  }
  if (status) throw new Error('Commit your changes first, or use --force.');
}

function migrate() {
  for (const file of [
    'scripts/transform.ts',
    'scripts/build.ts',
    'scripts/serve.ts',
    'src/text-modules.d.ts',
    '.prettierignore',
  ]) {
    copy(file);
  }

  for (const file of [...files('src', '.ts'), 'scripts/boba.ts']) {
    edit(file, [
      /(\.(?:html|css))\?raw(['"]);/g,
      "$1$2 with { type: 'text' };",
    ]);
  }
  edit('scripts/boba.ts', [':host {', ':scope {']);
  for (const file of files('src/components', '.css')) {
    edit(file, [/:host\(([^)]*)\)/g, ':scope$1'], [/:host\b/g, ':scope']);
  }

  edit('src/core/base-component.ts', [
    '    const scopedCss = cssContent.replace(/:host/g, tagName);',
    '    const scopedCss = cssContent && `@scope (${tagName}) {${cssContent}}`;',
  ]);
  if (!read('src/core/base-component.ts').includes('@scope')) {
    todo.push(
      "src/core/base-component.ts was changed in your app; take over the constructor of the 2.0 template's"
    );
  }

  edit(
    'src/main.ts',
    [/^import ['"]\.\/styles\/global\.css['"];\n/gm, ''],
    ['import.meta.env.PROD', "import.meta.url.endsWith('.js')"]
  );
  edit('index.html', [" connect-src 'self' ws:;", " connect-src 'self';"]);
  if (
    exists('index.html') &&
    !read('index.html').includes('styles/global.css')
  ) {
    edit('index.html', [
      '  </head>',
      '    <link rel="stylesheet" href="src/styles/global.css" />\n  </head>',
    ]);
  }
  edit('public/sw.js', [
    "self.addEventListener('install', () => self.skipWaiting());",
    `// The app's own modules and styles, filled in by scripts/build.ts.
const FILES = [];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});`,
  ]);

  edit(
    'tsconfig.json',
    [/,\s*"vite\/client"/g, ''],
    [/"vite\/client",\s*/g, '']
  );
  if (
    exists('src/vite-env.d.ts') &&
    read('src/vite-env.d.ts').trim() === '/// <reference types="vite/client" />'
  ) {
    fs.rmSync(inApp('src/vite-env.d.ts'));
    changed.add('src/vite-env.d.ts (removed)');
  }

  const { scripts } = JSON.parse(
    fs.readFileSync(path.join(template, 'package.json'), 'utf8')
  );
  const app = JSON.parse(read('package.json'));
  for (const name of ['start', 'dev', 'build', 'preview']) {
    if (/^vite\b/.test(app.scripts?.[name] ?? ''))
      app.scripts[name] = scripts[name];
    else
      todo.push(
        `package.json: your own "${name}" script was kept; 2.0 uses "${scripts[name]}"`
      );
  }
  fs.writeFileSync(inApp('package.json'), JSON.stringify(app, null, 2) + '\n');
  changed.add('package.json');
}

// The names in `import … from 'x'`, `export … from 'x'` and `import 'x'`,
// without type-only imports (which are removed) and text imports.
const IMPORT =
  /^(?:(?:import|export)\s(?!type\s)[^;'"()=]*?\bfrom\s*|import\s*)['"]([^'"]+)['"](?!\s*with)/gm;

/** Finds what 2.0 no longer supports, for the user to change by hand. */
function review() {
  for (const file of files('src', '.ts')) {
    if (/\.(test|d)\.ts$/.test(file)) continue;
    const code = read(file);
    if (code.includes('import.meta.env'))
      todo.push(`${file}: import.meta.env is not available`);
    for (const [, name] of code.matchAll(IMPORT)) {
      if (!/^\.{1,2}\//.test(name))
        todo.push(`${file}: the browser cannot find the package "${name}"`);
      else if (!name.endsWith('.ts'))
        todo.push(
          `${file}: "${name}" is not a module; link it from HTML or CSS`
        );
    }
  }
  for (const file of files('src', '.css')) {
    if (/@import\s+['"]tailwindcss|@apply|@tailwind/.test(read(file))) {
      todo.push(
        `${file}: uses Tailwind, which 2.0 does not run; see MIGRATING.md for how to keep it`
      );
    }
  }
  if (
    exists('playwright.config.js') &&
    /strictPort|--mode/.test(read('playwright.config.js'))
  ) {
    todo.push(
      "playwright.config.js: starts Vite; take over webServer from the 2.0 template's"
    );
  }
  todo.push(
    'Component CSS without :host used to apply to the whole page and is now limited to its component; move shared rules to src/styles/global.css'
  );
  todo.push(
    'Remove vite from devDependencies, and tailwindcss, @tailwindcss/postcss and postcss unless you keep Tailwind'
  );
}

try {
  checkApp();
  migrate();
  review();
  console.log(`Changed:\n  ${[...changed].join('\n  ')}\n\nLeft for you:`);
  for (const item of todo) console.log(`  - ${item}`);
  console.log(
    '\nGuide: https://github.com/sholtomaud/boba/blob/main/MIGRATING.md'
  );
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
