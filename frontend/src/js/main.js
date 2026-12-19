/** ChakriBD frontend entry point: theme, session refresh, router. */
import { storage } from './utils/storage.js';
import { auth } from './services/authService.js';
import { startRouter } from './router.js';

document.documentElement.dataset.theme = storage.getTheme();
auth.refresh().finally(() => startRouter(document.getElementById('app')));
