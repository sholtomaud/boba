import { Router } from './core/router/router.ts';
import './components/nav-page/nav-page.ts';

const router = Router.getInstance();
router.notFound = 'not-found-page';
router.registerRoute({ path: '/', component: 'home-page' });
router.registerRoute({ path: '/todo', component: 'todo-page' });
router.registerRoute({ path: '/users', component: 'users-page' });
router.registerRoute({ path: '/user/:name', component: 'user-page' });
router.start();

// Offline support, only in a build, whose files are .js: in development this
// file is served as main.ts, and nothing should be cached.
if (import.meta.url.endsWith('.js') && 'serviceWorker' in navigator) {
  const firstVisit = !navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js');
  navigator.serviceWorker.ready.then(({ active }) => {
    // This load happened before the worker could cache it; hand it the URLs.
    if (firstVisit) {
      const loaded = performance.getEntriesByType('resource');
      active?.postMessage(loaded.map((entry) => entry.name));
    }
  });
}
