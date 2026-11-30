// Contributors may have no Node on the host and run everything through the
// Makefile's container. The git hooks and the Makefile must work that way.
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
// POSIX shell tooling only; Windows contributors use WSL or the container.
const posix = process.platform !== 'win32';

/** A PATH holding only the named host tools plus recording stubs. */
function sandboxPath(
  tools: string[],
  stubs: string[]
): { bin: string; log: string } {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'boba-bin-'));
  const log = path.join(bin, 'calls.log');
  for (const tool of tools) {
    const real = execFileSync('/bin/sh', ['-c', `command -v ${tool}`], {
      encoding: 'utf-8',
    }).trim();
    fs.symlinkSync(real, path.join(bin, tool));
  }
  for (const stub of stubs) {
    const file = path.join(bin, stub);
    fs.writeFileSync(file, `#!/bin/sh\necho "${stub} $*" >> "${log}"\n`);
    fs.chmodSync(file, 0o755);
  }
  return { bin, log };
}

function runHook(hook: string, stubs: string[]): string[] {
  const { bin, log } = sandboxPath(['bash', 'sh', 'cat'], stubs);
  execFileSync('bash', [path.join(root, '.githooks', hook)], {
    cwd: root,
    env: { PATH: bin, HOME: os.tmpdir() },
    stdio: 'pipe',
  });
  return fs.existsSync(log)
    ? fs.readFileSync(log, 'utf-8').trim().split('\n')
    : [];
}

describe('git hooks without Node on the host', () => {
  it('pre-commit runs the unit tests with npm when it is installed', () => {
    if (!posix) return;
    assert.deepStrictEqual(runHook('pre-commit', ['npm', 'make']), [
      'npm test',
    ]);
  });

  it('pre-commit runs the unit tests in the container when npm is missing', () => {
    if (!posix) return;
    assert.deepStrictEqual(runHook('pre-commit', ['make']), ['make test-unit']);
  });

  it('pre-push runs type check, lint and tests in the container when npm is missing', () => {
    if (!posix) return;
    assert.deepStrictEqual(runHook('pre-push', ['make']), ['make verify']);
  });
});

describe('Makefile without Node on the host', () => {
  it('builds the image with the Playwright version read without node', () => {
    if (!posix) return;
    const { bin } = sandboxPath(['sh', 'cat', 'sed'], []);
    const plan = execFileSync('/usr/bin/env', ['make', '-n', 'image'], {
      cwd: root,
      env: {
        PATH: `${bin}:${path.dirname(execFileSync('/bin/sh', ['-c', 'command -v make'], { encoding: 'utf-8' }).trim())}`,
      },
      encoding: 'utf-8',
      stdio: 'pipe',
    });
    const pinned = JSON.parse(
      fs.readFileSync(path.join(root, 'package.json'), 'utf-8')
    ).devDependencies['@playwright/test'].replace(/[\^~]/g, '');
    assert.match(
      plan,
      new RegExp(
        `--build-arg PLAYWRIGHT_VERSION=${pinned.replaceAll('.', '\\.')}( |$)`,
        'm'
      )
    );
  });

  it('has a hooks target that turns the tracked hooks on with git alone', () => {
    if (!posix) return;
    const plan = execFileSync('make', ['-n', 'hooks'], {
      cwd: root,
      encoding: 'utf-8',
    });
    assert.match(plan, /git config core\.hooksPath \.githooks/);
  });
});
