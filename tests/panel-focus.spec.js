import { openScene } from './open-scene.js';
import { expect, test } from '@playwright/test';

test('a direct profile fragment reaches the reading section without opting into the scene', async ({ page }) => {
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto('/#profile');
  await expect(page.locator('#ui')).not.toBeAttached();
  await expect.poll(() => page.locator('#profile').evaluate((profile) => {
    const anchorInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    return Math.abs(profile.getBoundingClientRect().top - anchorInset);
  })).toBeLessThan(2);
});

test('keyboard focus skips closed panels and stays inside the open panel', async ({ page }, testInfo) => {
  // Bypass scene rendering and its splash screen for this DOM-only test.
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await openScene(page);
  await page.addStyleTag({ content: '#loader { display: none; }' });

  const triggers = page.locator('#panel-nav:visible, .mobile-nav.open');
  const menu = page.getByRole('button', { name: 'Menu' });
  for (const name of ['About', 'Contact']) {
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const soundToggle = page.getByRole('button', { name: 'Toggle ambient sound' });
    await soundToggle.focus();
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Tab');
      await expect(page.locator('.panel :focus')).toHaveCount(0);
    }

    const mobile = await menu.isVisible();
    if (mobile) await menu.click();
    const trigger = triggers.getByRole('link', { name });
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', { name });
    await expect(dialog.getByRole('link', { name: 'AbiaEats case study' })).toHaveAttribute('href', '/case-studies/abiaeats/');
    await expect(dialog.getByRole('link', { name: 'DevOps and CI/CD services' })).toHaveAttribute('href', '/services/devops-cicd/');
    await expect(dialog.getByRole('link', { name: 'Web design and development services' })).toHaveAttribute('href', '/services/web-design/');
    await expect(dialog.getByRole('link', { name: 'DAYO Revenue Recovery — missed-lead follow-up' })).toHaveAttribute('href', '/dayo/');
    if (name === 'About') await expect(dialog.getByRole('link', { name: 'Read my full profile' })).toHaveAttribute('href', '/about/');
    if (name === 'Contact') await expect(dialog.getByRole('link', { name: 'Email' })).toHaveAttribute('href', 'mailto:ifedayo@dayorecovery.tech');
    const closeButton = dialog.getByRole('button', { name: 'Close panel' });
    await expect(closeButton).toBeFocused();
    // Focusing a panel during its slide-in must not scroll the scene's
    // clipping container and reveal neighboring closed panels on mobile.
    await expect.poll(() => page.locator('#root').evaluate((root) => root.scrollLeft)).toBe(0);
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('link', { name: 'Cloud CI/CD case study' })).toBeFocused();
    await page.screenshot({ path: testInfo.outputPath(`${name.toLowerCase()}-link-focus.png`), animations: 'disabled' });
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('link').last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(closeButton).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    if (mobile) {
      await expect(menu).toBeFocused();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
    } else {
      await expect(trigger).toBeFocused();
    }
  }
});

test('skip to navigation lands on the visible controls without tabbing into a closed menu', async ({ page }) => {
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await openScene(page);
  const skip = page.getByRole('link', { name: 'Skip to navigation' });
  await skip.press('Enter');
  await expect(page.locator('#portfolio-navigation')).toBeFocused();

  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) {
    await expect(page.locator('#mobile-panel-nav').getByRole('link')).toHaveCount(0);
    await page.getByRole('button', { name: 'Toggle ambient sound' }).focus();
    await page.keyboard.press('Tab');
    await expect(menu).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'See the AI visibility service' })).toBeFocused();
  } else {
    await page.keyboard.press('Tab');
    await expect(page.locator('#panel-nav').getByRole('link', { name: 'About' })).toBeFocused();
  }
});

test('the named 3D scene region scrolls with the keyboard', async ({ page }) => {
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await openScene(page);
  const scene = page.getByRole('region', { name: '3D scene scroll area' });
  await scene.focus();
  await expect(scene).toBeFocused();
  const initialScroll = await scene.evaluate(el => el.scrollTop);
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => scene.evaluate(el => el.scrollTop)).toBeGreaterThan(initialScroll);
});
