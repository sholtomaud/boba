/**
 * The `data-bind` attribute: says which value an element shows, so components
 * don't have to find the element and update it by hand. It holds one or more
 * bindings, separated by spaces:
 *
 * - `count` sets the element's text (as text, never as HTML).
 * - `disabled:isEmpty` sets an attribute. `null` and `false` remove it, except
 *   that `aria-*` attributes are set to `"false"`.
 * - `value:name` and `checked:done` set the current state of a form control.
 * - On a custom element, `user:currentUser` sets the property `user` if the
 *   element has one, so it can receive an object.
 *
 * There are no expressions: compute a value first and bind its name. A name
 * that isn't among the values leaves the element as it is.
 *
 * To style an element by a value, bind an attribute and select on it: with
 * `data-done:completed`, use `[data-done]` in CSS or Tailwind's `data-done:`.
 */

export interface Binding {
  /** What to set: `text`, or the name of an attribute or property. */
  target: string;
  /** The name of the value to set it to. */
  key: string;
}

/** Form state that the attribute of the same name only sets initially. */
const FORM_STATE = ['value', 'checked', 'selected', 'indeterminate'];

/** Parses the content of a `data-bind` attribute. */
export function parseBindings(source: string): Binding[] {
  return source
    .split(/\s+/)
    .filter(Boolean)
    .map((binding) => {
      const colon = binding.lastIndexOf(':');
      return colon === -1
        ? { target: 'text', key: binding }
        : { target: binding.slice(0, colon), key: binding.slice(colon + 1) };
    });
}

/** Sets each element's bound text, attributes and properties. */
export function applyBindings(elements: Iterable<Element>, values: object) {
  for (const element of elements) {
    const bindings = parseBindings(element.getAttribute('data-bind') ?? '');
    for (const { target, key } of bindings) {
      if (Object.hasOwn(values, key)) {
        applyBinding(element, target, (values as Record<string, unknown>)[key]);
      }
    }
  }
}

/**
 * Clones a `<template>` and fills in its `data-bind` elements, for example to
 * make one row of a list. The clone is filled once: it doesn't follow a store.
 */
export function fillTemplate(
  template: HTMLTemplateElement,
  values: object
): DocumentFragment {
  const fragment = document.importNode(template.content, true);
  const elements = fragment.querySelectorAll('[data-bind]');
  applyBindings(elements, values);
  // Otherwise the component's own bind() would fill them with its values.
  elements.forEach((element) => element.removeAttribute('data-bind'));
  return fragment;
}

function applyBinding(element: Element, target: string, value: unknown) {
  const isCustomElement = element.localName.includes('-');

  if (target === 'text') {
    const text = String(value ?? '');
    // Leave unchanged text alone, so live regions don't announce it again.
    if (element.textContent !== text) element.textContent = text;
  } else if (isCustomElement && target in element) {
    Object.assign(element, { [target]: value });
  } else if (FORM_STATE.includes(target) && target in element) {
    Object.assign(element, { [target]: value ?? '' });
  } else if (
    value == null ||
    (value === false && !target.startsWith('aria-'))
  ) {
    element.removeAttribute(target);
  } else {
    element.setAttribute(target, String(value));
  }
}
