import { expect, test } from '@playwright/test';

// Inspect HTTP responses rather than the hydrated app: crawlers and social
// previews must receive these fields before any JavaScript executes.
test('every sitemap page serves matching update dates and a fetchable share image', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const entries = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)];
  expect(entries).toHaveLength(40);

  for (const [, url, date] of entries) {
    expect(Number.isNaN(Date.parse(date))).toBe(false);
    expect(Date.parse(date)).toBeLessThanOrEqual(Date.now());
    const response = await request.get(new URL(url).pathname);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<link rel="canonical" href="${url}"`);
    expect(html).toContain(`<time datetime="${date}">`);
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('property="og:image" content="https://dayorecovery.tech/share-image.png"');
    expect(html).toContain('name="twitter:image" content="https://dayorecovery.tech/share-image.png"');
    expect(html).toMatch(/property="og:image:alt" content="[^"]+"/);
    expect(html).toMatch(/name="twitter:image:alt" content="[^"]+"/);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    if (new URL(url).pathname !== '/') {
      expect(html).toContain('<nav class="breadcrumbs" aria-label="Breadcrumb">');
      const trail = schema['@graph'].find((entry) => entry['@type'] === 'BreadcrumbList');
      expect(trail.itemListElement[0]).toMatchObject({ name: 'Home', position: 1, item: 'https://dayorecovery.tech/' });
      expect(trail.itemListElement.at(-1).item).toBe(url);
    }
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

test.describe('About page', () => {
  test.use({ javaScriptEnabled: false });

  test('publishes a readable profile and consistent author attribution without JavaScript', async ({ page, request }) => {
    await page.goto('/');
    const homepageGraph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
    await page.getByRole('link', { name: /^About Ifedayo Idowu/ }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ifedayo Idowu');

    const origin = 'https://dayorecovery.tech';
    const profileUrl = `${origin}/about/`;
    const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
    const person = graph.find((entry) => entry['@type'] === 'Person');
    expect(person).toMatchObject({
      '@id': `${origin}/#person`,
      name: 'Ifedayo Idowu',
      url: profileUrl,
      sameAs: [
        'https://github.com/Matthias141',
        'https://www.linkedin.com/in/ifedayo-idowu-a18056149',
        'https://x.com/Raw_Chrome',
      ],
    });
    expect(homepageGraph.find((entry) => entry['@type'] === 'Person')).toMatchObject({
      '@id': person['@id'],
      url: profileUrl,
      sameAs: person.sameAs,
    });
    const organization = homepageGraph.find((entry) => entry['@id'] === person.worksFor['@id']);
    expect(person.worksFor).toMatchObject({ name: organization.name, url: organization.url });
    expect(graph.find((entry) => entry['@type'] === 'WebPage').mainEntity).toEqual({ '@id': person['@id'] });
    for (const url of person.sameAs) {
      await expect(page.getByRole('navigation', { name: 'Ifedayo’s public profiles' }).locator(`a[href="${url}"]`)).toBeVisible();
    }

    for (const slug of ['devops-cicd', 'web-3d-portfolio', 'abiaeats']) {
      await page.goto(`/case-studies/${slug}/`);
      await expect(page.locator('a[rel="author"]')).toHaveText(person.name);
      await expect(page.locator('a[rel="author"]')).toHaveAttribute('href', '/about/');
      const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
      expect(graph.find((entry) => entry['@type'] === 'Article').author).toMatchObject({
        '@id': person['@id'],
        url: profileUrl,
      });
    }

    await page.goto('/dayo/');
    await expect(page.getByText('Founded by').getByRole('link', { name: person.name })).toHaveAttribute('href', '/about/');
    expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${profileUrl}</loc>`);
    for (const path of ['/llms.txt', '/llms-full.txt']) {
      expect(await (await request.get(path)).text()).toContain(`](${profileUrl})`);
    }
  });
});

test('DAYO Revenue Recovery has a consistent public name and no unconfirmed profiles', async ({ request }) => {
  const name = 'DAYO Revenue Recovery';
  const id = 'https://dayorecovery.tech/#dayo';
  const services = [
    ['/dayo/', name],
    ['/dayo/realtors/', `${name} for realtors`],
    ['/dayo/home-services/', `${name} for home services`],
    ['/dayo/auto-repair/', `${name} for auto repair`],
  ];
  const comparison = '/questions/missed-lead-follow-up-options/';

  for (const [path, serviceName] of [['/'], ...services, [comparison]]) {
    const html = await (await request.get(path)).text();
    // The homepage leads with the AI visibility offer and names DAYO in social metadata.
    const headline = path === '/' ? 'AI Visibility' : '(Lead Recovery|[Ff]ollow-[Uu]p)';
    expect(html).toMatch(new RegExp(`<title>[^<]*${headline}[^<]*</title>`));
    expect(html).toMatch(new RegExp(`name="description" content="[^"]*${path === '/' ? 'one client per market' : name}`));
    for (const tag of ['property="og:title"', 'property="og:description"', 'property="og:image:alt"', 'name="twitter:image:alt"']) {
      expect(html).toMatch(new RegExp(`<meta ${tag} content="[^"]*${name}`));
    }
    const { '@graph': graph } = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    if (path === comparison) {
      expect(graph.find((entry) => entry['@type'] === 'Article').headline).toContain(name);
      continue;
    }

    const service = graph.find((entry) => entry['@type'] === 'Service');
    const organization = path === '/' ? graph.find((entry) => entry['@id'] === id) : service.provider;
    expect(organization).toMatchObject({ '@type': 'Organization', '@id': id, name });
    expect(organization).not.toHaveProperty('sameAs');
    expect(path === '/' ? organization.makesOffer.itemOffered.name : service.name).toBe(serviceName ?? name);
  }

  for (const path of ['/llms.txt', '/llms-full.txt']) {
    const llms = await (await request.get(path)).text();
    expect(llms).toContain(`founder of ${name}.`);
    expect(llms).toMatch(/\[DAYO Revenue Recovery[^\]]*\]\(https:\/\/dayorecovery\.tech\/dayo\/\)/);
  }
});

// Guide discovery belongs in navigation. The article itself should lead to
// the next step in the reader's decision, even with JavaScript disabled.
const followUp = '/questions/missed-lead-follow-up-options/';
const realtorPipeline = '/questions/real-estate-lead-generation-vs-follow-up/';
const realtorAudit = '/questions/ai-visibility-audit-for-realtors/';
const questionPages = [
  // Slug, contextual parent, discovery page (defaults to the homepage directory).
  ['small-business-website-cost', '/case-studies/web-3d-portfolio/', '/case-studies/web-3d-portfolio/'],
  ['hiring-a-devops-freelancer', '/case-studies/devops-cicd/', '/case-studies/devops-cicd/'],
  ['missed-lead-follow-up-options', '/dayo/', '/dayo/'],
  ['route-missed-service-calls', '/dayo/home-services/', '/dayo/home-services/'],
  ['pipedrive-vs-close-service-inquiries', followUp, '/dayo/'],
  ['track-callbacks-to-booked-jobs', '/dayo/auto-repair/', '/dayo/home-services/'],
  ['close-vs-conversica-lost-leads', followUp, '/dayo/'],
  ['hubspot-vs-pipedrive-field-agent-routing', '/questions/route-missed-service-calls/', '/dayo/home-services/'],
  ['callback-follow-up-software-cost', followUp, '/dayo/home-services/'],
  ['how-realtors-get-recommended-by-chatgpt', realtorAudit],
  ['ai-visibility-audit-for-realtors', '/services/ai-visibility/'],
  ['real-estate-lead-generation-vs-follow-up', '/dayo/realtors/'],
  ['ai-visibility-agency-vs-audit-first-realtors', '/services/ai-visibility/'],
  ['check-if-chatgpt-recommends-you-realtor', realtorAudit],
  ['why-realtors-miss-online-leads', realtorPipeline],
  ['best-real-estate-lead-generation-channels-2026', realtorPipeline],
  ['zillow-leads-vs-ai-visibility-realtors', '/research/chatgpt-realtor-recommendations-2026/'],
  ['real-estate-lead-response-time-setup', realtorPipeline],
];

const staticQuestionTest = test.extend({ javaScriptEnabled: false });

for (const [slug, parent, source = '/'] of questionPages) {
  staticQuestionTest(`question page ${slug} is discoverable and its FAQ schema matches the page`, async ({ page, request }) => {
    const path = `/questions/${slug}/`;
    const url = `https://dayorecovery.tech${path}`;
    const [sitemap, llms, llmsFull] = await Promise.all([
      request.get('/sitemap.xml'),
      request.get('/llms.txt'),
      request.get('/llms-full.txt'),
    ]);
    expect(await sitemap.text()).toContain(`<loc>${url}</loc>`);
    expect(await llms.text()).toContain(`](${url})`);
    expect(await llmsFull.text()).toContain(`](${url})`);
    await page.goto(source);
    await expect(page.locator(`footer nav a[href="${path}"]`)).toBeVisible();

    await page.goto(path);
    const headline = page.getByRole('heading', { level: 1 });
    await expect(page.locator('h1 + p')).toBeVisible();
    const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
    const trail = graph.find((entry) => entry['@type'] === 'BreadcrumbList');
    await expect(breadcrumb.locator('li')).toHaveText(trail.itemListElement.map((item) => item.name));
    await expect(breadcrumb.locator('[aria-current="page"]')).toBeVisible();
    expect(await breadcrumb.evaluate((nav) => nav.scrollWidth <= nav.clientWidth)).toBe(true);
    const article = graph.find((entry) => entry['@type'] === 'Article');
    await expect(headline).toHaveText(article.headline);
    expect(article.author).toMatchObject({
      '@type': 'Person',
      '@id': 'https://dayorecovery.tech/#person',
      name: 'Ifedayo Idowu',
      url: 'https://dayorecovery.tech/about/',
    });
    const faq = graph.find((entry) => entry['@type'] === 'FAQPage').mainEntity;
    expect(faq.length).toBeGreaterThanOrEqual(4);
    expect(faq.length).toBeLessThanOrEqual(6);
    const items = page.locator('#faq details');
    await expect(items).toHaveCount(faq.length);
    for (const [index, entry] of faq.entries()) {
      const summary = items.nth(index).locator('summary');
      await expect(summary).toHaveText(entry.name);
      await summary.focus();
      await summary.press('Enter');
      const answer = items.nth(index).locator('p');
      await expect(answer).toBeVisible();
      await expect(answer).toHaveText(entry.acceptedAnswer.text);
    }
    await expect(page.locator(`main section :is(p, li) a[href="${parent}"]`)).toBeVisible();
    if (!['small-business-website-cost', 'hiring-a-devops-freelancer', 'missed-lead-follow-up-options'].includes(slug)) {
      await expect(page.locator('h1 + p')).toContainText('DAYO Revenue Recovery');
    }
  });
}

staticQuestionTest('first-party 1,356-answer ChatGPT & Gemini realtor study is discoverable with matching Dataset and FAQ schema', async ({ page, request }) => {
  const path = '/research/chatgpt-realtor-recommendations-2026/';
  const url = `https://dayorecovery.tech${path}`;
  const [sitemap, llms, llmsFull] = await Promise.all([
    request.get('/sitemap.xml'),
    request.get('/llms.txt'),
    request.get('/llms-full.txt'),
  ]);
  expect(await sitemap.text()).toContain(`<loc>${url}</loc>`);
  expect(await llms.text()).toContain(`](${url})`);
  expect(await llmsFull.text()).toContain(`](${url})`);

  await page.goto(path);
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  const article = graph.find((entry) => entry['@type'] === 'Article');
  const dataset = graph.find((entry) => entry['@type'] === 'Dataset');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(article.headline);
  expect(dataset.temporalCoverage).toBe('2026-12-11/2026-12-15');
  expect(article.author['@id']).toBe('https://dayorecovery.tech/#person');
  const faq = graph.find((entry) => entry['@type'] === 'FAQPage').mainEntity;
  await expect(page.locator('#faq details')).toHaveCount(faq.length);
  for (const [index, entry] of faq.entries()) {
    const summary = page.locator('#faq details').nth(index).locator('summary');
    await expect(summary).toHaveText(entry.name);
    await summary.focus();
    await summary.press('Enter');
    await expect(page.locator('#faq details').nth(index).locator('p')).toHaveText(entry.acceptedAnswer.text);
  }
});

test.describe('Cloudflare Pages routing', () => {
  // Vite preview is an SPA server, not the Pages edge. Run this suite against
  // `wrangler pages dev dist` to exercise Pages' real static routing rules.
  test.skip(process.env.E2E_PAGES_ROUTING !== '1', 'Requires the local Cloudflare Pages runtime');
  for (const host of ['www.dayorecovery.tech', 'ifedayo-idowu.pages.dev']) {
    test(`${host} redirects to the final canonical path in one hop`, async ({ request }) => {
      for (const [path, destination] of [
        ['/dayo?source=test', '/dayo/?source=test'],
        ['/pricing/index.html', '/pricing/'],
        ['/index.html', '/'],
        ['/not-a-page', '/not-a-page'],
        ['/share-image.png', '/share-image.png'],
        ['/api/contact', '/api/contact'],
      ]) {
        const response = await request.get(path, { headers: { Host: host }, maxRedirects: 0 });
        expect(response.status()).toBe(301);
        expect(response.headers().location).toBe(`https://dayorecovery.tech${destination}`);
      }
    });
  }

  test('the slashless pricing URL leads to its canonical page', async ({ request }) => {
    const response = await request.get('/pricing');
    expect(response.status()).toBe(200);
    expect(new URL(response.url()).pathname).toBe('/pricing/');
    expect(await response.text()).toContain('rel="canonical" href="https://dayorecovery.tech/pricing/"');
  });

  for (const path of ['/not-a-real-page-portfolio-check', '/case-studies/missing/']) {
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
