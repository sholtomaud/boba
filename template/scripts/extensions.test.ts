import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { addExtension } from './boba.ts';

describe('boba add <extension>', () => {
  let tmp: string;
  let root: string;
  let source: string;
  const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');
  const exists = (file: string) => fs.existsSync(path.join(root, file));

  /** Publishes an extension called "demo" in the source directory. */
  function publish(files: string[], contents: Record<string, string>) {
    const all = {
      'extension.json': JSON.stringify({ files }),
      ...contents,
    };
    for (const [file, content] of Object.entries(all)) {
      const target = path.join(source, 'demo', file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content);
    }
  }

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'boba-ext-'));
    root = path.join(tmp, 'app');
    source = path.join(tmp, 'extensions');
    fs.mkdirSync(root);
  });

  afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }));

  test('copies the files the extension lists', async () => {
    publish(['src/a.ts', 'e2e/a.spec.js'], {
      'src/a.ts': 'export const a = 1;\n',
      'e2e/a.spec.js': '// test\n',
      'src/unlisted.ts': 'x',
    });
    assert.deepStrictEqual(await addExtension(root, 'demo', source), [
      'src/a.ts',
      'e2e/a.spec.js',
    ]);
    assert.strictEqual(read('src/a.ts'), 'export const a = 1;\n');
    assert.ok(exists('e2e/a.spec.js'));
    assert.ok(!exists('src/unlisted.ts'));
  });

  test('downloads from a URL', async () => {
    const served = new Map([
      ['/extensions/demo/extension.json', '{ "files": ["src/a.ts"] }'],
      ['/extensions/demo/src/a.ts', 'export const a = 1;\n'],
    ]);
    const server = http.createServer((request, response) => {
      const content = served.get(request.url!);
      if (content === undefined) response.statusCode = 404;
      response.end(content);
    });
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const { port } = server.address() as AddressInfo;
    const url = `http://localhost:${port}/extensions`;
    try {
      await addExtension(root, 'demo', url);
      assert.strictEqual(read('src/a.ts'), 'export const a = 1;\n');
      await assert.rejects(addExtension(root, 'nope', url), /nope.*404/);
    } finally {
      server.closeAllConnections();
      server.close();
    }
  });

  test('writes nothing when a file already exists', async () => {
    publish(['src/a.ts', 'src/b.ts'], { 'src/a.ts': 'new', 'src/b.ts': 'new' });
    fs.mkdirSync(path.join(root, 'src'));
    fs.writeFileSync(path.join(root, 'src/b.ts'), 'mine');
    await assert.rejects(addExtension(root, 'demo', source), /already exists/);
    assert.ok(!exists('src/a.ts'));
    assert.strictEqual(read('src/b.ts'), 'mine');
  });

  test('writes nothing when a file cannot be fetched', async () => {
    publish(['src/a.ts', 'src/missing.ts'], { 'src/a.ts': 'new' });
    await assert.rejects(addExtension(root, 'demo', source), /missing\.ts/);
    assert.ok(!exists('src/a.ts'));
  });

  test('refuses paths outside the app and invalid names', async () => {
    for (const file of ['../evil.ts', '/tmp/evil.ts', 'src/../../evil.ts']) {
      publish([file], {});
      await assert.rejects(
        addExtension(root, 'demo', source),
        /outside the app/
      );
    }
    await assert.rejects(addExtension(root, '../demo', source), /not a valid/);
  });

  test('runs from the command line with --from', () => {
    publish(['src/a.ts'], { 'src/a.ts': 'export const a = 1;\n' });
    const cli = path.join(import.meta.dirname, 'boba.ts');
    const boba = (...args: string[]) =>
      spawnSync(process.execPath, [cli, ...args], {
        cwd: root,
        encoding: 'utf8',
      });

    const added = boba('add', 'demo', '--from', source);
    assert.strictEqual(added.status, 0, added.stderr);
    assert.match(added.stdout, /src\/a\.ts/);
    assert.ok(exists('src/a.ts'));

    // An incomplete "add route" is a usage error, not an extension.
    const route = boba('add', 'route');
    assert.strictEqual(route.status, 1);
    assert.match(route.stdout, /Usage/);
  });
});
