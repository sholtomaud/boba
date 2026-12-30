import { applyBindings } from './bind.js';
                                        

/**
 * Base class for Boba components: a Custom Element that renders its markup
 * and styles into the light DOM (no Shadow DOM, so global styles apply).
 *
 * @example
 * import template from './my-card.html' with { type: 'text' };
 * import style from './my-card.css' with { type: 'text' };
 *
 * class MyCard extends BaseComponent {
 *   constructor() {
 *     super(template, style);
 *   }
 *   init() {
 *     this.delegate('click', 'button', () => console.log('clicked'));
 *   }
 * }
 * customElements.define('my-card', MyCard);
 */
export class BaseComponent extends HTMLElement {
  /** The component's styles and markup, cloned into the element on connect. */
  template                     ;

  /**
   * @param htmlContent The component's markup.
   * @param cssContent The component's styles. They apply only inside the
   *   component, through `@scope`; `:scope` is the element itself. Styles for
   *   the whole app belong in `src/styles/global.css`.
   */
  constructor(htmlContent        , cssContent        ) {
    super();
    const tagName = this.tagName.toLowerCase();
    this.template = document.createElement('template');
    const style = cssContent && `@scope (${tagName}) {${cssContent}}`;
    this.template.innerHTML = `<style>${style}</style>${htmlContent}`;
  }

  /** Set once the template is rendered and `init()` has run. */
  #rendered = false;

  /** What `bind()` set up; each entry updates the page from one store. */
  #bindings                                               = [];

  /**
   * Custom Elements lifecycle. The first time the element is connected, it
   * renders the template and calls `init()`; on every connection it then
   * calls `connected()`. Moving the element (appending it elsewhere)
   * disconnects and reconnects it: it keeps its markup and state, `init()`
   * doesn't run again, and `connected()` restores what
   * `disconnectedCallback()` removed.
   */
  connectedCallback() {
    if (!this.#rendered) {
      this.#rendered = true;
      this.replaceChildren(this.template.content.cloneNode(true));
      this.init();
    } else {
      this.#bindings.forEach((binding) => this.#startBinding(binding));
    }
    this.connected();
  }

  /**
   * Custom Elements lifecycle. Stops the updates set up by `bind()` until
   * the element is connected again. A component that uses `bind()` and
   * overrides this must call `super.disconnectedCallback()`.
   */
  disconnectedCallback() {
    for (const { store, update } of this.#bindings) {
      store.removeEventListener('change', update);
    }
  }

  /**
   * Called once, when the markup is first in the DOM. Override it to query
   * elements and
   * attach listeners. Properties set by the router (route params, `params`,
   * `query`) are available here.
   */
  init() {}

  /**
   * Called on every connection, after `init()` the first time. Subscribe
   * here to objects that outlive the component (a shared store, the router,
   * `window`), and unsubscribe in `disconnectedCallback()`, so a component
   * that is removed leaves nothing behind and one that is moved keeps
   * working.
   */
  connected() {}

  /**
   * Shows a store's state in the elements that have a `data-bind` attribute,
   * now and after every change. Call it once per store, in `init()`: it
   * unsubscribes when the component is removed and resumes when it is
   * connected again. See `bind.ts` for the attribute's syntax.
   *
   * @param store The store to follow.
   * @param view Turns the state into the values to bind, for values that are
   *   derived from it. Without it, the keys of the state are bound.
   *
   * @example
   * // <p data-bind="label"></p> <button data-bind="disabled:isEmpty">
   * this.bind(cart, ({ items }) => ({
   *   label: `${items.length} items`,
   *   isEmpty: items.length === 0,
   * }));
   */
  bind                  (
    store          ,
    view                       = (state) => state
  ) {
    const update = () => {
      // Only reached if a subclass forgot super.disconnectedCallback().
      if (!this.isConnected) {
        store.removeEventListener('change', update);
        return;
      }
      applyBindings(this.#boundElements(), view(store.getState()));
    };
    const binding = { store, update };
    this.#bindings.push(binding);
    if (this.isConnected) this.#startBinding(binding);
  }

  #startBinding({ store, update }                                            ) {
    store.addEventListener('change', update);
    update();
  }

  /** This component's `data-bind` elements, without those of components in it. */
  #boundElements() {
    return [...this.querySelectorAll('[data-bind]')].filter((element) => {
      let owner = element.parentElement;
      while (owner && !(owner instanceof BaseComponent)) {
        owner = owner.parentElement;
      }
      return owner === this;
    });
  }

  /**
   * Listens for an event on the component and calls `handler` when it comes
   * from an element matching `selector`. Because the listener sits on the
   * component itself, it keeps working when the matching elements are
   * re-rendered.
   *
   * @param eventType A DOM event name, e.g. `'click'`.
   * @param selector CSS selector for the elements to handle the event for.
   * @param handler Receives the event and the matching element.
   */
  delegate(
    eventType        ,
    selector        ,
    handler                                              
  ) {
    this.addEventListener(eventType, (event) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest             (selector);
      if (element && this.contains(element)) {
        handler.call(this, event, element);
      }
    });
  }
}
