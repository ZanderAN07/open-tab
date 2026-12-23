import { test, expect } from '@playwright/test';

test.use({
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
  viewport: { width: 390, height: 844 },
});

test('portrait controls, playback and rotation share the same player', async ({ page }) => {
  const id = (name: string) => page.getByTestId(name);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto('/?lang=en');
  await expect(id('play-pause-button')).toBeEnabled();
  const shell = page.locator('[data-mobile-portrait=true]');
  await expect(shell).toBeVisible();
  await expect(id('onboarding-hint-bar')).toHaveCount(0);
  await expect(id('current-song-title')).toHaveText('All Along the Watchtower');
  expect(await id('current-song-title').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await id('practice-trigger').tap();
  await id('speed-preset-75').tap();
  await id('metronome-toggle-button').tap();
  await page.touchscreen.tap(16, 20);
  await expect(id('speed-readout')).toContainText('0.75');
  await expect(id('practice-trigger').locator('i')).toBeVisible();
  await page.locator('.focus-practice').tap();
  await expect(id('mobile-bottom-nav')).toBeHidden();
  await page.locator('.focus-practice').tap();
  await expect(id('mobile-bottom-nav')).toBeVisible();
  await page.locator('.stage-skip').tap();
  await id('play-pause-button').tap();
  await expect(id('mobile-bottom-nav')).toBeHidden();
  const time = async () => Number(await id('timeline-scrubber').getAttribute('aria-valuenow'));
  await expect.poll(time).toBeGreaterThan(10000);
  const start = await time();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(shell).toHaveCount(0);
  await expect.poll(time).toBeGreaterThan(start);
  const rotated = await time();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(shell).toBeVisible();
  await expect(id('play-pause-button')).toHaveAttribute('aria-label', 'Pause');
  await expect.poll(time).toBeGreaterThan(rotated);
  await id('play-pause-button').tap();
  await id('view-options').tap();
  await expect(id('zoom-readout')).toHaveText('85%');
  await id('zoom-in-button').tap();
  await id('portrait-mode').selectOption('standard');
  await expect(shell).toHaveCount(0);
  await page.reload();
  await expect(id('play-pause-button')).toBeEnabled();
  await expect(shell).toHaveCount(0);
  await id('view-options').tap();
  await id('portrait-mode').selectOption('auto');
  await expect(shell).toBeVisible();
  await id('view-options').tap();
  await expect(id('zoom-readout')).toHaveText('95%');
  expect(errors).toEqual([]);
});
