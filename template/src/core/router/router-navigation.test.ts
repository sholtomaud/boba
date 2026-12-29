import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert';
import { Router, type RouteLocation } from './router.ts';

// Overlapping navigations, and in-app links with a hash, a trailing slash or
// a malformed escape. A stand-in for the browser APIs the router touches.
let shown: Array<{ tagName: string; name?: string }>;
let scrolledTo: string[];
let outlet: { innerHTML: string; replaceChildren: (el: never) => void };

function setUrl(url: string) {
  const { pathname, search, hash } = new URL(url, 'http://localhost');
  Object.assign(window.location, { pathname, search, hash });
}

beforeEach(() => {
  shown = [];
  scrolledTo = [];
  outlet = { innerHTML: '', replaceChildren: (el) => shown.push(el) };
  Object.assign(globalThis, {
    window: {
      location: { pathname: '/', search: '', hash: '' },
      addEventListener: () => {},
      history: {
        pushState: (_: object, __: string, url: string) => setUrl(url),
      },
    },
    document: {
      baseURI: 'http://localhost/',
      querySelector: () => outlet,
      createElement: (tagName: string) => ({ tagName }),
      addEventListener: () => {},
      scrollingElement: { scrollTo: () => scrolledTo.push('top') },
      getElementById: (id: string) =>
        id === 'nowhere'
          ? null
          : { scrollIntoView: () => scrolledTo.push('#' + id) },
    },
    customElements: { get: (tagName: string) => tagName !== 'missing-page' },
  });
});

const tags = () => shown.map((element) => element.tagName);

function createRouter() {
  const router = new Router();
  router.registerRoute({ path: '/', component: 'home-page' });
  router.registerRoute({ path: '/todo', component: 'todo-page' });
  router.registerRoute({ path: '/user/:name', component: 'user-page' });
  return router;
}

describe('Router: overlapping navigations', () => {
  test('a slow guard does not replace a later navigation', async () => {
    const router = createRouter();
    let allow: (value: boolean) => void = () => {};
    router.registerRoute({
      path: '/slow',
      component: 'slow-page',
      beforeEnter: () => new Promise<boolean>((resolve) => (allow = resolve)),
    });

    const slow = router.navigate('/slow');
    await router.navigate('/todo');
    allow(true);
    await slow;

    assert.deepStrictEqual(tags(), ['todo-page']);
    assert.strictEqual(router.getAppPath(), '/todo');
  });

  test('a component that fails late does not replace a later page', async (t) => {
    t.mock.method(console, 'error', () => {});
    const router = createRouter();
    router.registerRoute({ path: '/broken', component: 'missing-page' });
    const paths: string[] = [];
    router.addEventListener('navigate', (event) =>
      paths.push((event as CustomEvent<RouteLocation>).detail.path)
    );

    const broken = router.navigate('/broken');
    await Promise.resolve(); // past the guard: the component is now loading
    await Promise.all([router.navigate('/todo'), broken]);

    assert.deepStrictEqual(tags(), ['todo-page']);
    assert.strictEqual(outlet.innerHTML, '');
    assert.deepStrictEqual(paths, ['/todo']);
  });

  test('a cancelled navigation leaves the page still loading alone', async (t) => {
    t.mock.method(console, 'error', () => {});
    const router = createRouter();
    router.registerRoute({ path: '/broken', component: 'missing-page' });
    router.registerRoute({
      path: '/locked',
      component: 'locked-page',
      beforeEnter: () => false,
    });

    const loading = router.navigate('/broken');
    await Promise.resolve();
    await Promise.all([router.navigate('/locked'), loading]);

    // The first navigation still finishes (here, with its not-found view).
    assert.match(outlet.innerHTML, /404/);
    assert.strictEqual(router.getAppPath(), '/broken');
  });
});

describe('Router: links', () => {
  test('a hash is not part of the matched path, and is scrolled to', async () => {
    const router = createRouter();
    await router.navigate('/user/ada?tab=a#bio');

    assert.deepStrictEqual(tags(), ['user-page']);
    assert.strictEqual(shown[0].name, 'ada');
    assert.strictEqual(router.getAppPath(), '/user/ada?tab=a');
    assert.strictEqual(window.location.hash, '#bio');
    assert.deepStrictEqual(scrolledTo, ['#bio']);
  });

  test('a hash on the current page does not render it again', async () => {
    const router = createRouter();
    await router.navigate('/todo');
    await router.navigate('/todo#list');

    assert.deepStrictEqual(tags(), ['todo-page']);
    assert.strictEqual(outlet.innerHTML, '');
    assert.strictEqual(window.location.hash, '#list');
  });

  test('a new page opens at the top; back and forward do not scroll', async () => {
    const router = createRouter();
    await router.navigate('/todo');
    assert.deepStrictEqual(scrolledTo, ['top']);

    setUrl('/');
    await router.handleRoute();
    assert.deepStrictEqual(tags(), ['todo-page', 'home-page']);
    assert.deepStrictEqual(scrolledTo, ['top']);
  });

  test('a hash with no matching element opens the page at the top', async () => {
    await createRouter().navigate('/todo#nowhere');
    assert.deepStrictEqual(scrolledTo, ['top']);
  });

  test('a trailing slash is ignored unless a route has one', async () => {
    const router = createRouter();
    router.registerRoute({ path: '/dir/', component: 'dir-page' });
    const paths: string[] = [];
    router.addEventListener('navigate', (event) =>
      paths.push((event as CustomEvent<RouteLocation>).detail.path)
    );

    await router.navigate('/todo/');
    await router.navigate('/user/ada/');
    await router.navigate('/dir/');
    assert.deepStrictEqual(tags(), ['todo-page', 'user-page', 'dir-page']);
    // Listeners such as app-nav compare this with the link's href.
    assert.deepStrictEqual(paths, ['/todo', '/user/ada', '/dir/']);
  });

  test('a malformed escape is passed on as written', async () => {
    await createRouter().navigate('/user/100%');
    assert.strictEqual(shown[0]?.name, '100%');
  });
});
