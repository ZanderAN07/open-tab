import { expect, test } from '@playwright/test';

// Emerald Groove is eight 4/4 bars at 112 BPM. Compare the actual backing
// element to Stage's rendered progress, independently of the engine store.
const barMs = 240000 / 112;
for (const mode of ['original', 'mix']) {
  test(`Stage follows ${mode} through speed changes and trainer loops`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        if (this instanceof HTMLAudioElement && this.src.startsWith('blob:')) {
          Object.assign(window, { backing: this });
        }
        return play.call(this);
      };
    });
    const id = (name: string) => page.getByTestId(name);
    await page.goto('/');
    await id('audio-studio-trigger').click();
    await id('load-original-audio-demo-btn').click();
    await expect(id('current-song-title')).toContainText('Emerald Groove');
    await id('audio-mode-' + mode).click();
    await expect(id('play-pause-button')).toBeEnabled();
    // Confirm the demo has real signal in every bar, not just a valid duration.
    await expect
      .poll(() =>
        page.locator('.seek-strip canvas').evaluate((canvas: HTMLCanvasElement) => {
          const ctx = canvas.getContext('2d')!;
          const width = canvas.width / 8;
          return Array.from({ length: 8 }, (_, i) =>
            ctx.getImageData(i * width, 0, width, canvas.height).data.some((v) => v > 0),
          ).every(Boolean);
        }),
      )
      .toBe(true);
    await id('loop-options').click();
    await id('loop-start-bar').fill('2');
    await id('loop-end-bar').fill('2');
    await id('apply-bar-loop-button').click();
    await expect(id('loop-toggle-button')).toHaveAttribute('aria-pressed', 'true');
    await id('toggle-stage').click();
    const hud = page.locator('.stage-hud');
    const speed = hud.getByLabel('Playback speed');
    const checkSync = async (rate: number) => {
      await expect
        .poll(
          async () =>
            page.evaluate(
              ({ rate, barMs }) => {
                const audio = (window as Window & { backing?: HTMLAudioElement }).backing;
                const progress = document.querySelector<HTMLElement>('.stage-progress div');
                if (!audio || !progress || audio.paused || audio.seeking || audio.playbackRate !== rate)
                  return false;
                const stageMs = new DOMMatrix(getComputedStyle(progress).transform).a * 8 * barMs;
                const mediaMs = audio.currentTime * 1000;
                return stageMs > barMs + 200 && stageMs < 2 * barMs && Math.abs(stageMs - mediaMs) < 100;
              },
              { rate, barMs },
            ),
          { intervals: [80, 120, 150], timeout: 7000 },
        )
        .toBe(true);
    };
    await speed.selectOption('0.5');
    await hud.getByLabel('Play', { exact: true }).click();
    await checkSync(0.5);
    await speed.selectOption('1.5');
    await checkSync(1.5);
    await page.mouse.move(700, 300); // Reveal the idle HUD before clicking.
    await hud.getByLabel('Pause', { exact: true }).click();
    await page.keyboard.press('Escape');
    await id('practice-trigger').click();
    const trainer = id('progressive-speed-trainer');
    await trainer.getByLabel('Start BPM').fill('84');
    await trainer.getByLabel('Target BPM').fill('112');
    await trainer.getByLabel('Step (+BPM)').fill('28');
    await trainer.getByLabel('Reps / Level').fill('1');
    await id('trainer-toggle-button').click();
    await id('toggle-stage').click();
    await expect(speed).toHaveValue('0.75');
    await checkSync(0.75);
    await expect(speed).toHaveValue('1', { timeout: 6000 });
    await checkSync(1);
    await page.keyboard.press('Escape');
    await expect(id('trainer-toggle-button')).toContainText(/Start/i, { timeout: 6000 });
    await checkSync(1);
    expect(errors).toEqual([]);
  });
}
