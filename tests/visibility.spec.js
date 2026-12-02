import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('the portfolio identifies Ifedayo and his services without JavaScript', async ({ page }) => {
  await page.goto('/');

  const profile = page.getByRole('main');
  await expect(profile.getByRole('heading', { level: 1, name: 'Ifedayo Idowu' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow-y', 'auto');
  await expect(profile).toContainText('DevOps engineer, web developer, and founder of DAYO');
  await expect(profile).toContainText('follow up with missed leads and inquiries');
  await expect(profile.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/Matthias141');
  await expect(profile.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/ifedayo-idowu-a18056149');
  await expect(profile.getByRole('link', { name: 'X', exact: true })).toHaveAttribute('href', 'https://x.com/Raw_Chrome');
});
