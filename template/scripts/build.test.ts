import { after, before, describe, test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { build, outputFolder } from './build.ts';
import { createServer } from './serve.ts';

const FILES = {
  'index.html':
    '<head><base href="%BASE_URL%" /><script type="module" src="src/main.ts"></script></head>',
  '.env': 'SECRET=1',
  'public/data/a.json': '{}',
  'src/main.ts':
    "import { a } from './a.ts';\nconst n: number = a;\nimport(`./x/${n}.ts`);\n",
  'src/a.ts':
    "import page from './a.html' with { type: 'text' };\nimport {\n  type B,\n  b,\n} from './b.ts';\nexport const a: B = b;\n",
  'src/b.ts': 'export type B = number;\nexport const b: B = 1;\n',
  'src/styles/global.css': 'p {}\n',
  'public/sw.js': 'const FILES = [];\n',
  'src/a.html': '<p>`${"$&\n',
  'src/a.test.ts': 'throw 1;\n',
};

let root: string;

before(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'boba-build-'));
  for (const [name, content] of Object.entries(FILES)) {
    fs.mkdirSync(path.join(root, path.dirname(name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), content);
  }
});

after(() => fs.rmSync(root, { recursive: true, force: true }));

test('only builds into a dist folder of the app', () => {
  assert.strictEqual(outputFolder('/app', 'dist-sub'), '/app/dist-sub');
  for (const outDir of ['.', '..', '../dist', 'src', 'dist/../src', '/dist']) {
    assert.throws(() => outputFolder('/app', outDir), /--outDir/, outDir);
  }
});

describe('build', () => {
  const read = (file: string) =>
    fs.readFileSync(path.join(root, 'dist', file), 'utf8');

  before(() => build(root, 'dist', '/sub/path/'));

  test('removes types and imports .js files', () => {
    const main = read('src/main.js');
    assert.match(main, /from '\.\/a\.js'/);
    assert.match(main, /import\(`\.\/x\/\$\{n\}\.js`\)/);
    assert.doesNotMatch(main, /: number/);
    assert.ok(!fs.existsSync(path.join(root, 'dist/src/a.test.js')));
  });

  test('puts imported markup in the module, whatever it contains', () => {
    const line = read('src/a.js').split('\n')[0];
    const page = new Function(`${line} return page;`)();
    assert.strictEqual(page, FILES['src/a.html']);
  });

  test('sets the base and preloads what main.js imports', () => {
    const html = read('index.html');
    assert.match(html, /<base href="\/sub\/path\/" \/>/);
    assert.match(html, /src="src\/main\.js"/);
    const preloads = [...html.matchAll(/modulepreload" href="([^"]+)"/g)];
    assert.deepStrictEqual(
      preloads.map((match) => match[1]),
      ['src/a.js', 'src/b.js']
    );
  });

  test('lists the files the service worker keeps for offline use', () => {
    const files = JSON.parse(read('sw.js').match(/FILES = (.*);/)![1]);
    assert.deepStrictEqual(files, [
      './',
      'src/a.js',
      'src/b.js',
      'src/main.js',
      'src/styles/global.css',
    ]);
  });
});

describe('development server', () => {
  let server: http.Server;

  /** Sends the path as written; fetch() would resolve the dots first. */
  const get = (urlPath: string) =>
    new Promise<{ status?: number; type?: string; body: string }>(
      (resolve, reject) => {
        const { port } = server.address() as AddressInfo;
        http
          .get({ port, path: urlPath, agent: false }, async (response) => {
            const body = (await response.toArray()).join('');
            const type = response.headers['content-type'];
            resolve({ status: response.statusCode, type, body });
          })
          .on('error', reject);
      }
    );

  before(async () => {
    server = createServer(root);
    await new Promise<void>((resolve) => server.listen(0, resolve));
  });
  after(() => server.close());

  test('serves .ts without its types', async () => {
    const { type, body } = await get('/src/b.ts');
    assert.strictEqual(type, 'text/javascript');
    assert.doesNotMatch(body, /: B/);
  });

  test('serves the app for its routes and 404 for missing files', async () => {
    assert.match((await get('/user/Ada')).body, /<base href="\/" \/>/);
    assert.strictEqual((await get('/src/none.ts')).status, 404);
  });

  test('does not serve files outside src/ and public/', async () => {
    for (const urlPath of ['/.env', '/src/../.env', '/src/..%2f.env']) {
      const { body } = await get(urlPath);
      assert.doesNotMatch(body, /SECRET/, urlPath);
    }
    assert.strictEqual((await get('/%')).status, 400);
  });
});
