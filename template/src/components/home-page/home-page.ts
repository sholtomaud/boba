import { BaseComponent } from '../../core/base-component.ts';
import template from './home-page.html' with { type: 'text' };
import style from './home-page.css' with { type: 'text' };

export class HomeComponent extends BaseComponent {
  static tagName = 'home-page';

  constructor() {
    super(template, style);
  }
}

if (!customElements.get(HomeComponent.tagName)) {
  customElements.define(HomeComponent.tagName, HomeComponent);
}
