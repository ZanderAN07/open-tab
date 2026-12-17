import { test, expect } from '@playwright/test';

test.use({ launchOptions: { args: ['--disable-audio-output'] } });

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

test('offline stereo amp renders different spectra, bounded peaks, room and fallback', async ({
  page,
}) => {
  await page.goto('/');
  const results = await page.evaluate(async () => {
    const path = '/src/engines/guitarToneChain.ts';
    const { GuitarToneChain, getTonePreset } = (await import(
      /* @vite-ignore */ path
    )) as typeof import('../src/engines/guitarToneChain');
    const render = async (id: 'studio-clean' | 'lead', fallback = false, presence = 0) => {
      const ctx = new OfflineAudioContext(2, 48000, 48000);
      if (fallback) Object.defineProperty(ctx, 'audioWorklet', { value: undefined });
      const amp = new GuitarToneChain(ctx, { ...getTonePreset(id).config, presenceDb: presence });
      const worklet = await amp.ready;
      const src = ctx.createOscillator(),
        gain = ctx.createGain();
      src.frequency.value = 375;
      gain.gain.value = 0.6;
      src.connect(gain).connect(amp.inputNode);
      src.start(0.1);
      src.stop(0.55);
      const out = await ctx.startRendering();
      const x = out.getChannelData(0),
        y = out.getChannelData(1);
      let peak = 0,
        rms = 0,
        tail = 0,
        air = 0,
        stereo = 0;
      for (let i = 0; i < x.length; i++) {
        const v = x[i]!;
        peak = Math.max(peak, Math.abs(v));
        if (i > 12000 && i < 24000) {
          rms += v * v;
          air += (v - x[i - 1]!) ** 2;
        }
        if (i > 30000) tail += v * v;
        stereo += (v - y[i]!) ** 2;
      }
      amp.dispose();
      return { worklet, peak, rms, tail, stereo, brightness: air / rms };
    };
    return [
      await render('studio-clean'),
      await render('lead'),
      await render('lead', true),
      await render('lead', false, 6),
    ];
  });
  for (const [i, v] of results.entries()) {
    expect(v.worklet).toBe(i !== 2);
    expect(v.peak).toBeLessThan(0.87);
    expect(v.rms).toBeGreaterThan(1);
    expect(v.stereo).toBeGreaterThan(0.0001);
    expect(v.tail).toBeGreaterThan(0.001);
  }
  expect(results[1]!.brightness).toBeGreaterThan(results[0]!.brightness * 1.05);
  expect(results[3]!.brightness).toBeGreaterThan(results[1]!.brightness);
});

test('Studio stores WAV anchors, level preference and tone in both languages and themes', async ({
  page,
}) => {
  const failures: string[] = [];
  page.on('pageerror', (e) => failures.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) failures.push(r.url());
  });
  const id = (x: string) => page.getByTestId(x);
  await page.goto('/');
  await expect(id('play-pause-button')).toBeEnabled();
  await id('audio-studio-trigger').click();
  await id('backing-audio-upload-input').setInputFiles(
    'public/audio/studio-demo-emerald-groove.wav',
  );
  await expect(id('bound-audio-filename')).toContainText('emerald-groove');
  await expect(id('auto-level')).toBeChecked();
  await id('auto-level').uncheck();
  await id('tone-preset-lead').click();
  await expect(id('tone-preset-lead')).toHaveAttribute('aria-pressed', 'true');
  await id('sync-expand').click();
  await id('sync-mark').click();
  const row = id('sync-point-0');
  await expect(row).toBeVisible();
  await row.getByText('+20').click();
  await expect(row.locator('output')).toHaveText('20 ms');
  await expect(id('sync-status')).toHaveText('Saved');
  await page.reload();
  await expect(id('audio-source-switcher')).toBeVisible();
  await id('language-toggle-button').click();
  await id('view-options').click();
  await id('theme-toggle-button').click();
  await page.keyboard.press('Escape');
  await id('audio-studio-trigger').click();
  await expect(id('auto-level')).not.toBeChecked();
  await expect(id('sync-expand')).toContainText('多点同步');
  await id('sync-expand').click();
  await expect(row.locator('output')).toHaveText('20 ms');
  await row.getByText('−20').click();
  await expect(row.locator('output')).toHaveText('0 ms');
  await id('sync-clear').click();
  await expect(row).toHaveCount(0);
  expect(failures).toEqual([]);
});

test('DI stays dry while the independent Lead monitor is enabled and released', async ({
  page,
}) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const mod = '/src/engines/guitarInput.ts';
    const { GuitarInput } = (await import(
      /* @vite-ignore */ mod
    )) as typeof import('../src/engines/guitarInput');
    const ctx = new AudioContext();
    await ctx.resume();
    const dest = ctx.createMediaStreamDestination();
    const osc = ctx.createOscillator();
    osc.frequency.value = 110;
    osc.connect(dest);
    osc.start();
    navigator.mediaDevices.getUserMedia = async () => dest.stream;
    const guitar = new GuitarInput();
    const connect = AudioNode.prototype.connect;
    const taps: AnalyserNode[] = [];
    AudioNode.prototype.connect = function (
      this: AudioNode,
      ...args: Parameters<AudioNode['connect']>
    ) {
      if (args[0] instanceof AudioDestinationNode) {
        const tap = this.context.createAnalyser();
        this.connect(tap);
        taps.push(tap);
      }
      return connect.apply(this, args);
    } as AudioNode['connect'];
    let freq = 0;
    const measure = async () => {
      await new Promise((r) => setTimeout(r, 420));
      const x = new Float32Array(2048);
      let peak = 0;
      for (const tap of taps) {
        tap.getFloatTimeDomainData(x);
        for (const v of x) peak = Math.max(peak, Math.abs(v));
      }
      return { freq, peak };
    };
    await guitar.open(
      { channel: '1', deviceId: '', gainDb: 0, gateDb: -52 },
      (f) => {
        freq = f.frequencyHz;
      },
      () => {
        throw Error('input failed');
      },
    );
    const off = await measure();
    guitar.setMonitor(true, 'lead');
    const on = await measure();
    guitar.setMonitor(false, 'lead');
    const muted = await measure();
    guitar.close();
    await ctx.close();
    return { off, on, muted };
  });
  expect(result.off.peak).toBe(0);
  expect(result.on.peak).toBeGreaterThan(0.01);
  expect(result.on.peak).toBeLessThan(0.31);
  expect(result.muted.peak).toBeLessThan(0.0001);
  for (const m of Object.values(result)) expect(Math.abs(m.freq - 110)).toBeLessThan(0.5);
});

for (const mode of ['mix', 'original']) {
  test('drift anchors change media rate across a two-bar wrap in ' + mode, async ({ page }) => {
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        if (this.src.startsWith('blob:')) Object.assign(window, { reference: this });
        return play.call(this);
      };
    });
    const id = (n: string) => page.getByTestId(n);
    await page.goto('/');
    await id('audio-studio-trigger').click();
    await id('load-original-audio-demo-btn').click();
    await expect(id('current-song-title')).toContainText('Emerald Groove');
    await id('audio-mode-' + mode).click();
    await expect(id('play-pause-button')).toBeEnabled();
    for (const index of [0, 1]) {
      if (index) await id('next-measure-button').click();
      await id('audio-studio-trigger').click();
      await id('sync-expand').click();
      await expect(id('sync-mark')).toContainText(String(index + 1));
      await id('sync-mark').click();
      await expect(id('sync-point-' + index)).toBeVisible();
    }
    const second = id('sync-point-1');
    for (let i = 0; i < 4; i++) await second.getByText('+20').click();
    await expect(id('sync-status')).toHaveText('Saved');
    const bar = 240000 / 112;
    const ratio = parseFloat(await second.locator('output').innerText()) / bar;
    expect(ratio).toBeGreaterThan(1.02);
    await page.keyboard.press('Escape');
    await id('loop-options').click();
    await id('loop-start-bar').fill('1');
    await id('loop-end-bar').fill('2');
    await id('apply-bar-loop-button').click();
    await id('play-pause-button').click();
    for (const segment of [0, 1, 0]) {
      await expect
        .poll(
          () =>
            page.evaluate(
              ({ ratio, segment, bar }) => {
                const audio = (window as Window & { reference?: HTMLAudioElement }).reference;
                const time = Number(
                  document
                    .querySelector('[data-testid=timeline-scrubber]')
                    ?.getAttribute('aria-valuenow'),
                );
                const expected = segment === 0 ? time * ratio : bar * ratio + time - bar;
                return (
                  !!audio &&
                  !audio.paused &&
                  !audio.seeking &&
                  audio.preservesPitch &&
                  Math.floor(time / bar) === segment &&
                  time % bar > 250 &&
                  Math.abs(audio.playbackRate - (segment === 0 ? ratio : 1)) < 0.001 &&
                  Math.abs(audio.currentTime * 1000 - expected) < 105
                );
              },
              { ratio, segment, bar },
            ),
          { timeout: 8500, intervals: [90, 130] },
        )
        .toBe(true);
    }
    await id('stop-button').click();
  });
}
