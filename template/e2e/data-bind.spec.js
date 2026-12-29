import { test, expect } from '@playwright/test';

// The tests define their own components. Production builds have no modules to
// import by name, so they take BaseComponent from a component on the page, and
// stand in for Store, of which bind() uses getState() and the change event.
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('app-nav')).toBeVisible();
  await page.evaluate(() => {
    const BaseComponent = Object.getPrototypeOf(customElements.get('app-nav'));

    window.TestStore = class extends EventTarget {
      listeners = 0;
      constructor(state) {
        super();
        this.state = state;
      }
      getState() {
        return { ...this.state };
      }
      setState(state) {
        this.state = { ...this.state, ...state };
        this.dispatchEvent(new CustomEvent('change'));
      }
      addEventListener(type, listener) {
        super.addEventListener(type, listener);
        this.listeners += 1;
      }
      removeEventListener(type, listener) {
        super.removeEventListener(type, listener);
        this.listeners -= 1;
      }
    };

    // Defines a component from its markup and init(), and returns its class.
    window.define = (tag, html, init) => {
      const component = class extends BaseComponent {
        constructor() {
          super(html, '');
        }
        init() {
          init?.call(this);
        }
      };
      customElements.define(tag, component);
      return component;
    };
  });
});

test('bound text shows the store value and follows it', async ({ page }) => {
  const texts = await page.evaluate(() => {
    const store = new TestStore({ count: 1 });
    define('x-text', '<b data-bind="count"></b>', function () {
      this.bind(store);
    });
    const el = document.body.appendChild(document.createElement('x-text'));
    const seen = [el.textContent];
    for (const count of [2, '<i>3</i>', null]) {
      store.setState({ count });
      seen.push(el.querySelector('b').textContent);
    }
    return seen;
  });
  // Values are text, never markup.
  expect(texts).toEqual(['1', '2', '<i>3</i>', '']);
});

test('attributes and form state can be bound', async ({ page }) => {
  const result = await page.evaluate(() => {
    const store = new TestStore({ on: true, name: 'Ada', link: '/a' });
    define(
      'x-targets',
      `<a data-bind="name href:link aria-current:on data-on:on"></a>
       <input data-bind="value:name disabled:on" />
       <input type="checkbox" data-bind="checked:on" />`,
      function () {
        this.bind(store);
      }
    );
    const el = document.body.appendChild(document.createElement('x-targets'));
    const [text, box] = el.querySelectorAll('input');
    const link = el.querySelector('a');
    const read = () => ({
      href: link.getAttribute('href'),
      current: link.getAttribute('aria-current'),
      data: link.getAttribute('data-on'),
      value: text.value,
      disabled: text.disabled,
      checked: box.checked,
    });
    const before = read();
    // What the user did is overwritten by the next change.
    text.value = 'typed';
    box.checked = false;
    store.setState({});
    const restored = read();
    store.setState({ on: false, name: null, link: null });
    return { before, restored, after: read() };
  });
  const before = {
    href: '/a',
    current: 'true',
    data: 'true',
    value: 'Ada',
    disabled: true,
    checked: true,
  };
  expect(result).toEqual({
    before,
    restored: before,
    after: {
      href: null,
      // An ARIA state is on or off; other attributes are present or absent.
      current: 'false',
      data: null,
      value: '',
      disabled: false,
      checked: false,
    },
  });
});

test('bind() takes derived values, and more than one store', async ({
  page,
}) => {
  const texts = await page.evaluate(() => {
    const cart = new TestStore({ items: ['tea'] });
    const user = new TestStore({ name: 'Ada' });
    define(
      'x-derived',
      '<b data-bind="size"></b> <b data-bind="name"></b> <b data-bind="unknown">as written</b>',
      function () {
        this.bind(cart, ({ items }) => ({ size: items.length }));
        this.bind(user);
      }
    );
    const el = document.body.appendChild(document.createElement('x-derived'));
    const before = el.textContent;
    cart.setState({ items: ['tea', 'milk'] });
    user.setState({ name: 'Grace' });
    return [before, el.textContent];
  });
  expect(texts).toEqual(['1 Ada as written', '2 Grace as written']);
});

test('a removed component stops listening, and a moved one keeps working', async ({
  page,
}) => {
  const result = await page.evaluate(() => {
    const store = new TestStore({ count: 1 });
    define('x-moved', '<b data-bind="count"></b>', function () {
      this.bind(store);
    });
    const el = document.body.appendChild(document.createElement('x-moved'));
    const connected = store.listeners;
    el.remove();
    const removed = store.listeners;
    store.setState({ count: 2 });
    const whileRemoved = el.textContent;
    document.querySelector('app-nav').after(el);
    const reconnected = el.textContent;
    store.setState({ count: 3 });
    const updated = el.textContent;
    return { connected, removed, whileRemoved, reconnected, updated };
  });
  expect(result).toEqual({
    connected: 1,
    removed: 0,
    whileRemoved: '1',
    reconnected: '2',
    updated: '3',
  });
});

// Components written before bind() override disconnectedCallback() without
// calling super. One that then starts using bind() must not be kept forever.
test('a component that forgets super.disconnectedCallback() stops at the next change', async ({
  page,
}) => {
  const listeners = await page.evaluate(() => {
    const store = new TestStore({ count: 1 });
    const component = define(
      'x-forgetful',
      '<b data-bind="count"></b>',
      function () {
        this.bind(store);
      }
    );
    // Lifecycle callbacks are read at define(), so this needs its own tag.
    customElements.define(
      'x-forgetful-too',
      class extends component {
        disconnectedCallback() {}
      }
    );
    const el = document.createElement('x-forgetful-too');
    document.body.append(el);
    const connected = store.listeners;
    el.remove();
    store.setState({ count: 2 });
    return [connected, store.listeners];
  });
  expect(listeners).toEqual([1, 0]);
});

test('a parent binds a nested component, but not the markup inside it', async ({
  page,
}) => {
  const result = await page.evaluate(() => {
    define('x-child', '<b data-bind="name">own</b>');
    const store = new TestStore({ name: 'parent', user: { id: 7 } });
    const parent = define(
      'x-parent',
      '<x-child data-bind="user:user title:name"></x-child>',
      function () {
        this.bind(store);
      }
    );
    customElements.get('x-child').prototype.user = null;
    const el = document.body.appendChild(new parent());
    const child = el.querySelector('x-child');
    return { text: child.textContent, user: child.user, title: child.title };
  });
  // Components receive properties, so objects arrive as they are.
  expect(result).toEqual({ text: 'own', user: { id: 7 }, title: 'parent' });
});
