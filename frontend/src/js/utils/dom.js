/** Small DOM helpers used by pages and components. */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function on(root, selector, event, handler) {
  root.querySelectorAll(selector).forEach((el) => el.addEventListener(event, handler));
}
export function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}
