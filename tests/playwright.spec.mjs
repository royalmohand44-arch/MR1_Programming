import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const PAGES = [
  'index.html',
  'lessons.html',
  'review.html',
  'account.html',
  'dashboard.html',
  'about.html',
  ...fs.readdirSync('lesson-3-1').filter((f) => f.endsWith('.html')).sort().map((f) => `lesson-3-1/${f}`),
  ...fs.readdirSync('lesson-3-2').filter((f) => f.endsWith('.html')).sort().map((f) => `lesson-3-2/${f}`),
  ...fs.readdirSync('lesson-3-3').filter((f) => f.endsWith('.html')).sort().map((f) => `lesson-3-3/${f}`),
  ...fs.readdirSync('lesson-4-1').filter((f) => f.endsWith('.html')).sort().map((f) => `lesson-4-1/${f}`),
  ...fs.readdirSync('lesson-4-2').filter((f) => f.endsWith('.html')).sort().map((f) => `lesson-4-2/${f}`),
  ...fs.readdirSync('lesson-4-3').filter((f) => f.endsWith('.html')).sort().map((f) => `lesson-4-3/${f}`),
  ...fs.readdirSync('lesson-4-4').filter((f) => f.endsWith('.html')).sort().map((f) => `lesson-4-4/${f}`),
];

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 812 },
  { name: 'small-mobile', width: 360, height: 740 },
];

for (const vp of VIEWPORTS) {
  test.describe(`Layout & E2E @ ${vp.name} (${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    for (const rel of PAGES) {
      test(`no horizontal overflow or overlap on ${rel}`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => {
          if (m.type() === 'error') errors.push(m.text());
        });

        await page.goto(`/${rel}`, { waitUntil: 'networkidle' });

        // Check zero horizontal overflow
        const dims = await page.evaluate(() => ({
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth,
        }));
        expect(dims.scrollW, `Horizontal overflow on ${rel} at ${vp.width}px`).toBeLessThanOrEqual(dims.clientW);

        // Check header bar children don't collide vertically or clip outside header height
        const headerCheck = await page.evaluate(() => {
          const top = document.querySelector('.top-in');
          const brand = document.querySelector('.brand');
          const nav = document.querySelector('#nav');
          const ig = document.querySelector('.ig-btn');
          if (!top || !brand || !nav || !ig) return { ok: false, reason: 'missing header parts' };
          const rTop = top.getBoundingClientRect();
          const rBrand = brand.getBoundingClientRect();
          const rNav = nav.getBoundingClientRect();
          const rIg = ig.getBoundingClientRect();
          // In RTL: brand is on the right, nav in middle, ig on left
          const noOverlapBrandNav = rNav.right <= rBrand.left + 2;
          const noOverlapNavIg = rIg.right <= rNav.left + 2;
          return {
            ok: noOverlapBrandNav && noOverlapNavIg && rTop.height < 96,
            noOverlapBrandNav,
            noOverlapNavIg,
            topH: rTop.height,
          };
        });
        expect(headerCheck.ok, `Header collision on ${rel}: ${JSON.stringify(headerCheck)}`).toBe(true);
        expect(errors, `Runtime errors on ${rel}`).toEqual([]);
      });
    }
  });
}

test('Question Bank (review.html) interactive flow & PDF links', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/review.html', { waitUntil: 'networkidle' });

  await expect(page.locator('#mcqList .qb-card')).toHaveCount(50);
  await expect(page.locator('#essayList .qb-card')).toHaveCount(20);

  // Filter by level & lesson
  await page.click('[data-mf-lesson="3-2"]');
  await expect(page.locator('#mcqList .qb-card')).toHaveCount(17);
  await page.click('[data-mf-level="engineer"]');
  await expect(page.locator('#mcqList .qb-card')).toHaveCount(6);

  // Reset filters and answer a question
  await page.click('[data-mf-lesson="all"]');
  await page.click('[data-mf-level="all"]');
  await page.click('#mcq-1 .opt[data-idx="1"]');
  await expect(page.locator('#stSolved')).toHaveText('1 / 50');

  // Verify all PDF files (all 7 lessons + question bank) are served with application/pdf
  for (const pdf of [
    '/assets/pdf/mr1-lesson-3-1.pdf',
    '/assets/pdf/mr1-lesson-3-2.pdf',
    '/assets/pdf/mr1-lesson-3-3.pdf',
    '/assets/pdf/mr1-lesson-4-1.pdf',
    '/assets/pdf/mr1-lesson-4-1-portrait.pdf',
    '/assets/pdf/mr1-lesson-4-2.pdf',
    '/assets/pdf/mr1-lesson-4-3.pdf',
    '/assets/pdf/mr1-lesson-4-4.pdf',
    '/assets/pdf/mr1-unit3-question-bank-full.pdf',
    '/assets/pdf/mr1-unit3-question-bank-exam.pdf',
  ]) {
    const res = await page.request.get(pdf);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
  }

  // Test Lesson Finder drawer on mobile
  await page.click('#lessonsFinderBtn');
  await expect(page.locator('#lessonsDrawer')).toHaveClass(/open/);
  await page.fill('#lessonSearchInput', 'PDCA');
  await expect(page.locator('#lessonsDrawer .ld-ch-item').first()).toBeVisible();
  await page.click('#lessonsDrawer .ld-close');
});


test('Lesson 4-1 theory PDF is linked from the library and lesson', async ({ page }) => {
  for (const [url, href] of [
    ['/lessons.html', 'assets/pdf/mr1-lesson-4-1-portrait.pdf'],
    ['/lesson-4-1/index.html', '../assets/pdf/mr1-lesson-4-1-portrait.pdf'],
  ]) {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const link = page.locator(`a[href="${href}"]`);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('download', 'MR1-Lesson-4-1-Theory.pdf');
  }
});
