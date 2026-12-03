import { expect, test } from '@playwright/test';

const sceneModule = /\/(?:src\/Scene\.jsx|assets\/Scene-[^/]+\.js)(?:\?.*)?$/;

async function mockFenceChecks(page, { delay, firstCheckPending = false }) {
  await page.addInitScript(({ delay, firstCheckPending }) => {
    window.requestAnimationFrame = callback => window.setTimeout(() => callback(performance.now()), delay);
    window.cancelAnimationFrame = window.clearTimeout.bind(window);
    const pending = new WeakSet();
    WebGL2RenderingContext.prototype.clientWaitSync = function (fence) {
      if (firstCheckPending && !pending.has(fence)) {
        pending.add(fence);
        return this.TIMEOUT_EXPIRED;
      }
      return this.ALREADY_SIGNALED;
    };
  }, { delay, firstCheckPending });
}

function canvasDpr(canvas) {
  return canvas.evaluate(element => element.width / element.clientWidth);
}

test('delayed animation callbacks do not degrade a GPU whose fences are ready', async ({ page }) => {
  await mockFenceChecks(page, { delay: 55 });
  await page.goto('/');
  const canvas = page.locator('canvas[data-scene-ready]');
  await expect.poll(() => canvasDpr(canvas)).toBeGreaterThanOrEqual(0.99);
});

test('repeated pending fences reduce canvas resolution', async ({ page }) => {
  await mockFenceChecks(page, { delay: 16, firstCheckPending: true });
  await page.goto('/');
  const canvas = page.locator('canvas[data-scene-ready]');
  await expect.poll(() => canvasDpr(canvas)).toBeCloseTo(0.5, 1);
});

test('navigation works before the scene is loaded', async ({ page }) => {
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  let requested;
  let release;
  const sceneRequested = new Promise(resolve => { requested = resolve; });
  const sceneReleased = new Promise(resolve => { release = resolve; });
  await page.route(sceneModule, async route => {
    requested();
    await sceneReleased;
    await route.continue();
  });

  await page.goto('/');
  try {
    await sceneRequested;
    await expect(page.locator('canvas')).toHaveCount(0);
    const skip = page.getByRole('link', { name: 'Skip to navigation' });
    await skip.press('Enter');
    await expect(page.locator('#portfolio-navigation')).toBeFocused();
  } finally {
    release();
  }

  await expect(page.getByRole('region', { name: '3D scene scroll area' })).toBeAttached();
});

test('the reading path remains usable if the scene code is unavailable', async ({ page }) => {
  await page.route(sceneModule, route => route.abort());
  await Promise.all([
    page.waitForEvent('requestfailed', { predicate: request => sceneModule.test(request.url()) }),
    page.goto('/'),
  ]);
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('link', { name: 'Services & case studies' }).click();
  await expect(page).toHaveURL(/#profile$/);
  await expect(page.getByRole('heading', { name: 'Ifedayo Idowu' })).toBeInViewport();
});
