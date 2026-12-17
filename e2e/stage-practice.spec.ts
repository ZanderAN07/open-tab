import { test, expect } from '@playwright/test';

test('Stage scrubs, keeps one notation host and restores the selected view', async ({ page }) => {
  const id = (name: string) => page.getByTestId(name);
  await page.goto('/');
  const stage = page.locator('.stage-neck');
  await expect(stage).toBeVisible();
  const rail = id('timeline-scrubber');
  await expect(id('play-pause-button')).toBeEnabled();
  let box = (await rail.boundingBox())!;
  const at = (x: number) => page.mouse.move(box.x + box.width * x, box.y + box.height / 2);
  const time = async () => Number(await rail.getAttribute('aria-valuenow'));
  await at(0.1);
  await page.mouse.down();
  await at(0.4);
  await page.mouse.up();
  await expect.poll(time).toBeGreaterThan(96000);
  expect(await time()).toBeLessThan(98000);
  await page.keyboard.press('[');
  await at(0.55);
  await page.mouse.down();
  await page.mouse.up();
  await expect.poll(time).toBeGreaterThan(132000);
  await page.keyboard.press(']');
  const band = id('timeline-loop-indicator');
  await expect(band).toBeVisible();
  box = (await rail.boundingBox())!;
  const a = (await band.locator('[data-edge=a]').boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + 6);
  await page.mouse.down();
  await at(0.45);
  await page.mouse.up();
  await expect
    .poll(async () => Math.round(((await band.boundingBox())!.width / box.width) * 100))
    .toBe(10);
  await id('clear-loop-button').click();
  const host = await id('alphatab-surface').elementHandle();
  const start = await time();
  await id('play-pause-button').click();
  for (const view of ['tab', 'score', 'scoreTab']) {
    await id('stave-mode-' + view).click();
    await expect(id('alphatab-surface').locator('svg').first()).toBeVisible();
    await expect(id('play-pause-button')).toHaveAttribute('aria-label', 'Pause');
  }
  await page.keyboard.press('s');
  await expect(stage).toBeVisible();
  await page.keyboard.press('f');
  await expect(page.locator('.stage-hud')).toBeVisible();
  await expect(id('transport-bar')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(id('transport-bar')).toBeVisible();
  await expect.poll(time).toBeGreaterThan(start);
  expect(await time()).toBeLessThan(start + 15000);
  expect(await host!.evaluate((node) => node.isConnected)).toBe(true);
  await id('play-pause-button').click();
  await id('stave-mode-tab').click();
  await page.reload();
  await expect(id('stave-mode-tab')).toHaveAttribute('aria-pressed', 'true');
  await expect(id('alphatab-surface').locator('svg').first()).toBeVisible();
});

test('trainer ignores a backward seek and pauses at A for a rest', async ({ page }) => {
  const id = (name: string) => page.getByTestId(name);
  await page.goto('/');
  await expect(id('play-pause-button')).toBeEnabled();
  await id('loop-options').click();
  await id('loop-start-bar').fill('2');
  await id('loop-end-bar').fill('2');
  await id('apply-bar-loop-button').click();
  await id('practice-trigger').click();
  const panel = id('progressive-speed-trainer');
  for (const [key, value] of [
    ['Start BPM', '100'],
    ['Target BPM', '112'],
    ['Step (+BPM)', '12'],
    ['Reps / Level', '1'],
    ['Rest (seconds)', '2'],
  ] as const)
    await panel.getByLabel(key).fill(value);
  await id('trainer-toggle-button').click();
  const strip = page.locator('.training');
  await expect(strip).toContainText('Level 1/2');
  await page.waitForTimeout(550);
  await id('restart-button').click();
  await expect(strip).toContainText('Level 1/2');
  await expect(strip).toContainText('Rest');
  await expect(id('play-pause-button')).toHaveAttribute('aria-label', 'Play');
  await expect(strip).toContainText('Level 2/2');
  await expect(id('play-pause-button')).toHaveAttribute('aria-label', 'Pause');
  await expect(strip).toContainText('Training complete');
});
