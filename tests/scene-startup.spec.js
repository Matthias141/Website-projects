import { expect, test } from '@playwright/test';

const sceneModule = /\/(?:src\/Scene\.jsx|assets\/Scene-[^/]+\.js)(?:\?.*)?$/;

async function mockFenceChecks(page, { delay, gpuMs = 0, cpuMs = 0 }) {
  await page.addInitScript(({ delay, gpuMs, cpuMs }) => {
    const now = performance.now.bind(performance);
    let frameTime = now();
    let ticking = false;
    let frameScheduled = false;
    let nextId = 0;
    let queued = new Map();
    performance.now = () => ticking ? frameTime : now();
    window.requestAnimationFrame = callback => {
      if (!frameScheduled) {
        frameScheduled = true;
        window.setTimeout(() => {
          const callbacks = queued;
          queued = new Map();
          frameScheduled = false;
          frameTime += delay;
          ticking = true;
          try {
            for (const run of callbacks.values()) run(frameTime);
          } finally {
            ticking = false;
          }
        }, delay);
      }
      queued.set(++nextId, callback);
      return nextId;
    };
    window.cancelAnimationFrame = id => queued.delete(id);
    const timestamps = new WeakMap();
    let drawDelayed = false;
    window.pendingFenceChecks = 0;
    window.completedFenceChecks = 0;
    const context = WebGL2RenderingContext.prototype;
    const originalFenceSync = context.fenceSync;
    context.fenceSync = function (...args) {
      const fence = originalFenceSync.apply(this, args);
      if (fence) timestamps.set(fence, performance.now());
      drawDelayed = false;
      return fence;
    };
    for (const draw of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      context[draw] = () => {
        if (!cpuMs || drawDelayed) return;
        drawDelayed = true;
        frameTime += cpuMs;
      };
    }
    context.clientWaitSync = function (fence) {
      if (performance.now() - timestamps.get(fence) < gpuMs) {
        window.pendingFenceChecks++;
        return this.TIMEOUT_EXPIRED;
      }
      window.completedFenceChecks++;
      return this.ALREADY_SIGNALED;
    };
  }, { delay, gpuMs, cpuMs });
}

function canvasDpr(canvas) {
  return canvas.evaluate(element => element.width / element.clientWidth);
}

test('ready fences observed beyond the slow budget reduce canvas resolution', async ({ page }) => {
  await mockFenceChecks(page, { delay: 55 });
  await page.goto('/');
  const canvas = page.locator('canvas[data-scene-ready]');
  await expect.poll(() => canvasDpr(canvas)).toBeCloseTo(0.5, 1);
});

test('repeated pending fences reduce canvas resolution', async ({ page }) => {
  await mockFenceChecks(page, { delay: 16, gpuMs: 100 });
  await page.goto('/');
  const canvas = page.locator('canvas[data-scene-ready]');
  await expect.poll(() => canvasDpr(canvas)).toBeCloseTo(0.5, 1);
});

test('a briefly pending fence does not prevent full canvas resolution', async ({ page }) => {
  await mockFenceChecks(page, { delay: 8, gpuMs: 10 });
  await page.goto('/');
  const canvas = page.locator('canvas[data-scene-ready]');
  await expect.poll(() => canvasDpr(canvas)).toBeGreaterThanOrEqual(0.99);
  expect(await page.evaluate(() => window.pendingFenceChecks)).toBeGreaterThan(0);
});

test('synchronous draw work reduces resolution even with ready fences', async ({ page }) => {
  await mockFenceChecks(page, { delay: 16, cpuMs: 55 });
  await page.goto('/');
  const canvas = page.locator('canvas[data-scene-ready]');
  await expect.poll(() => canvasDpr(canvas)).toBeCloseTo(0.5, 1);
});

test('CPU and GPU work that together exceed the fast budget do not promote resolution', async ({ page }) => {
  await mockFenceChecks(page, { delay: 6, cpuMs: 17, gpuMs: 18 });
  await page.goto('/');
  const canvas = page.locator('canvas[data-scene-ready]');
  await expect.poll(() => page.evaluate(() => window.completedFenceChecks)).toBeGreaterThanOrEqual(12);
  expect(await canvasDpr(canvas)).toBeCloseTo(0.75, 1);
});

test('the canvas follows repeated device pixel ratio changes', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Device metrics override requires Chromium CDP');
  await mockFenceChecks(page, { delay: 6 });
  const session = await page.context().newCDPSession(page);
  const setDpr = (deviceScaleFactor, width) => session.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: 900,
    deviceScaleFactor,
    mobile: false,
  });
  await setDpr(2, 1440);
  await page.goto('/');
  const canvas = page.locator('canvas[data-scene-ready]');
  await expect.poll(() => canvasDpr(canvas)).toBeCloseTo(2, 1);
  await setDpr(1, 1430);
  await expect.poll(() => canvasDpr(canvas)).toBeCloseTo(1, 1);
  await setDpr(1.5, 1420);
  await expect.poll(() => canvasDpr(canvas)).toBeCloseTo(1.5, 1);
});

test('the ready canvas fades in only when motion is allowed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto('/');
  const canvas = page.locator('.scene-canvas canvas');
  await expect(canvas).toHaveCSS('opacity', '0');
  await canvas.evaluate(element => element.setAttribute('data-scene-ready', ''));
  await expect(canvas).toHaveCSS('transition-property', 'opacity');
  await expect(canvas).toHaveCSS('transition-duration', '0.24s');
  await expect(canvas).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toHaveCSS('transition-property', 'all');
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
