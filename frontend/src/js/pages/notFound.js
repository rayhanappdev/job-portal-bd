/** 404 page. */
import { emptyState } from '../components/states.js';
export function notFoundPage(root) {
  root.innerHTML = `<div class="container section">
    ${emptyState('Page not found', 'The page you are looking for does not exist or has moved.',
      '<a class="btn btn-primary" href="#/">Go to home page</a>')}
  </div>`;
}
