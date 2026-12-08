import { test, expect } from '@playwright/test';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const previewRoot = fileURLToPath(new URL('../demos/rosie-beachwood/', import.meta.url));
let server;
let url;

test.beforeAll(async () => {
  url = process.env.BEACHWOOD_DEMO_URL;
  if (!url) {
    server = await createServer({
      root: previewRoot,
      configFile: false,
      appType: 'mpa',
      server: { host: '127.0.0.1', port: 0 },
    });
    await server.listen();
    url = `http://127.0.0.1:${server.httpServer.address().port}`;
  }
});

test.afterAll(async () => {
  await server?.close();
});

test('seller page references the verified listing and answer-engine preview', async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole('heading', { name: 'A clearer way to reach Lake Harmony sellers.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'See the original listing and photos' })).toHaveAttribute('href', /^https:\/\/poconorose\.com\/properties\/12-beachwood-court-/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(schema['@graph'].map(entry => entry['@type'])).toEqual(['RealEstateAgent', 'SingleFamilyResidence', 'FAQPage']);

  await page.getByRole('link', { name: 'AI discoverability' }).click();
  await expect(page.getByRole('heading', { name: 'Make it easy for AI tools to connect you to Lake Harmony.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What an answer engine could responsibly say' })).toBeVisible();
  const reference = page.getByRole('link', { name: 'llms.txt-style reference' });
  await expect(reference).toBeVisible();
  const llms = await page.request.get(new URL(await reference.getAttribute('href'), page.url()).href);
  expect(llms.ok()).toBe(true);
  expect(await llms.text()).toContain('12 Beachwood Court in Lake Harmony, PA 18624');

  await page.getByRole('link', { name: 'See the dated evidence.' }).click();
  await expect(page.getByRole('heading', { name: 'Your local proof is real. AI tools aren’t connecting it to you.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'ChatGPT understands what sellers need — but recommends other agents.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Gemini describes the same market — without naming you.' })).toBeVisible();
  await expect(page.getByAltText('Signed-out ChatGPT answer recommending other Lake Harmony agents')).toBeVisible();
});

test('an inquiry moves from the seller form into follow-up and the 30-day report', async ({ page }) => {
  await page.goto(url);
  await page.getByRole('link', { name: 'View inquiry flow' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Jamie Example');
  await page.getByLabel('Email', { exact: true }).fill('jamie@example.com');
  await page.getByLabel('Property address').fill('123 Fictional Lane');
  await page.getByLabel('Selling timeline').selectOption('Within 3 months');
  await page.getByLabel('Property type').selectOption('Short-term rental or investment property');
  await page.getByLabel('How did you hear about Rosie?').selectOption('Other');
  await page.getByLabel('What would help most?').fill('Understand rental potential and what to fix before listing.');
  await page.getByRole('button', { name: 'Save preview inquiry' }).click();
  await expect(page.getByRole('status')).toHaveText('Preview inquiry saved in this browser. Nothing was sent.');

  await page.getByRole('link', { name: 'View your inquiry in the dashboard' }).click();
  await expect(page.getByRole('heading', { name: '30-day report preview' })).toBeVisible();
  const queue = page.getByRole('region', { name: 'Inquiry queue' });
  const summary = queue.locator('summary').filter({ hasText: 'Jamie Example' });
  await expect(summary).toContainText('Preview inquiry · Other');
  await expect(summary).toContainText('Due today');
  await expect(page.locator('#inquiry-count')).toHaveText('6');
  await expect(page.locator('#response-time')).toHaveText('1 hr 30 min');
  await expect(page.locator('#conversion-rate')).toHaveText('17%');
  await expect(page.locator('#source-list li').filter({ hasText: 'Other' })).toContainText('1');
  await expect(queue.getByText('3 due or overdue')).toBeVisible();

  await summary.press('Enter');
  const inquiry = queue.locator('details').filter({ has: page.locator('summary').filter({ hasText: 'Jamie Example' }) });
  await expect(inquiry.getByText('123 Fictional Lane')).toBeVisible();
  await expect(inquiry.getByText('Short-term rental or investment property')).toBeVisible();
  await expect(inquiry.getByText('Understand rental potential and what to fix before listing.')).toBeVisible();
  const status = inquiry.getByRole('combobox', { name: 'Status', exact: true });
  await status.selectOption('Replied');
  await inquiry.getByLabel('Next follow-up').fill('2099-06-15');
  await inquiry.getByRole('button', { name: 'Save follow-up' }).click();
  await expect(inquiry.getByRole('status')).toHaveText('Follow-up saved. No message was sent.');
  await expect(summary).toContainText('Due Jun 15, 2099');
  await expect(page.locator('#response-time')).toHaveText('1 hr 12 min');

  await status.selectOption('Listing signed');
  await inquiry.getByRole('button', { name: 'Save follow-up' }).click();
  await expect(inquiry.getByRole('status')).toHaveText('Status saved. No follow-up needed for this inquiry.');
  await expect(inquiry.getByLabel('Next follow-up')).toHaveValue('');
  await expect(page.locator('#conversion-rate')).toHaveText('33%');
  await expect(queue.getByText('2 due or overdue')).toBeVisible();
  await page.reload();
  await expect(summary).toContainText('Listing signed');
  await expect(summary).not.toContainText('Due today');
  await expect(page.locator('#signed-count')).toHaveText('2');
});

test('invalid follow-up dates cannot be saved and do not break the queue on reload', async ({ page }) => {
  await page.goto(new URL('/dashboard.html', url).href);
  const inquiry = page.locator('#inquiry-list details').filter({ hasText: 'Morgan Ellis' });
  const summary = inquiry.locator('summary');
  await summary.click();
  const due = inquiry.getByLabel('Next follow-up');
  await due.evaluate(input => { input.value = '20260-06-15'; });
  await expect(due).toHaveValue('20260-06-15');
  await inquiry.getByRole('button', { name: 'Save follow-up' }).click();
  await expect(inquiry.getByRole('status')).toHaveText('Enter a valid follow-up date with a four-digit year.');
  await page.reload();
  await expect(summary).toContainText('Overdue');

  await page.evaluate(() => {
    const key = 'beachwood-preview-inquiries-v1';
    const records = JSON.parse(localStorage.getItem(key));
    records[0].due = '20260-06-15';
    records[3].due = '2000-02-30';
    localStorage.setItem(key, JSON.stringify(records));
  });
  await page.reload();
  await expect(page.locator('#inquiry-list details')).toHaveCount(5);
  await expect(page.locator('#due-count')).toHaveText('0 due or overdue');
  await summary.click();
  await expect(due).toHaveValue('');
});

test('closing an inquiry reports that its follow-up is not needed', async ({ page }) => {
  await page.goto(new URL('/dashboard.html', url).href);
  const inquiry = page.locator('#inquiry-list details').filter({ hasText: 'Morgan Ellis' });
  await inquiry.locator('summary').click();
  await inquiry.getByRole('combobox', { name: 'Status', exact: true }).selectOption('Closed');
  const due = inquiry.getByLabel('Next follow-up');
  await expect(due).not.toHaveValue('');
  await inquiry.getByRole('button', { name: 'Save follow-up' }).click();
  await expect(inquiry.getByRole('status')).toHaveText('Status saved. No follow-up needed for this inquiry.');
  await expect(due).toHaveValue('');
});
