const CACHE_NAME = 'mr1-web-lessons-v20';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './lessons.html',
  './chapter-3-study.html',
  './review.html',
  './account.html',
  './dashboard.html',
  './about.html',
  './manifest.webmanifest',
  './assets/css/fonts.css',
  './assets/css/style.css',
  './assets/css/portal.css',
  './assets/css/lesson31.css',
  './assets/css/lesson33.css',
  './assets/css/ch3-study.css',
  './assets/css/review.css',
  './assets/css/chapter4.css',
  './assets/js/app.js',
  './assets/js/cloud.js',
  './assets/js/lesson31.js',
  './assets/js/lesson33.js',
  './assets/js/ch3-study-data.js',
  './assets/js/ch3-study.js',
  './assets/js/bank-data.js',
  './assets/js/review.js',
  './assets/js/chapter4.js',
  './assets/pdf/mr1-chapter-3-landscape.pdf',
  './assets/pdf/mr1-lesson-3-1.pdf',
  './assets/pdf/mr1-lesson-3-2.pdf',
  './assets/pdf/mr1-lesson-3-3.pdf',
  './assets/pdf/mr1-lesson-3-3-landscape.pdf',
  './assets/pdf/mr1-lesson-4-1.pdf',
  './assets/pdf/mr1-lesson-4-1-portrait.pdf',
  './assets/pdf/mr1-lesson-4-2.pdf',
  './assets/pdf/mr1-lesson-4-3.pdf',
  './assets/pdf/mr1-lesson-4-4.pdf',
  './assets/pdf/mr1-unit3-question-bank-full.pdf',
  './assets/pdf/mr1-unit3-question-bank-exam.pdf',
  './assets/fonts/Lalezar-400-arabic.woff2',
  './assets/fonts/Lalezar-400-latin.woff2',
  './assets/fonts/ReadexPro-var-arabic.woff2',
  './assets/fonts/ReadexPro-var-latin.woff2',
  './assets/img/study/three-layers-arch.jpg',
  './assets/img/study/client-server-https.jpg',
  './assets/img/study/three-roles.jpg',
  './assets/img/study/semantic-layout.jpg',
  './assets/img/study/responsive-devices.jpg',
  './assets/img/study/frameworks-components.jpg',
  './assets/img/mr1-logo.png',
  './assets/img/hero.svg',
  './assets/img/hero-31.svg',
  './assets/img/hero-33.svg',
  './assets/img/hero-41.svg',
  './assets/img/hero-42.svg',
  './assets/img/hero-43.svg',
  './assets/img/hero-44.svg',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png',
  './assets/img/apple-touch-icon.png',
  './assets/img/og-cover.png',
  './assets/img/home-hero-visual.jpg',
  './assets/img/lesson-3-1-cover.jpg',
  './assets/img/lesson-3-2-cover.jpg',
  './assets/img/lesson-3-3-cover.jpg',
  './assets/img/lesson-4-1-cover.jpg',
  './assets/img/lesson-4-2-cover.jpg',
  './assets/img/lesson-4-3-cover.jpg',
  './assets/img/lesson-4-4-cover.jpg',
  './assets/img/review-banner.jpg',
  './assets/img/about-studio.jpg',
  './assets/img/illus-portal-hero.jpg',
  './assets/img/illus-trial-timer.jpg',
  './assets/img/illus-wallets-pay.jpg',
  './assets/img/illus-vip-unlock.jpg',
  './assets/img/logo-vodafone-cash.png',
  './assets/img/logo-orange-cash.png',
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
  './lesson-3-3/08-summary.html',
  './lesson-4-1/index.html',
  './lesson-4-1/01-media-comparison.html',
  './lesson-4-1/02-website-strengths-limits.html',
  './lesson-4-1/03-choosing-by-purpose.html',
  './lesson-4-1/04-engineer-public-library.html',
  './lesson-4-1/05-full-example.html',
  './lesson-4-1/06-applied-scenarios.html',
  './lesson-4-1/07-exercises.html',
  './lesson-4-1/08-summary.html',
  './lesson-4-2/index.html',
  './lesson-4-2/01-persona.html',
  './lesson-4-2/02-wireframe.html',
  './lesson-4-2/03-crap-principles.html',
  './lesson-4-2/04-ucd-usability-accessibility.html',
  './lesson-4-2/05-engineer-clinic.html',
  './lesson-4-2/06-full-example.html',
  './lesson-4-2/07-exercises.html',
  './lesson-4-2/08-summary.html',
  './lesson-4-3/index.html',
  './lesson-4-3/01-qualitative-vs-quantitative.html',
  './lesson-4-3/02-web-analytics.html',
  './lesson-4-3/03-heuristic-evaluation.html',
  './lesson-4-3/04-engineer-bookstore.html',
  './lesson-4-3/05-full-example.html',
  './lesson-4-3/06-applied-scenarios.html',
  './lesson-4-3/07-exercises.html',
  './lesson-4-3/08-summary.html',
  './lesson-4-4/index.html',
  './lesson-4-4/01-pdca-cycle.html',
  './lesson-4-4/02-design-thinking.html',
  './lesson-4-4/03-ab-testing.html',
  './lesson-4-4/04-engineer-club-page.html',
  './lesson-4-4/05-full-example.html',
  './lesson-4-4/06-applied-scenarios.html',
  './lesson-4-4/07-exercises.html',
  './lesson-4-4/08-summary.html'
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
  var isCodeAsset = /\.(js|css)$/i.test(url.pathname);

  if (isNav || isCodeAsset) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (cached) {
          return cached || (isNav ? caches.match('./index.html') : undefined);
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
