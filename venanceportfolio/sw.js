const CACHE_NAME = 'venance-portfolio-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/404.html',
  '/data.json',
  '/manifest.json',
  '/assets/css/variables.css',
  '/assets/css/base.css',
  '/assets/css/components.css',
  '/assets/css/layout.css',
  '/assets/css/sections.css',
  '/assets/css/gallery.css',
  '/assets/css/knowledge.css',
  '/assets/js/config.js',
  '/assets/js/utils.js',
  '/assets/js/store.js',
  '/assets/js/i18n.js',
  '/assets/js/search.js',
  '/assets/js/router.js',
  '/assets/js/animations.js',
  '/assets/js/projects.js',
  '/assets/js/gallery.js',
  '/assets/js/knowledge.js',
  '/assets/js/render.js',
  '/assets/js/app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // Ignorer l'admin et l'API GitHub pour le cache (éviter les pbs de version)
  if (e.request.url.includes('admin') || e.request.url.includes('api.github.com')) {
    return;
  }
  
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    }).catch(() => {
      // Fallback
      if (e.request.mode === 'navigate') {
        return caches.match('/index.html');
      }
    })
  );
});
