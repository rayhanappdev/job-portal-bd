/** Accessible modal dialog helper. */
import { icon } from './icons.js';
import { esc } from '../utils/format.js';

export function openModal(title, bodyHtml) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-backdrop" data-close>
      <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="modal-head"><h3>${esc(title)}</h3>
          <button class="icon-btn" data-close-btn aria-label="Close">${icon('x', 18)}</button></div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    </div>`;
  const close = () => { root.innerHTML = ''; };
  root.querySelector('[data-close-btn]').addEventListener('click', close);
  root.querySelector('.modal-backdrop').addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) close();
  });
  return { root, close };
}
export const closeModal = () => { document.getElementById('modal-root').innerHTML = ''; };
