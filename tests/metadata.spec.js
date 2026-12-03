import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Inspect HTTP responses rather than the hydrated app: crawlers and social
// previews must receive these fields before any JavaScript executes.
test('every sitemap page serves matching update dates and a fetchable share image', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const entries = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)];
  expect(entries).toHaveLength(5);

  for (const [, url, date] of entries) {
    expect(Number.isNaN(Date.parse(date))).toBe(false);
    expect(Date.parse(date)).toBeLessThanOrEqual(Date.now());
    const response = await request.get(new URL(url).pathname);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<link rel="canonical" href="${url}"`);
    expect(html).toContain(`<time datetime="${date}">`);
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('property="og:image" content="https://ifedayo-idowu.pages.dev/share-image.png"');
    expect(html).toContain('name="twitter:image" content="https://ifedayo-idowu.pages.dev/share-image.png"');
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const page = schema['@graph'].find((entry) => ['WebPage', 'Article'].includes(entry['@type']));
    expect(page.url).toBe(url);
    expect(page.dateModified).toBe(date);
  }

  const image = await request.get('/share-image.png');
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toContain('image/png');
  const png = await image.body();
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(630);
});

test('IndexNow dry run lists the production sitemap URLs and the served key', async ({ request }) => {
  const script = fileURLToPath(new URL('../scripts/indexnow-ping.mjs', import.meta.url));
  const payload = JSON.parse(execFileSync(process.execPath, [script, '--dry-run'], { encoding: 'utf8' }));
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(payload.urlList).toEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url));
  expect(payload.urlList.length).toBeGreaterThan(0);
  expect(payload.host).toBe('ifedayo-idowu.pages.dev');
  expect(payload.key).toMatch(/^[a-f0-9]{32}$/);
  expect(payload.keyLocation).toBe(`https://${payload.host}/${payload.key}.txt`);

  const key = await request.get(new URL(payload.keyLocation).pathname);
  expect(key.status()).toBe(200);
  expect(key.headers()['content-type']).toContain('text/plain');
  expect((await key.text()).trim()).toBe(payload.key);
});

test('llms-full.txt serves readable content for each sitemap page', async ({ request }) => {
  const response = await request.get('/llms-full.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const text = await response.text();
  expect(text).toContain('# Ifedayo Idowu');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    expect(text).toContain(`](${url})`);
  }
});

test.describe('Cloudflare Pages routing', () => {
  // Vite preview is an SPA server, not the Pages edge. Run this suite against
  // `wrangler pages dev dist` to exercise Pages' real static routing rules.
  test.skip(process.env.E2E_PAGES_ROUTING !== '1', 'Requires the local Cloudflare Pages runtime');
  for (const path of ['/pricing', '/not-a-real-page-portfolio-check', '/case-studies/missing/']) {
    test(`${path} returns a real 404 instead of the homepage`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
      const html = await response.text();
      expect(html).toContain('This page isn’t here.');
      expect(html).toContain('name="robots" content="noindex"');
      expect(html).not.toContain('rel="canonical"');
      expect(html).toContain('href="/#profile"');
    });
  }
});
