import { expect, test } from '@playwright/test';

test('Play from discovery and switch instruments with the keyboard', async ({ page }) => {
  const id = (name: string) => page.getByTestId(name);
  await page.goto('/');
  await expect(id('play-pause-button')).toBeEnabled();
  await id('nav-home').click();
  await expect(page.locator('.home-books img')).toHaveCount(3);
  await id('home-continue-button').click();
  await expect(id('play-pause-button')).toHaveAttribute('aria-label', 'Pause');
  await id('play-pause-button').click();
  const original = await id('track-picker').innerText();
  await id('track-picker').click();
  await expect(page.locator('#track-list [aria-selected=true]').first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(id('topbar-track-select')).toHaveValue('1');
  await id('topbar-track-select').selectOption('0');
  await expect(id('track-picker')).toHaveText(original, { useInnerText: true });
  await id('nav-library').click();
  await id('library-page-search').fill('Stairway');
  await page.getByRole('button', { name: 'Play Stairway to Heaven', exact: true }).first().click();
  await expect(id('current-song-title')).toContainText(/Stairway/i);
  await expect(id('play-pause-button')).toHaveAttribute('aria-label', 'Pause');
});

test('Book Study retains reading height and loops a lesson passage on mobile', async ({ page }) => {
  const id = (name: string) => page.getByTestId(name);
  await page.goto('/');
  await expect(id('play-pause-button')).toBeEnabled();
  await id('stave-mode-tab').click();
  await id('nav-books').click();
  await id('open-book-heavy-metal-rhythm-2').click();
  await id('book-exercise-row-ch07-01-e-shape-major-minor-barre').click();
  await expect(id('current-song-title')).toContainText('E-Shape');
  await expect(id('notation-scroll-container')).toBeVisible();
  await expect
    .poll(() => id('notation-scroll-container').evaluate((el) => el.clientHeight))
    .toBeGreaterThanOrEqual(773);
  await id('view-options').click();
  await expect(id('theme-toggle-button')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(id('theme-toggle-button')).toBeHidden();
  await expect(id('lesson-guide-panel')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await id('mobile-book-tab-lesson').click();
  await id('mobile-book-lesson-pane').locator('.lesson-bars').first().click();
  await expect(id('notation-scroll-container')).toBeVisible();
  await expect(id('timeline-loop-indicator')).toBeVisible();
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [844, 390],
  ] as const) {
    await page.setViewportSize({ width, height });
    await id(width === 390 ? 'practice-trigger' : 'loop-options').click();
    await expect(id('loop-start-bar')).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Escape');
    for (const name of ['top-bar', 'transport-bar', 'mobile-book-switcher']) {
      expect(await id(name).evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(
        1,
      );
    }
  }
});
