import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { JSDOM } = require('/tmp/node_test/node_modules/jsdom');

const ROOT = process.cwd();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml',
  '.txt': 'text/plain'
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      let full = path.resolve(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const ext = path.extname(full);
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function collectHtmlPages() {
  const pages = ['index.html', 'lessons.html', 'chapter-3-study.html', 'review.html', 'account.html', 'dashboard.html', 'about.html'];
  for (const dir of ['lesson-3-1', 'lesson-3-2', 'lesson-3-3', 'lesson-4-1', 'lesson-4-2', 'lesson-4-3', 'lesson-4-4']) {
    const entries = fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.html')).sort();
    for (const f of entries) pages.push(`${dir}/${f}`);
  }
  return pages;
}

async function runPageDomTests(baseUrl, pageRel) {
  const res = await fetch(`${baseUrl}/${pageRel}`);
  assert.equal(res.status, 200, `Expected 200 for ${pageRel}, got ${res.status}`);
  const html = await res.text();

  const errors = [];
  const dom = new JSDOM(html, {
    url: `${baseUrl}/${pageRel}`,
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    beforeParse(window) {
      window.scrollTo = () => {};
      window.print = () => {};
      if (!window.Element.prototype.scrollIntoView) {
        window.Element.prototype.scrollIntoView = () => {};
      }
      window.addEventListener('error', (e) => {
        errors.push(`window.error on ${pageRel}: ${e.message}`);
      });
    }
  });

  // Manually execute local <script src="..."> sequentially so all scripts run deterministically
  const doc = dom.window.document;
  const scripts = [...doc.querySelectorAll('script[src]')];
  for (const sc of scripts) {
    const src = sc.getAttribute('src');
    const scriptUrl = new URL(src, `${baseUrl}/${pageRel}`).href;
    const sRes = await fetch(scriptUrl);
    assert.equal(sRes.status, 200, `Script ${scriptUrl} failed on ${pageRel}`);
    const code = await sRes.text();
    try {
      dom.window.eval(code);
    } catch (err) {
      errors.push(`eval error in ${src} on ${pageRel}: ${err.stack || err.message}`);
    }
  }

  // Verify local CSS, images, and PDF links return 200 OK
  for (const el of doc.querySelectorAll('link[rel="stylesheet"][href], img[src], a[download][href]')) {
    const attr = el.hasAttribute('href') ? 'href' : 'src';
    const val = el.getAttribute(attr);
    if (!val || val.startsWith('http')) continue;
    const assetUrl = new URL(val, `${baseUrl}/${pageRel}`).href;
    const aRes = await fetch(assetUrl);
    assert.equal(aRes.status, 200, `Asset ${assetUrl} failed on ${pageRel}`);
  }

  // Verify simplified nav bar + Lesson Finder trigger
  const navItems = [...doc.querySelectorAll('#nav > a, #nav > button')].map((el) => el.textContent.trim().replace(/\s+/g, ' '));
  assert(navItems.some((t) => t.includes('الرئيسية')), `Missing الرئيسية in nav on ${pageRel}`);
  assert(navItems.some((t) => t.includes('خريطة المنهج')), `Missing خريطة المنهج in nav on ${pageRel}`);
  assert(navItems.some((t) => t.includes('الدروس')), `Missing الدروس finder button in nav on ${pageRel}`);
  assert(navItems.some((t) => t.includes('بنك الأسئلة')), `Missing بنك الأسئلة in nav on ${pageRel}`);
  assert(navItems.some((t) => t.includes('عن الموقع')), `Missing عن الموقع in nav on ${pageRel}`);
  assert(doc.querySelector('#lessonsFinderBtn'), `Missing #lessonsFinderBtn on ${pageRel}`);
  assert(doc.querySelector('#lessonsDrawer'), `Missing injected #lessonsDrawer on ${pageRel}`);
  assert(doc.querySelector('#navAccBtn'), `Missing #navAccBtn on ${pageRel}`);
  assert(dom.window.MR1Cloud, `Missing window.MR1Cloud on ${pageRel}`);

  // Verify Lesson Finder drawer interaction on homepage & lesson pages
  if (pageRel === 'index.html' || pageRel === 'lesson-4-2/index.html') {
    const btn = doc.querySelector('#lessonsFinderBtn');
    btn.click();
    assert(doc.querySelector('#lessonsDrawer').classList.contains('open'), `Drawer failed to open on ${pageRel}`);
    assert.equal(doc.querySelectorAll('#lessonsDrawer .ld-card').length, 7, 'Expected 7 lessons in Lesson Finder');
    const search = doc.querySelector('#lessonSearchInput');
    search.value = 'CRAP';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    assert(doc.querySelectorAll('#lessonsDrawer .ld-ch-item').length >= 1, 'Expected live chapter search match for CRAP');
    // Verify all lesson links & PDF links inside drawer exist on disk
    for (const a of doc.querySelectorAll('#lessonsDrawer a[href]')) {
      const targetUrl = new URL(a.getAttribute('href'), `${baseUrl}/${pageRel}`).href;
      const tRes = await fetch(targetUrl);
      assert.equal(tRes.status, 200, `Drawer link ${targetUrl} failed on ${pageRel}`);
    }
    doc.querySelector('#lessonsDrawer .ld-close').click();
    assert(!doc.querySelector('#lessonsDrawer').classList.contains('open'), `Drawer failed to close on ${pageRel}`);
  }

  // Page-specific interactive tests
  if (pageRel === 'lesson-3-1/01-web-app.html') {
    doc.querySelector('.app-tab[data-app="shop"]').click();
    assert(doc.querySelector('#appPanel').textContent.includes('متجر'), '3-1 app explorer failed');
  }
  if (pageRel === 'lesson-3-1/02-three-layers.html') {
    doc.querySelector('.arch-node[data-n="be"]').click();
    assert(doc.querySelector('#archOut').textContent.includes('الخادم'), '3-1 arch inspector failed');
  }
  if (pageRel === 'lesson-3-1/03-request-flow.html') {
    doc.querySelector('#flowNext').click();
    assert(doc.querySelector('#flowNote').textContent.includes('خطوة 1 من 6'), '3-1 flow sim step 1 failed');
    doc.querySelector('[data-fsc="post"]').click();
    assert(doc.querySelector('#flowNote').textContent.includes('الصورة'), '3-1 flow sim post scenario failed');
  }
  if (pageRel === 'lesson-3-1/05-engineer-design.html') {
    doc.querySelector('.fault-b[data-f="db"]').click();
    assert(doc.querySelector('#faultOut').textContent.includes('قاعدة البيانات'), '3-1 fault lab failed');
  }
  if (pageRel === 'lesson-3-1/07-exercises.html') {
    const inputs = [...doc.querySelectorAll('.fill input')];
    inputs[0].value = 'الواجهة الأمامية';
    inputs[1].value = 'الواجهة الخلفية';
    inputs[2].value = 'قاعدة البيانات';
    doc.querySelector('#fillCheck31').click();
    assert(doc.querySelector('#fillFb31').textContent.includes('3 / 3'), '3-1 fillCheck31 failed');
  }
  if (pageRel === 'review.html') {
    assert.equal(doc.querySelectorAll('#mcqList .qb-card').length, 50, 'Expected 50 MCQs rendered');
    assert.equal(doc.querySelectorAll('#essayList .qb-card').length, 20, 'Expected 20 Essays rendered');
    // Filter by lesson 3-1
    doc.querySelector('[data-mf-lesson="3-1"]').click();
    assert.equal(doc.querySelectorAll('#mcqList .qb-card').length, 16, 'Expected 16 MCQs for 3-1');
    // Reset filter to all
    doc.querySelector('[data-mf-lesson="all"]').click();
    assert.equal(doc.querySelectorAll('#mcqList .qb-card').length, 50, 'Expected 50 MCQs after reset');
    // Answer MCQ #1 with correct option (index 1)
    doc.querySelector('#mcq-1 .opt[data-idx="1"]').click();
    assert.equal(doc.querySelector('#stSolved').textContent, '1 / 50');
    assert.equal(doc.querySelector('#stPct').textContent, '100%');
    // Answer MCQ #2 with wrong option (index 0, correct is 1)
    doc.querySelector('#mcq-2 .opt[data-idx="0"]').click();
    assert.equal(doc.querySelector('#stSolved').textContent, '2 / 50');
    assert.equal(doc.querySelector('#stPct').textContent, '50%');
    assert(doc.querySelector('#weakBox').textContent.includes('3-1'), 'Weak box should recommend 3-1');
  }
  // Chapter 4 interactive tool checks
  if (pageRel === 'lesson-4-1/01-media-comparison.html') {
    doc.querySelector('.media-btn[data-m="radio"]').click();
    assert(doc.querySelector('#mediaPanel').textContent.includes('الراديو'), '4-1 media explorer failed');
  }
  if (pageRel === 'lesson-4-1/07-exercises.html') {
    const inputs = [...doc.querySelectorAll('.fill input')];
    inputs[0].value = 'بالشبكة';
    inputs[1].value = 'فتح';
    inputs[2].value = 'وسائط';
    doc.querySelector('.fill-check-btn').click();
    assert(doc.querySelector('.fill-fb').textContent.includes('3 / 3'), '4-1 fill check failed');
  }
  if (pageRel === 'lesson-4-2/03-crap-principles.html') {
    doc.querySelector('[data-crap="c"]').click();
    assert(doc.querySelector('#crapDemo').classList.contains('good-contrast'), '4-2 CRAP lab failed');
  }
  if (pageRel === 'lesson-4-3/02-web-analytics.html') {
    assert(doc.querySelector('#kpiOut').textContent.includes('CVR'), '4-3 analytics calculator failed');
  }
  if (pageRel === 'lesson-4-3/03-heuristic-evaluation.html') {
    doc.querySelector('.heur-flaw').click();
    assert(doc.querySelector('#heurOut').textContent.includes('1 / 3'), '4-3 heuristic inspector failed');
  }
  if (pageRel === 'lesson-4-4/01-pdca-cycle.html') {
    doc.querySelector('.pdca-step[data-s="check"]').click();
    assert(doc.querySelector('#pdcaOut').textContent.includes('Check'), '4-4 PDCA stepper failed');
  }
  if (pageRel === 'lesson-4-4/03-ab-testing.html') {
    doc.querySelector('[data-ab="bundle"]').click();
    assert(doc.querySelector('#abOut').textContent.includes('حزمة'), '4-4 A/B lab failed');
  }
  if (pageRel === 'chapter-3-study.html') {
    assert(doc.querySelector('.slide-brand-pill').textContent.includes('MR1'), 'Chapter 3 study brand pill missing');
    doc.querySelector('#ch3NextBtn').click();
    assert(doc.querySelector('#ch3ProgLabel').textContent.includes('2 من 30'), 'Chapter 3 next button failed');
    doc.querySelector('[data-filter="3-2"]').click();
    assert(doc.querySelector('#ch3Stage').textContent.includes('الدرس 3-2'), 'Chapter 3 filter failed');
    doc.querySelector('#ch3RecallBtn').click();
    assert(doc.querySelector('#ch3Shell').classList.contains('recall-mode'), 'Chapter 3 recall toggle failed');
  }

  dom.window.close();
  assert.equal(errors.length, 0, `JS errors on ${pageRel}:\n${errors.join('\n')}`);
}

function auditResponsiveCss() {
  const cssFiles = ['assets/css/style.css', 'assets/css/portal.css', 'assets/css/lesson31.css', 'assets/css/lesson33.css', 'assets/css/ch3-study.css', 'assets/css/review.css', 'assets/css/chapter4.css'];
  for (const rel of cssFiles) {
    const css = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    // Check balanced braces
    const opens = (css.match(/\{/g) || []).length;
    const closes = (css.match(/\}/g) || []).length;
    assert.equal(opens, closes, `Unbalanced CSS braces in ${rel}: ${opens} vs ${closes}`);
    assert(!/@media\s*\(\s*max-width/i.test(css), `${rel} must use mobile-first min-width media queries (found max-width)`);
  }
  const styleCss = fs.readFileSync(path.join(ROOT, 'assets/css/style.css'), 'utf8');
  assert(styleCss.includes('overflow-x:hidden'), 'style.css must guard body overflow-x');
  assert(styleCss.includes('@media(min-width:640px)'), 'style.css must define mobile-first min-width:640px breakpoint');
  assert(styleCss.includes('min(100%,'), 'style.css grids must use min(100%, ...) to prevent mobile overflow');
}

async function main() {
  auditResponsiveCss();
  const { server, baseUrl } = await startStaticServer();
  try {
    const pages = collectHtmlPages();
    assert.equal(pages.length, 70, `Expected 70 HTML pages, got ${pages.length}`);
    for (const p of pages) {
      await runPageDomTests(baseUrl, p);
    }
    console.log(`PASS: Verified ${pages.length} HTML pages, all assets, interactive tools, question bank, Chapter 4, and cloud portal.`);
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
