import { BaseComponent } from '../../core/base-component.js';
const template = "<div class=\"page\">\n  <div>\n    <p class=\"code\">404</p>\n    <h1>Page Not Found</h1>\n    <p class=\"muted\">The page you are looking for doesn't exist or has been moved.</p>\n    <a href=\"/\" class=\"button\">Go back home</a>\n  </div>\n</div>\n";
const style = ":scope {\n  display: block;\n}\n\n.page {\n  display: grid;\n  place-items: center;\n  text-align: center;\n}\n\n.code {\n  font: 800 4.5rem / 1 monospace;\n}\n\nh1 {\n  margin: 1rem 0 0.5rem;\n  font-size: 1.5rem;\n}\n\n.button {\n  margin-top: 1.5rem;\n}\n";

/** Shown by the router when no route matches (see `router.notFound`). */
export class NotFoundPageComponent extends BaseComponent {
  static tagName = 'not-found-page';

  constructor() {
    super(template, style);
  }
}

if (!customElements.get(NotFoundPageComponent.tagName)) {
  customElements.define(NotFoundPageComponent.tagName, NotFoundPageComponent);
}
