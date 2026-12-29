import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const cli = path.join(import.meta.dirname, '..', 'bin', 'migrate.js');

// The parts of a 1.x app that differ in 2.0.
const APP = {
  'package.json':
    '{ "scripts": { "start": "vite --host", "dev": "vite --host", "build": "vite build", "preview": "my-preview" } }',
  'tsconfig.json': '{ "types": ["node", "vite/client"] }',
  'index.html': '<head>\n    <title>App</title>\n  </head>\n',
  'src/main.ts':
    "import './styles/global.css';\nimport { a } from 'some-package';\nimport type { T } from 'only-types';\nexport const label = 'not-a-package'; // it isn't 'one'\nif (import.meta.env.PROD) a();\n",
  'src/vite-env.d.ts': '/// <reference types="vite/client" />\n',
  'src/styles/global.css': '@import "tailwindcss";\n',
  'src/core/base-component.ts':
    '    const scopedCss = cssContent.replace(/:host/g, tagName);\n',
  'src/components/x-a/x-a.ts':
    "import template from './x-a.html?raw';\nimport style from './x-a.css?raw';\n",
  'src/components/x-a/x-a.css':
    ':host { a: b; }\n:host(.on) h1 { a: b; }\n:host h1 { a: b; }\n',
};

describe('boba-migrate', () => {
  let app: string;
  const read = (file: string) => fs.readFileSync(path.join(app, file), 'utf8');
  const migrate = (...args: string[]) =>
    spawnSync(process.execPath, [cli, ...args], { cwd: app, encoding: 'utf8' });

  beforeEach(() => {
    app = fs.mkdtempSync(path.join(os.tmpdir(), 'boba-migrate-'));
    for (const [file, content] of Object.entries(APP)) {
      fs.mkdirSync(path.join(app, path.dirname(file)), { recursive: true });
      fs.writeFileSync(path.join(app, file), content);
    }
  });

  afterEach(() => fs.rmSync(app, { recursive: true, force: true }));

  it('makes the changes that are the same in every app', () => {
    const { status, stderr } = migrate('--force');
    assert.strictEqual(status, 0, stderr);

    assert.strictEqual(
      read('src/components/x-a/x-a.ts'),
      "import template from './x-a.html' with { type: 'text' };\nimport style from './x-a.css' with { type: 'text' };\n"
    );
    assert.strictEqual(
      read('src/components/x-a/x-a.css'),
      ':scope { a: b; }\n:scope.on h1 { a: b; }\n:scope h1 { a: b; }\n'
    );
    assert.match(
      read('src/core/base-component.ts'),
      /@scope \(\$\{tagName\}\)/
    );
    assert.match(read('index.html'), /href="src\/styles\/global\.css"/);
    assert.doesNotMatch(read('src/main.ts'), /global\.css|import\.meta\.env/);
    assert.doesNotMatch(read('tsconfig.json'), /vite/);
    assert.ok(!fs.existsSync(path.join(app, 'src/vite-env.d.ts')));

    const { scripts } = JSON.parse(read('package.json'));
    assert.strictEqual(scripts.build, 'node scripts/build.ts');
    assert.strictEqual(scripts.preview, 'my-preview');
    assert.ok(fs.existsSync(path.join(app, 'scripts/build.ts')));
  });

  it('lists what it leaves to the user', () => {
    const { stdout } = migrate('--force');
    assert.match(stdout, /main\.ts: .*"some-package"/);
    assert.doesNotMatch(stdout, /only-types|not-a-package/);
    assert.match(stdout, /global\.css: uses Tailwind/);
    assert.match(stdout, /your own "preview" script/);
  });

  it('changes nothing when the changes could not be undone', () => {
    const { status, stderr } = migrate();
    assert.strictEqual(status, 1);
    assert.match(stderr, /git/);
    assert.strictEqual(read('package.json'), APP['package.json']);
  });

  it('refuses an app that is already migrated', () => {
    migrate('--force');
    assert.strictEqual(migrate('--force').status, 1);
  });
});
