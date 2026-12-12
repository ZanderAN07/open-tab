import path from 'node:path';
import { expect, test } from '@playwright/test';

const SAMPLE_GP_PATH = path.resolve(import.meta.dirname, '../public/samples/midnight-arpeggio.gp');

test.describe('OpenTab Upgraded Studio — End-to-End Verification', () => {
  test('renders real guitar tablature, fretboard, playback, notation modes, and studio controls', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');

    // 1. Renders bundled original GP tab without login
    await expect(page.getByTestId('current-song-title')).toHaveText('Emerald Drive');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible();

    // 2. Toggle synchronized Virtual Fretboard & left-handed mode
    await page.getByTestId('toggle-fretboard-button').click();
    await expect(page.getByTestId('virtual-fretboard')).toBeVisible();
    await page.getByTestId('fretboard-lefty-toggle').click();
    await expect(page.getByTestId('fretboard-lefty-toggle')).toHaveAttribute('aria-pressed', 'true');

    // 3. Switch stave profile (Tab Only -> Tab + Score) and horizontal layout
    await page.getByTestId('stave-mode-tab').click();
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible();
    await page.getByTestId('stave-mode-scoreTab').click();
    await page.getByTestId('layout-mode-horizontal').click();
    await page.getByTestId('layout-mode-page').click();

    // 4. SoundFont loads and Play starts real playback with advancing clock
    const playBtn = page.getByTestId('play-pause-button');
    await expect(playBtn).toBeEnabled({ timeout: 20_000 });

    await playBtn.click();
    await expect(playBtn).toHaveAttribute('aria-label', 'Pause');

    const scrubber = page.getByTestId('timeline-scrubber');
    await expect
      .poll(async () => Number((await scrubber.getAttribute('aria-valuenow')) ?? '0'), {
        timeout: 10_000,
      })
      .toBeGreaterThan(200);

    await playBtn.click();
    await expect(playBtn).toHaveAttribute('aria-label', 'Play');

    // 5. Speed & BPM controls
    await page.getByTestId('speed-preset-50').click();
    await expect(page.getByTestId('speed-readout')).toHaveText('50%');
    await expect(page.getByTestId('bpm-input')).toHaveValue('62');

    const bpmInput = page.getByTestId('bpm-input');
    await bpmInput.fill('155');
    await bpmInput.press('Enter');
    await expect(page.getByTestId('speed-readout')).toHaveText('125%');

    // 6. Measure-based loop & timeline highlight
    await page.getByTestId('loop-start-bar').fill('2');
    await page.getByTestId('loop-end-bar').fill('4');
    await page.getByTestId('apply-bar-loop-button').click();
    await expect(page.getByTestId('loop-toggle-button')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('timeline-loop-indicator')).toBeVisible();
    await page.getByTestId('clear-loop-button').click();

    // 7. Track switching, Solo, Mute, Metronome, Count-in
    await page.getByTestId('select-track-2').click();
    await expect(page.getByTestId('topbar-track-select')).toHaveValue('2');
    await page.getByTestId('mute-track-0').click();
    await expect(page.getByTestId('mute-track-0')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('solo-track-2').click();
    await expect(page.getByTestId('solo-track-2')).toHaveAttribute('aria-pressed', 'true');

    await page.getByTestId('metronome-toggle-button').click();
    await expect(page.getByTestId('metronome-toggle-button')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('count-in-toggle-button').click();
    await expect(page.getByTestId('count-in-toggle-button')).toHaveAttribute('aria-pressed', 'true');

    // 8. Studio Practice Inspector: start & complete a real practice session
    await page.getByTestId('inspector-tab-practice').click();
    await expect(page.getByTestId('progressive-speed-trainer')).toBeVisible();
    await page.getByTestId('start-practice-session-btn').click();
    await page.waitForTimeout(300);
    await page.getByTestId('complete-practice-session-btn').click();

    // Verify real recorded session appears on Practice Dashboard
    await page.getByTestId('nav-practice').click();
    await expect(page.getByTestId('practice-page')).toBeVisible();
    await expect(page.getByTestId('practice-page')).toContainText('Emerald Drive');

    expect(pageErrors).toEqual([]);
  });

  test('navigates all studio pages, Cmd+K palette, Tab Editor GP compilation, Settings, and local import', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('current-song-title')).toHaveText('Emerald Drive');

    // 1. Home page
    await page.getByTestId('nav-home').click();
    await expect(page.getByTestId('home-page')).toBeVisible();

    // 2. Library & Search page
    await page.getByTestId('nav-library').click();
    await expect(page.getByTestId('library-page')).toBeVisible();
    await page.getByTestId('library-page-search').fill('velvet');
    await expect(page.getByTestId('library-page')).toContainText('Velvet Groove');

    // 3. Tools page (Tuner, Metronome, Chords & Scales, Circle of Fifths)
    await page.getByTestId('nav-tools').click();
    await expect(page.getByTestId('tools-page')).toBeVisible();
    await page.getByTestId('tools-tab-metronome').click();
    await expect(page.getByTestId('tap-tempo-button')).toBeVisible();
    await page.getByTestId('tools-tab-chords').click();
    await expect(page.getByTestId('tools-page')).toContainText('Interactive Scale Explorer');
    await page.getByTestId('tools-tab-theory').click();
    await expect(page.getByTestId('tools-page')).toContainText('Interactive Circle of Fifths');

    // 4. Tab Editor: edit title, add measure, Undo, compile & play directly in Player
    await page.getByTestId('nav-editor').click();
    await expect(page.getByTestId('tab-editor-page')).toBeVisible();
    await page.getByTestId('editor-title-input').fill('Custom Studio Riff');
    await page.getByTestId('editor-add-measure').click();
    await expect(page.getByTestId('editor-measure-2')).toBeVisible();
    await page.getByTestId('editor-undo-button').click();
    await expect(page.getByTestId('editor-measure-2')).toHaveCount(0);
    await page.getByTestId('editor-play-in-player').click();
    await expect(page.getByTestId('current-song-title')).toHaveText('Custom Studio Riff');

    // 5. Command Palette (Cmd+K / trigger button) -> navigate to Settings & change accent
    await page.getByTestId('command-palette-trigger').click();
    await expect(page.getByTestId('command-palette')).toBeVisible();
    await page.getByTestId('command-palette-input').fill('Settings');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('settings-page')).toBeVisible();
    await page.getByTestId('accent-option-sky').click();
    await expect(page.locator('html')).toHaveAttribute('data-accent', 'sky');

    // 6. Local import: reject corrupted file, accept genuine .gp file, persist favorite
    await page.getByTestId('nav-player').click();
    const fileInput = page.getByTestId('file-upload-input');
    await fileInput.setInputFiles({
      name: 'corrupted-tab.gp',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('not a valid guitar pro archive'),
    });
    await expect(page.getByTestId('import-error-banner')).toContainText(
      'does not appear to be a valid Guitar Pro',
    );

    await fileInput.setInputFiles(SAMPLE_GP_PATH);
    await expect(page.getByTestId('current-song-title')).toHaveText('Midnight Arpeggio');

    await page.getByTestId('library-filter-all').click();
    const favBtn = page.getByTestId('favorite-toggle-bundled-velvet-groove');
    await favBtn.click();
    await expect(favBtn).toHaveAttribute('aria-label', 'Remove Velvet Groove from favorites');
    await page.waitForTimeout(150);
    await page.reload();

    await page.getByTestId('library-filter-favorites').click();
    await expect(page.getByTestId('library-tab-list')).toContainText('Velvet Groove');

    expect(pageErrors).toEqual([]);
  });

  test('renders cleanly at mobile resolution (390px) with dedicated mobile navigation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByTestId('mobile-bottom-nav')).toBeVisible();
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible();
    await page.getByTestId('mobile-nav-tools').click();
    await expect(page.getByTestId('tools-page')).toBeVisible();
  });
});
