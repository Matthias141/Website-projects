import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

const useCases = [
  ['realtors', 'Give buyers a place to request a showing', 'web-3d-portfolio', [
    /ChatGPT or Gemini.*standalone listing page/,
    /showing request.*assigned agent.*reply and follow up/,
    /showings your team confirms.*closes on a property/,
  ], 'What happens to a showing request?', 'Follow Up Boss', '#showing-to-close', 'links the confirmed transaction to the original request'],
  ['home-services', 'Follow up on missed calls and estimates', 'abiaeats', [
    /local search and AI assistants.*service landing page.*same team/,
    /missed calls.*office or dispatcher.*open estimate/,
    /office confirms it.*team verifies the outcome/,
  ], 'What happens to a missed call or open estimate?', 'Jobber, Housecall Pro, or ServiceTitan', '#inquiry-channels', 'Facebook Messenger'],
  ['auto-repair', 'Follow up on missed calls at your repair shop', 'devops-cicd', [
    /local search and AI assistants.*service landing page.*same advisor/,
    /missed call.*declined work.*repair order/,
    /shop confirms a completed repair order.*amount is verified/,
  ], 'What happens to a missed call or declined repair?', 'Tekmetric or Shopmonkey', '#callback-queue', 'Declined Service Reminder'],
];

for (const [slug, heading, study, workflow, walkthroughHeading, software, guide, guideText] of useCases) {
  test(`DAYO ${slug} is readable and cross-linked without JavaScript`, async ({ page, request }) => {
    const path = `/dayo/${slug}/`;
    const caseStudy = `/case-studies/${study}/`;
    const canonical = `https://dayorecovery.tech${path}`;

    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.getByRole('heading', { name: 'How DAYO works' })).toBeVisible();
    await expect(page.locator('#how-it-works > .steps > li')).toHaveText(workflow);
    const walkthrough = page.locator('#inquiry-workflow');
    await expect(walkthrough.getByRole('heading', { level: 2 })).toHaveText(walkthroughHeading);
    await expect(walkthrough.getByRole('listitem').locator('p')).toHaveText([
      /record|log/i,
      /notif(y|ication).*check what/i,
      /permission.*(?:no reply|no one has replied|hasn’t replied)/i,
      /stop routine.*(?:opts? out|opt-out)/i,
      /show.*confirmed/i,
    ]);
    await expect(walkthrough.getByRole('heading', { name: 'What goes into the weekly report?' })).toBeVisible();
    await expect(walkthrough.getByRole('listitem').nth(1)).toContainText(software);
    await expect(page.locator(guide)).toBeVisible();
    await expect(page.locator(guide)).toContainText(guideText);
    await expect(page.getByRole('link', { name: 'Book a call' })).toHaveAttribute('href', /^mailto:/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
    await expect(page.locator('main section p a[href="/dayo/"]')).toBeVisible();
    await expect(page.locator('main section a[href^="/case-studies/"], main section a[href^="/questions/"]')).toHaveCount(0);

    const { '@graph': schema } = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    const service = schema.find((entry) => entry['@type'] === 'Service');
    expect(service.url).toBe(canonical);
    const breadcrumbs = schema.find((entry) => entry['@type'] === 'BreadcrumbList');
    expect(breadcrumbs.itemListElement.map((entry) => entry.item)).toEqual([
      'https://dayorecovery.tech/',
      'https://dayorecovery.tech/dayo/',
      canonical,
    ]);
    const questions = schema.find((entry) => entry['@type'] === 'FAQPage').mainEntity;
    const summaries = page.locator('#faq summary');
    await expect(summaries).toHaveText(questions.map((question) => question.name));
    await expect(page.locator('#faq details p')).toHaveText(questions.map((question) => question.acceptedAnswer.text));
    const firstAnswer = page.locator('#faq details p').first();
    await expect(firstAnswer).toBeHidden();
    await summaries.first().focus();
    await summaries.first().press('Enter');
    await expect(firstAnswer).toBeVisible();

    for (const index of ['/sitemap.xml', '/llms.txt']) {
      expect(await (await request.get(index)).text()).toContain(canonical);
    }
    await page.goto('/dayo/');
    await expect(page.locator(`main section p a[href="${path}"]`)).toBeVisible();

    await page.goto(caseStudy);
    const serviceSlug = study === 'devops-cicd' ? 'devops-cicd' : 'web-design';
    await expect(page.locator(`main section p a[href="/services/${serviceSlug}/"]`)).toBeVisible();
  });
}
