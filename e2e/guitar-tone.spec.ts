import { test, expect } from '@playwright/test';

test('Practice guitars produce bounded audio and retain the song mix through an instrument change', async ({
  page,
}) => {
  // Measure the actual final Web Audio bus, without replacing the output.
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    const meter = { peak: 0, energy: 0, frames: 0 };
    Object.assign(window, { meter });
    AudioNode.prototype.connect = function (
      this: AudioNode,
      ...args: Parameters<AudioNode['connect']>
    ) {
      if (args[0] instanceof AudioDestinationNode && this instanceof WaveShaperNode) {
        const analyser = this.context.createAnalyser();
        analyser.fftSize = 2048;
        this.connect(analyser);
        const data = new Float32Array(analyser.fftSize);
        setInterval(() => {
          analyser.getFloatTimeDomainData(data);
          for (const x of data) {
            meter.peak = Math.max(meter.peak, Math.abs(x));
            meter.energy += x * x;
            meter.frames++;
          }
        }, 30);
      }
      return connect.apply(this, args);
    } as AudioNode['connect'];
  });
  const id = (name: string) => page.getByTestId(name);
  await page.goto('/');
  await expect(id('play-pause-button')).toBeEnabled();
  await id('file-upload-input').setInputFiles(
    'public/books/heavy-metal-lead-1/exercises/ch01-03-full-step-bends.gp',
  );
  await expect(id('current-song-title')).toContainText('Full-Step');
  await expect(id('play-pause-button')).toBeEnabled();
  await id('practice-trigger').click();
  const tone = id('practice-tone');
  await expect(tone.getByText('Lead')).toHaveAttribute('aria-pressed', 'true');
  await id('play-pause-button').click();
  const sample = () =>
    page.evaluate(
      () => (window as Window & { meter: { energy: number; frames: number; peak: number } }).meter,
    );
  await expect.poll(async () => (await sample()).energy).toBeGreaterThan(5);
  const first = await sample();
  await tone.getByText('Clean').click();
  await expect(tone.getByText('Clean')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await sample()).energy - first.energy).toBeGreaterThan(500);
  await expect(id('play-pause-button')).toHaveAttribute('aria-label', 'Pause');
  expect((await sample()).peak).toBeLessThan(0.9);
  await id('play-pause-button').click();
  await page.getByText('Match this song', { exact: false }).first().click();
  const level = page.getByRole('slider', { name: 'Rhythm Guitar level' });
  await level.fill('0.54');
  await page.reload();
  await expect(id('current-song-title')).toContainText('Full-Step');
  await id('practice-trigger').click();
  await expect(tone.getByText('Clean')).toHaveAttribute('aria-pressed', 'true');
  await page.getByText('Match this song', { exact: false }).first().click();
  await expect(level).toHaveValue('0.54');
  await expect(page.getByLabel('Lead Guitar guitar voice')).toHaveValue('27');
  await expect(page.getByLabel('Rhythm Guitar guitar voice')).toHaveValue('');
});
