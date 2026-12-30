import { BaseComponent } from '../../core/base-component.js';
const template = "<div class=\"page\">\n  <div class=\"card\">\n    <h1 class=\"page-title\">User Profile</h1>\n    <p>Welcome, <strong id=\"user-name\"></strong>!</p>\n    <p class=\"muted\">\n      The name comes from the <code>/user/:name</code> route parameter.\n    </p>\n    <a href=\"/users\">Back to all users</a>\n  </div>\n</div>\n";
const style = ":scope {\n  display: block;\n}\n\n.card {\n  text-align: center;\n}\n\n.muted {\n  margin: 0.25rem 0 1.5rem;\n}\n\na {\n  font-size: 0.875rem;\n  font-weight: 600;\n}\n";

export class UserPageComponent extends BaseComponent {
  static tagName = 'user-page';
  /** Set by the router from the `/user/:name` route parameter. */
  name = 'Guest';

  constructor() {
    super(template, style);
  }

  init() {
    this.querySelector('#user-name') .textContent = this.name;
  }
}

if (!customElements.get(UserPageComponent.tagName)) {
  customElements.define(UserPageComponent.tagName, UserPageComponent);
}
