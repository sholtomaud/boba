import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const extensions = path.join(root, 'extensions');

// With this variable set, a `node --test` started from a test skips its files.
const { NODE_TEST_CONTEXT: _, ...env } = process.env;

for (const name of fs.readdirSync(extensions)) {
  describe(`extension ${name}`, () => {
    let app: string;
    const run = (command: string, ...args: string[]) =>
      execFileSync(command, args, { cwd: app, encoding: 'utf-8', env });

    before(() => {
      app = path.join(
        fs.mkdtempSync(path.join(os.tmpdir(), 'boba-extension-')),
        'app'
      );
      const cli = path.join(root, 'bin', 'create-boba-app.js');
      execFileSync('node', [cli, 'app'], { cwd: path.dirname(app) });
      fs.symlinkSync(
        path.join(root, 'node_modules'),
        path.join(app, 'node_modules'),
        'junction'
      );
      run('node', 'scripts/boba.ts', 'add', name, '--from', extensions);
    });

    after(() => fs.rmSync(path.dirname(app), { recursive: true, force: true }));

    it('lists every one of its files', () => {
      const dir = path.join(extensions, name);
      const files = fs
        .readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path
            .relative(dir, path.join(entry.parentPath, entry.name))
            .replaceAll(path.sep, '/')
        )
        .filter((file) => file !== 'extension.json');
      const { files: listed } = JSON.parse(
        fs.readFileSync(path.join(dir, 'extension.json'), 'utf-8')
      );
      assert.deepStrictEqual(listed.toSorted(), files.toSorted());
    });

    // The new app's own checks, which now include the extension's files.
    for (const script of ['typecheck', 'lint', 'test']) {
      it(`passes npm run ${script} in a new app`, () => {
        const output = run('npm', 'run', script);
        if (script === 'test') assert.match(output, /tests [1-9]/);
      });
    }
  });
}
