// How the CLI reads the routes in src/main.ts, whatever their guards look like.
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addRoute, manifest } from './boba.ts';

describe('boba CLI routes', () => {
  let root: string;
  const main = () => path.join(root, 'src/main.ts');
  const routes = (source: string) => {
    fs.writeFileSync(main(), source);
    return manifest(root).routes.map((r) => `${r.path} -> ${r.component}`);
  };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'boba-routes-'));
    fs.mkdirSync(path.join(root, 'src/components/user-card'), {
      recursive: true,
    });
    fs.writeFileSync(path.join(root, 'package.json'), '{"name":"demo"}');
  });

  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  const GUARDED = `router.registerRoute({ path: '/', component: 'home-page' });
router.registerRoute({
  path: '/account',
  component: 'account-page',
  beforeEnter: async (to) => {
    if (!(await isLoggedIn())) {
      return \`/login?next=\${to.path}\`;
    }
  },
});
router.start();
`;

  test('manifest lists a route whose guard has a body', () => {
    assert.deepStrictEqual(routes(GUARDED), [
      '/ -> home-page',
      '/account -> account-page',
    ]);
  });

  test('manifest lists a route whose guard comes first', () => {
    assert.deepStrictEqual(
      routes(`router.registerRoute({
  beforeEnter() { return check({ path: '/no', component: 'no-page' }); },
  path: "/account",
  component: "account-page",
});`),
      ['/account -> account-page']
    );
  });

  test('brackets in strings, comments and patterns do not end a route', () => {
    assert.deepStrictEqual(
      routes(`router.registerRoute({
  path: '/a', // the first :-}
  component: 'a-page',
  beforeEnter: ({ path }) => {
    /* don't stop here }); */
    if (/^\\/a[/})]'/.test(path)) return '/})';
  },
});
router.registerRoute({ path: '/b', component: 'b-page' });`),
      ['/a -> a-page', '/b -> b-page']
    );
  });

  test('manifest leaves out a commented-out route', () => {
    assert.deepStrictEqual(
      routes(`// router.registerRoute({ path: '/old', component: 'old-page' });
router.registerRoute({ path: '/', component: 'home-page' });`),
      ['/ -> home-page']
    );
  });

  test('a long run of brackets is read in reasonable time', () => {
    const started = performance.now();
    routes(`const x = /${'[]'.repeat(28)}\n`);
    assert.ok(performance.now() - started < 1000);
  });

  test('add route goes after a guarded route and sees its path', () => {
    fs.writeFileSync(main(), GUARDED);
    assert.throws(() => addRoute(root, '/account', 'user-card'), /already/);
    addRoute(root, '/card', 'user-card');
    assert.strictEqual(
      fs.readFileSync(main(), 'utf8'),
      GUARDED.replace(
        'router.start',
        "router.registerRoute({ path: '/card', component: 'user-card' });\nrouter.start"
      )
    );
  });
});
