/** Loading spinner + empty state markup. */
import { icon } from './icons.js';
import { esc } from '../utils/format.js';

export const loading = () => '<div class="spinner" role="status" aria-label="Loading"></div>';
export const emptyState = (title, message, actionHtml = '') => `
  <div class="empty-state">${icon('search', 56)}
    <h3>${esc(title)}</h3><p>${esc(message)}</p>
    ${actionHtml ? `<div style="margin-top:16px">${actionHtml}</div>` : ''}
  </div>`;
export const errorState = (message) => emptyState('Something went wrong', message,
  '<button class="btn btn-outline" onclick="location.reload()">Reload page</button>');
