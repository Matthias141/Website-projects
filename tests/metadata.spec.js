import { expect, test } from '@playwright/test';

// Inspect HTTP responses rather than the hydrated app: crawlers and social
// previews must receive these fields before any JavaScript executes.
test('every sitemap page serves matching update dates and a fetchable share image', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const entries = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)];
  expect(entries).toHaveLength(10);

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

test.describe('Cloudflare Pages routing', () => {
  // Vite preview is an SPA server, not the Pages edge. Run this suite against
  // `wrangler pages dev dist` to exercise Pages' real static routing rules.
  test.skip(process.env.E2E_PAGES_ROUTING !== '1', 'Requires the local Cloudflare Pages runtime');
  for (const path of ['/pricing', '/llms-full.txt', '/not-a-real-page-portfolio-check', '/case-studies/missing/']) {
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
