const CACHE_NAME = 'mr1-web-lessons-v3';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './lessons.html',
  './review.html',
  './about.html',
  './manifest.webmanifest',
  './assets/css/fonts.css',
  './assets/css/style.css',
  './assets/css/lesson31.css',
  './assets/css/lesson33.css',
  './assets/css/review.css',
  './assets/js/app.js',
  './assets/js/lesson31.js',
  './assets/js/lesson33.js',
  './assets/js/bank-data.js',
  './assets/js/review.js',
  './assets/pdf/mr1-unit3-question-bank-full.pdf',
  './assets/pdf/mr1-unit3-question-bank-exam.pdf',
  './assets/fonts/Lalezar-400-arabic.woff2',
  './assets/fonts/Lalezar-400-latin.woff2',
  './assets/fonts/ReadexPro-var-arabic.woff2',
  './assets/fonts/ReadexPro-var-latin.woff2',
  './assets/img/mr1-logo.png',
  './assets/img/hero.svg',
  './assets/img/hero-31.svg',
  './assets/img/hero-33.svg',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png',
  './assets/img/apple-touch-icon.png',
  './assets/img/og-cover.png',
  './lesson-3-1/index.html',
  './lesson-3-1/01-web-app.html',
  './lesson-3-1/02-three-layers.html',
  './lesson-3-1/03-request-flow.html',
  './lesson-3-1/04-familiar-apps.html',
  './lesson-3-1/05-engineer-design.html',
  './lesson-3-1/06-full-example.html',
  './lesson-3-1/07-exercises.html',
  './lesson-3-1/08-summary.html',
  './lesson-3-2/index.html',
  './lesson-3-2/01-client-server.html',
  './lesson-3-2/02-http-https.html',
  './lesson-3-2/03-get-post.html',
  './lesson-3-2/04-status-codes.html',
  './lesson-3-2/05-api-json.html',
  './lesson-3-2/06-full-example.html',
  './lesson-3-2/07-exercises.html',
  './lesson-3-2/08-summary.html',
  './lesson-3-3/index.html',
  './lesson-3-3/01-three-roles.html',
  './lesson-3-3/02-semantic-html.html',
  './lesson-3-3/03-accessibility-seo.html',
  './lesson-3-3/04-responsive.html',
  './lesson-3-3/05-frameworks.html',
  './lesson-3-3/06-full-example.html',
  './lesson-3-3/07-exercises.html',
  './lesson-3-3/08-summary.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  var isNav = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').indexOf('text/html') !== -1;

  if (isNav) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (cached) {
          return cached || caches.match('./index.html');
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
