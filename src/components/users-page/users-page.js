import { BaseComponent } from '../../core/base-component.js';
import {
  fetchUsers,
  validateUser,
            
} from '../../services/user-service.js';
const template = "<div class=\"page\">\n  <div>\n    <div class=\"intro\">\n      <h1 class=\"page-title\">Users</h1>\n      <p class=\"muted\">A form, an API call and a service — with nothing but the platform.</p>\n    </div>\n\n    <div class=\"card\">\n      <!-- The browser validates required/minlength/pattern before \"submit\" fires. -->\n      <form id=\"user-form\">\n        <input\n          name=\"name\"\n          aria-label=\"Name\"\n          placeholder=\"Name\"\n          required\n          minlength=\"2\"\n          pattern=\"[\\p{L} '\\-]+\"\n          title=\"Letters, spaces, apostrophes and hyphens\"\n          autocomplete=\"off\"\n          class=\"field\"\n        />\n        <select name=\"role\" aria-label=\"Role\" required class=\"field\">\n          <option value=\"\">Role…</option>\n          <option>Engineer</option>\n          <option>Designer</option>\n          <option>Maintainer</option>\n        </select>\n        <button class=\"button\">Add user</button>\n      </form>\n\n      <p id=\"user-status\" role=\"status\" class=\"muted\"></p>\n\n      <ul id=\"user-list\"></ul>\n\n      <template id=\"user-item-template\">\n        <li>\n          <a class=\"user-link\"></a>\n          <span class=\"user-role muted\"></span>\n        </li>\n      </template>\n    </div>\n  </div>\n</div>\n";
const style = ":scope {\n  display: block;\n}\n\nform {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.75rem;\n\n  input {\n    flex: 1 1 12rem;\n  }\n}\n\n#user-status {\n  min-height: 1.25rem;\n  margin: 0.5rem 0 1rem;\n}\n\nli {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 0.75rem 0;\n\n  & + & {\n    border-top: 1px solid var(--boba-border);\n  }\n}\n\n.user-link {\n  font-weight: 600;\n}\n\n.user-role {\n  font-family: monospace;\n}\n";

/**
 * Loads users through a service, lists them, and adds new ones from a form.
 * Shows native form validation, an async call with loading and error states,
 * and links to a parameterised route.
 */
export class UsersPageComponent extends BaseComponent {
  static tagName = 'users-page';
  users         = [];

  constructor() {
    super(template, style);
  }

  async init() {
    const form = this.querySelector                 ('#user-form') ;
    const nameInput = form.elements.namedItem('name')                    ;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const user = Object.fromEntries(new FormData(form))                   ;
      user.name = user.name.trim();

      // Report our own rule through the same UI as the built-in ones.
      nameInput.setCustomValidity(validateUser(user, this.users));
      if (!form.reportValidity()) return;

      this.users.push(user);
      this.renderUsers();
      this.setStatus(`Added ${user.name}.`);
      form.reset();
      nameInput.focus();
    });
    nameInput.addEventListener('input', () => nameInput.setCustomValidity(''));

    this.setStatus('Loading users…');
    try {
      this.users = await fetchUsers();
      this.renderUsers();
      this.setStatus('');
    } catch (error) {
      this.setStatus((error         ).message);
    }
  }

  setStatus(message        ) {
    this.querySelector('#user-status') .textContent = message;
  }

  renderUsers() {
    const itemTemplate = this.querySelector                     (
      '#user-item-template'
    ) ;
    const items = this.users.map((user) => {
      const item = itemTemplate.content.cloneNode(true)                    ;
      const link = item.querySelector                   ('.user-link') ;
      link.textContent = user.name;
      link.setAttribute('href', `/user/${encodeURIComponent(user.name)}`);
      item.querySelector('.user-role') .textContent = user.role;
      return item;
    });
    this.querySelector('#user-list') .replaceChildren(...items);
  }
}

if (!customElements.get(UsersPageComponent.tagName)) {
  customElements.define(UsersPageComponent.tagName, UsersPageComponent);
}
