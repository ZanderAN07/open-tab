import { test, expect, type Page } from '@playwright/test';
// Use Chromium's clocked null sink so a missing OS output device cannot freeze
// the Web Audio graph. Input still runs through a MediaStream and the worklet.
test.use({ launchOptions: { args: ['--disable-audio-output'] } });

const score = 'public/books/heavy-metal-lead-1/exercises/ch01-01-minor-pentatonic-box1.gp';
function errors(page: Page) {
  const failures: string[] = [];
  page.on('pageerror', (e) => failures.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push(m.text());
  });
  return failures;
}

test('Play Along persists setup, localizes and handles denied input', async ({ page }) => {
  const failures = errors(page);
  const id = (s: string) => page.getByTestId(s);
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException('Access denied', 'NotAllowedError');
    };
  });
  await page.goto('/');
  await id('live-trigger').click();
  await id('live-channel').selectOption('2');
  await id('live-mode').selectOption('wait');
  await id('live-inputLatencyMs').press('Home');
  await id('live-inputLatencyMs').press('ArrowRight');
  await page.reload();
  await id('live-trigger').click();
  await expect(id('live-mode')).toHaveValue('wait');
  await expect(id('live-channel')).toHaveValue('2');
  await expect(id('live-inputLatencyMs')).toHaveValue('1');
  await expect(id('live-enable')).not.toBeChecked();
  await id('live-enable').click();
  await expect(id('live-error')).toContainText('microphone');
  await page.keyboard.press('Escape');
  await id('language-toggle-button').click();
  await id('live-trigger').click();
  await expect(id('live-setup')).toContainText('接入跟弹');
  await expect(id('live-error')).toContainText('麦克风');
  expect(failures).toEqual([]);
});

async function setup(page: Page) {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const ctx = new AudioContext();
      await ctx.resume();
      const output = ctx.createMediaStreamDestination(),
        stereo = ctx.createChannelMerger(2);
      stereo.connect(output);
      // Supply PCM only. The application runs its actual splitter, worklet and scorer.
      Object.assign(window, {
        pluck: (frequency: number, channel: number) => {
          const osc = ctx.createOscillator(),
            gain = ctx.createGain();
          gain.gain.value = 0.22;
          osc.frequency.value = frequency;
          osc.connect(gain).connect(stereo, 0, channel);
          osc.start();
          osc.stop(ctx.currentTime + 0.24);
        },
      });
      return output.stream;
    };
  });
  await page.goto('/');
  const id = (s: string) => page.getByTestId(s);
  await expect(id('play-pause-button')).toBeEnabled();
  await id('file-upload-input').setInputFiles(score);
  await expect(id('current-song-title')).toContainText(/Pentatonic/i);
  await expect(id('play-pause-button')).toBeEnabled();
  await id('live-trigger').click();
  await id('live-channel').selectOption('2');
}
test('Wait mode holds on silence, channel 1 and a wrong note, then advances on real A2 PCM on input 2', async ({
  page,
}) => {
  const failures = errors(page);
  await setup(page);
  const id = (s: string) => page.getByTestId(s);
  const pick = (hz: number, ch = 1) =>
    page.evaluate(
      ([h, c]) => (window as Window & { pluck: (a: number, b: number) => void }).pluck(h!, c!),
      [hz, ch],
    );
  await id('live-mode').selectOption('wait');
  await id('live-enable').click();
  await expect(id('live-chip')).toBeVisible();
  await page.keyboard.press('Escape');
  await id('play-pause-button').click();
  await expect(id('live-chip')).toContainText('Aim for A2');
  await pick(110, 0);
  await page.waitForTimeout(380);
  await expect(id('live-chip')).toContainText('Aim for A2');
  await pick(146.83);
  await expect(id('live-chip')).toContainText('D3');
  await page.waitForTimeout(280);
  await expect(id('live-chip')).toContainText('Aim for A2');
  await pick(110);
  await expect(id('live-chip')).toContainText('Aim for C3');
  await id('stop-button').click();
  await expect(id('live-chip')).not.toContainText('Aim for');
  await id('live-trigger').click();
  await id('live-enable').click();
  await expect(id('live-chip')).toHaveCount(0);
  expect(failures).toEqual([]);
});
test('silence over an A–B loop scores zero and allows retrying the hardest bar', async ({
  page,
}) => {
  const failures = errors(page);
  await setup(page);
  const id = (s: string) => page.getByTestId(s);
  await id('live-enable').click();
  await expect(id('live-chip')).toBeVisible();
  await page.keyboard.press('Escape');
  await id('bar-readout').click();
  await id('play-pause-button').click();
  await expect(id('live-summary')).toBeVisible();
  await expect(id('live-summary').locator('strong')).toHaveText('0%');
  await id('live-summary').locator('.live-loop').click();
  await expect(id('timeline-loop-indicator')).toBeVisible();
  await id('stop-button').click();
  expect(failures).toEqual([]);
});
