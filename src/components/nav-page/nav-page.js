import { Router,                    } from '../../core/router/router.js';
import { BaseComponent } from '../../core/base-component.js';
const template = "<header>\n  <div class=\"bar\">\n    <!-- Left Section: Logo & Primary Nav -->\n    <div class=\"start\">\n      <a href=\"/\" class=\"brand\">\n        <div class=\"logo\">\n          <svg viewBox=\"0 0 24 24\" fill=\"none\">\n            <path\n              d=\"M15 2.5L12 8\"\n              stroke=\"currentColor\"\n              stroke-width=\"2\"\n              stroke-linecap=\"round\"\n            />\n            <rect\n              x=\"4.5\"\n              y=\"8\"\n              width=\"15\"\n              height=\"2.2\"\n              rx=\"1.1\"\n              fill=\"currentColor\"\n            />\n            <path\n              d=\"M6 10.2L7.38 19.16C7.57 20.78 8.94 22 10.58 22H13.42C15.06 22 16.43 20.78 16.62 19.16L18 10.2\"\n              stroke=\"currentColor\"\n              stroke-width=\"2\"\n              stroke-linecap=\"round\"\n              stroke-linejoin=\"round\"\n            />\n            <circle cx=\"9.3\" cy=\"18.3\" r=\"1.3\" fill=\"currentColor\" />\n            <circle cx=\"12\" cy=\"18.8\" r=\"1.3\" fill=\"currentColor\" />\n            <circle cx=\"14.7\" cy=\"18.3\" r=\"1.3\" fill=\"currentColor\" />\n            <circle cx=\"10.6\" cy=\"15.7\" r=\"1.3\" fill=\"currentColor\" />\n            <circle cx=\"13.4\" cy=\"15.7\" r=\"1.3\" fill=\"currentColor\" />\n          </svg>\n        </div>\n        <div>\n          <span>Boba</span>\n        </div>\n      </a>\n\n      <nav data-nav class=\"wide\">\n        <a href=\"/docs\">Docs</a>\n        <a href=\"/about\">About</a>\n        <a href=\"/todo\">To-Do</a>\n        <a href=\"/users\">Users</a>\n      </nav>\n    </div>\n\n    <!-- Right Section: GitHub Link -->\n    <div>\n      <!-- GitHub Link -->\n      <a\n        href=\"https://github.com/sholtomaud/boba\"\n        target=\"_blank\"\n        rel=\"noopener noreferrer\"\n        class=\"button\"\n        title=\"View Source Code on GitHub\"\n      >\n        <svg viewBox=\"0 0 24 24\" aria-hidden=\"true\">\n          <path\n            fill-rule=\"evenodd\"\n            d=\"M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z\"\n            clip-rule=\"evenodd\"\n          ></path>\n        </svg>\n        <span>GitHub</span>\n      </a>\n    </div>\n  </div>\n\n  <!-- Mobile Navigation Bar Links -->\n  <div data-nav class=\"narrow\">\n    <a href=\"/docs\">Docs</a>\n    <a href=\"/about\">About</a>\n    <a href=\"/todo\">To-Do</a>\n    <a href=\"/users\">Users</a>\n  </div>\n</header>\n";
const style = ":scope {\n  display: block;\n}\n\nheader {\n  position: sticky;\n  top: 0;\n  z-index: 50;\n  background: var(--boba-nav-bg);\n  border-bottom: 1px solid var(--boba-border);\n  backdrop-filter: blur(12px);\n}\n\n.bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  max-width: 80rem;\n  height: 4rem;\n  margin: 0 auto;\n  padding: 0 1.5rem;\n}\n\n.start,\n.brand {\n  display: flex;\n  align-items: center;\n  gap: 2rem;\n}\n\n.brand {\n  gap: 0.625rem;\n  font-size: 1.125rem;\n  font-weight: 700;\n  text-decoration: none;\n}\n\n.logo {\n  width: 2rem;\n  height: 2rem;\n  padding: 0.375rem;\n  color: var(--boba-button-text);\n  background: var(--boba-button-bg);\n  border-radius: 0.5rem;\n}\n\n.button {\n  padding: 0.375rem 0.75rem;\n  font-size: 0.75rem;\n\n  svg {\n    width: 1rem;\n    height: 1rem;\n    fill: currentColor;\n  }\n}\n\n[data-nav] {\n  display: flex;\n  font-size: 0.875rem;\n  font-weight: 500;\n\n  a {\n    padding: 0.5rem 0.75rem;\n    text-decoration: none;\n    color: var(--boba-secondary);\n    border-radius: 0.375rem;\n\n    &:hover {\n      background: var(--boba-surface);\n    }\n\n    &[aria-current='page'] {\n      font-weight: 600;\n      color: var(--boba-text);\n    }\n  }\n}\n\n.narrow {\n  justify-content: space-around;\n  border-top: 1px solid var(--boba-border);\n}\n\n@media (width >= 48rem) {\n  .narrow {\n    display: none;\n  }\n}\n\n@media (width < 48rem) {\n  .wide {\n    display: none;\n  }\n}\n";

export class NavComponent extends BaseComponent {
  static tagName = 'app-nav';

  constructor() {
    super(template, style);
  }

  // Mark the link of the current page; see the aria-current rule in the CSS.
  #onNavigate = (event       ) => {
    const { path } = (event                              ).detail;
    this.querySelectorAll('[data-nav] a').forEach((link) => {
      if (link.getAttribute('href') === path) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  // The router outlives the nav: subscribe on every connect, unsubscribe on
  // disconnect, so a removed nav leaves nothing behind.
  connected() {
    Router.getInstance().addEventListener('navigate', this.#onNavigate);
  }

  disconnectedCallback() {
    Router.getInstance().removeEventListener('navigate', this.#onNavigate);
  }
}

if (!customElements.get(NavComponent.tagName)) {
  customElements.define(NavComponent.tagName, NavComponent);
}
