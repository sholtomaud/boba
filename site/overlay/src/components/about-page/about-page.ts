import { BaseComponent } from '../../core/base-component.ts';
import template from './about-page.html' with { type: 'text' };
import style from './about-page.css' with { type: 'text' };

export class AboutComponent extends BaseComponent {
  static tagName = 'about-page';

  constructor() {
    super(template, style);
  }

  init() {
    const yearEl = this.querySelector('[data-year]');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }
}

if (!customElements.get(AboutComponent.tagName)) {
  customElements.define(AboutComponent.tagName, AboutComponent);
}
