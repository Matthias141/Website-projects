import { expect, test } from '@playwright/test';

const path = '/tools/callback-booking-rate/';

test('booking rate uses distinct requests and clears stale results', async ({ page }) => {
  await page.goto(path);
  const requests = page.getByLabel('Unique requests');
  const booked = page.getByLabel('Requests with a booking');
  const result = page.locator('output');
  await requests.fill('5');
  await booked.fill('2');
  await expect(result).toContainText('40%');
  await expect(result).toContainText('3 without a confirmed booking');
  await expect(result).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await booked.fill('6');
  await expect(result).toContainText('cannot exceed');
  await expect(result).not.toContainText('%');
  await booked.fill('0');
  await expect(result).toContainText('0%');
  await requests.fill('0');
  await expect(result).toContainText('at least one');
  for (const value of ['-1', '1.5', '2e5', '9007199254740992']) {
    await requests.fill(value);
    await expect(result).toContainText('whole numbers');
  }
  await requests.fill('3');
  await booked.fill('1');
  await expect(result).toContainText('33.3%');
  await booked.clear();
  await expect(result).not.toContainText('%');
});

test.describe('static callback resources', () => {
  test.use({ javaScriptEnabled: false });

  test('the formula, sheet and booking guide are reachable without scripts', async ({ page, request }) => {
    for (const catalog of ['/llms.txt', '/llms-full.txt']) {
      const response = await request.get(catalog);
      expect(await response.text()).toContain(`](https://dayorecovery.tech${path})`);
    }
    await page.goto('/');
    await page.locator(`footer nav a[href="${path}"]`).click();
    await expect(page.locator('#calculator')).toBeHidden();
    await expect(page.getByText('2 ÷ 5 × 100 = 40%')).toBeVisible();
    const link = page.getByRole('link', { name: 'Download the CSV template' });
    await expect(link).toHaveAttribute('download', '');
    const csv = await request.get(await link.evaluate(anchor => anchor.href));
    expect(csv.status()).toBe(200);
    expect((await csv.text()).trim().split(',')).toEqual(expect.arrayContaining([
      'Request ID', 'Owner', 'Opted out at', 'Booking ID', 'Confirmed at', 'Canceled at', 'Paid at',
    ]));
    await page.getByRole('link', { name: 'how to match callbacks to confirmed jobs' }).click();
    await expect(page).toHaveURL(/\/questions\/track-callbacks-to-booked-jobs\/$/);
  });
});
