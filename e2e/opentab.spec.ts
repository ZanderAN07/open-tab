import path from 'node:path';
import { expect, test } from '@playwright/test';

const SAMPLE_GP_PATH = path.resolve(
  import.meta.dirname,
  '../public/catalog/scores/002-van-halen-eruption.gp3',
);
const DEMO_WAV_PATH = path.resolve(
  import.meta.dirname,
  '../public/audio/studio-demo-emerald-groove.wav',
);

test.describe('OpenTab Studio — Guitar Greats Essentials End-to-End Verification', () => {
  test('renders real guitar tablature, fretboard, playback, notation modes, and studio controls', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');

    // 1. Renders first Guitar Greats Essentials GP tab without login
    await expect(page.getByTestId('current-song-title')).toHaveText('All Along the Watchtower');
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

    // 5. Speed & BPM controls (All Along the Watchtower original tempo = 112 BPM)
    await page.getByTestId('speed-preset-50').click();
    await expect(page.getByTestId('speed-readout')).toHaveText('50%');
    await expect(page.getByTestId('bpm-input')).toHaveValue('56');

    const bpmInput = page.getByTestId('bpm-input');
    await bpmInput.fill('140');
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
    await expect(page.getByTestId('practice-page')).toContainText('All Along the Watchtower');

    expect(pageErrors).toEqual([]);
  });

  test('navigates all studio pages, Cmd+K palette, Tab Editor GP compilation, Settings, and local import', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('current-song-title')).toHaveText('All Along the Watchtower');

    // 1. Home page
    await page.getByTestId('nav-home').click();
    await expect(page.getByTestId('home-page')).toBeVisible();

    // 2. Library & Search page
    await page.getByTestId('nav-library').click();
    await expect(page.getByTestId('library-page')).toBeVisible();
    await page.getByTestId('library-page-search').fill('Stairway');
    await expect(page.getByTestId('library-page')).toContainText('Stairway to Heaven');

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

    // 6. Local import: reject corrupted file, accept genuine .gp3 file, persist favorite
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
    await expect(page.getByTestId('current-song-title')).toHaveText('Eruption');

    await page.getByTestId('library-filter-all').click();
    const favBtn = page.getByTestId('favorite-toggle-gge-007-led-zeppelin-stairway-to-heaven');
    await favBtn.click();
    await expect(favBtn).toHaveAttribute('aria-label', 'Remove Stairway to Heaven from favorites');
    await page.waitForTimeout(150);
    await page.reload();

    await page.getByTestId('library-filter-favorites').click();
    await expect(page.getByTestId('library-tab-list')).toContainText('Stairway to Heaven');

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

  test('integrates all 73 Guitar Greats Essentials GP tabs, Song Detail, Dataset Management, and chords-db explorer', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('current-song-title')).toHaveText('All Along the Watchtower');

    // 1. Home Discovery displays exact 73 Guitar Greats Essentials scores (old songs completely removed)
    await page.getByTestId('nav-home').click();
    await expect(page.getByTestId('home-page')).toBeVisible();
    await expect(page.getByTestId('home-total-scores')).toHaveText('73');
    await expect(page.getByTestId('home-page')).not.toContainText('Emerald Drive');

    // 2. Search & open Led Zeppelin - Stairway to Heaven -> Song Detail -> Play
    await page.getByTestId('nav-library').click();
    await expect(page.getByTestId('library-page')).toBeVisible();
    await page.getByTestId('library-page-search').fill('Stairway');
    await expect(page.getByTestId('library-page')).toContainText('Led Zeppelin');

    await page.getByTestId('song-detail-btn-gge-007-led-zeppelin-stairway-to-heaven').click();
    await expect(page.getByTestId('song-detail-page')).toBeVisible();
    await expect(page.getByTestId('song-detail-page')).toContainText('Led Zeppelin');
    await expect(page.getByTestId('song-detail-page')).toContainText('Guitar Greats Essentials');

    await page.getByTestId('song-detail-play-button').click();
    await expect(page.getByTestId('current-song-title')).toContainText('Stairway');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    // 3. Search & open Eagles - Hotel California -> Cache Offline -> Open with Fretboard + chords-db overlay
    await page.getByTestId('nav-library').click();
    await page.getByTestId('library-page-search').fill('Hotel California');
    await page.getByTestId('song-detail-btn-gge-029-eagles-hotel-california').click();
    await expect(page.getByTestId('song-detail-page')).toContainText('Eagles');
    await page.getByTestId('song-detail-cache-offline').click();
    await page.getByTestId('song-detail-open-fretboard').click();

    await expect(page.getByTestId('virtual-fretboard')).toBeVisible();
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });
    await page.getByTestId('fretboard-chord-overlay').selectOption('C');
    await expect(page.locator('[data-testid^="fretboard-chord-note-"]').first()).toBeVisible();

    // 4. Library Dataset Management shows Guitar Greats Essentials (73 imported)
    await page.getByTestId('nav-library').click();
    await page.getByTestId('library-subview-management').click();
    await expect(page.getByTestId('library-management-panel')).toBeVisible();
    await expect(page.getByTestId('library-management-panel')).toContainText(
      'Guitar Greats Essentials',
    );

    // 5. Tools -> Chords & Scales still has MIT chords-db (828 chords / 3,283 voicings)
    await page.getByTestId('nav-tools').click();
    await page.getByTestId('tools-tab-chords').click();
    await expect(page.getByTestId('chords-db-stats')).toContainText('828 chords');
    await expect(page.getByTestId('chords-db-stats')).toContainText('3,283 guitar voicings');

    expect(pageErrors).toEqual([]);
  });

  test('upgrades audio tone (Studio HQ SF3), binds & persists Original Audio, calibrates sync offset, and runs CC0 Original Audio Demo', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('current-song-title')).toHaveText('All Along the Watchtower');
    await expect(page.getByTestId('play-pause-button')).toBeEnabled({ timeout: 20_000 });

    // 1. Open Audio Studio popover -> reject corrupted audio file cleanly
    await page.getByTestId('audio-studio-trigger').click();
    await expect(page.getByTestId('audio-studio-popover')).toBeVisible();

    const audioInput = page.getByTestId('backing-audio-upload-input');
    await audioInput.setInputFiles({
      name: 'corrupted-track.wav',
      mimeType: 'audio/wav',
      buffer: Buffer.from('not a real riff wave audio file at all 12345678901234567890'),
    });
    await expect(page.getByTestId('audio-control-error')).toContainText('valid WAV');

    // 2. Attach real WAV file -> switches to Original Audio, shows honest Mixer notice, persists offset on reload
    await audioInput.setInputFiles(DEMO_WAV_PATH);
    await expect(page.getByTestId('bound-audio-filename')).toContainText(
      'studio-demo-emerald-groove.wav',
    );
    await expect(page.getByTestId('audio-source-switcher')).toBeVisible();
    await expect(page.getByTestId('mixer-original-audio-notice')).toBeVisible();

    // Nudge Sync Offset +50ms and verify readout
    await page.getByTestId('sync-offset-nudge-50').click();
    await expect(page.getByTestId('sync-offset-readout')).toHaveText('+50 ms');

    // Toggle Mix -> Synth -> Original cleanly
    await page.getByTestId('audio-mode-mix').click();
    await expect(page.getByTestId('mixer-original-audio-notice')).toHaveCount(0);
    await page.getByTestId('audio-mode-synth').click();
    await page.getByTestId('audio-mode-original').click();
    await expect(page.getByTestId('mixer-original-audio-notice')).toBeVisible();

    // Reload browser -> verify bound audio & +50ms offset restored from IndexedDB
    await page.waitForTimeout(200);
    await page.reload();
    await expect(page.getByTestId('current-song-title')).toHaveText('All Along the Watchtower');
    await expect(page.getByTestId('audio-source-switcher')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('audio-studio-trigger').click();
    await expect(page.getByTestId('bound-audio-filename')).toContainText(
      'studio-demo-emerald-groove.wav',
    );
    await expect(page.getByTestId('sync-offset-readout')).toHaveText('+50 ms');

    // 3. Verify Vibrato preset switching & Amp/Cab Tone Chain controls + persistence
    await page.getByTestId('audio-mode-synth').click();
    await expect(page.getByTestId('vibrato-preset-natural')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('vibrato-preset-subtle').click();
    await expect(page.getByTestId('vibrato-preset-subtle')).toHaveAttribute('aria-pressed', 'true');

    await page.getByTestId('tone-preset-rock-cabinet').click();
    await expect(page.getByTestId('tone-preset-rock-cabinet')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByTestId('tone-finetune-toggle').click();
    await expect(page.getByTestId('tone-finetune-panel')).toBeVisible();

    // Hot-swap to Studio HQ · MuseScore General (SF3) without losing score
    await page.getByTestId('soundfont-option-musescore-hq').click();
    await expect(page.getByTestId('soundfont-option-musescore-hq')).toContainText('Cached', {
      timeout: 25_000,
    });
    await expect(page.getByTestId('current-song-title')).toHaveText('All Along the Watchtower');

    // Play briefly through real Web Audio GuitarToneChain + Studio HQ SF3
    await page.getByTestId('audio-studio-trigger').click(); // close popover
    const playBtn = page.getByTestId('play-pause-button');
    await expect(playBtn).toBeEnabled({ timeout: 15_000 });
    await playBtn.click();
    await expect(playBtn).toHaveAttribute('aria-label', 'Pause');
    await page.waitForTimeout(400);
    await playBtn.click();
    await expect(playBtn).toHaveAttribute('aria-label', 'Play');

    // 4. Remove bound audio -> click "Try Demo" to launch CC0 Original Audio Demo immediately
    await page.getByTestId('audio-studio-trigger').click();
    await page.getByTestId('remove-bound-audio-btn').click();
    await expect(page.getByTestId('load-original-audio-demo-btn')).toBeVisible();
    await page.getByTestId('load-original-audio-demo-btn').click();
    await expect(page.getByTestId('current-song-title')).toContainText('Emerald Groove');
    await expect(page.getByTestId('audio-source-switcher')).toBeVisible({ timeout: 10_000 });

    expect(pageErrors).toEqual([]);
  });

  test('curated Book Study Mode: browses Heavy Metal Rhythm Vol. 2 (no user upload UI), plays exercises in Player, steps Next, toggles Lesson Notes, and persists mastery', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('current-song-title')).toHaveText('All Along the Watchtower');

    // 1. Navigate to curated Study Books page and confirm zero user upload/import book buttons
    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('books-page')).toBeVisible();
    await expect(page.getByTestId('books-page')).toContainText('Heavy Metal Rhythm Guitar — Vol. 2');
    await expect(page.getByTestId('books-page')).not.toContainText(/import book|upload book/i);

    // 2. Open book outline -> verify Chapters 7–12 and filter by technique
    await page.getByTestId('open-book-heavy-metal-rhythm-2').click();
    await expect(page.getByTestId('book-outline-view')).toBeVisible();
    await expect(page.getByTestId('book-chapter-ch07')).toBeVisible();
    await expect(page.getByTestId('book-chapter-ch12')).toBeVisible();
    await expect(page.getByTestId('book-outline-view')).toContainText('0 / 32 Mastered');

    await page.getByTestId('book-technique-filter').selectOption('Drop D');
    await expect(page.getByTestId('book-chapter-ch11')).toBeVisible();
    await expect(page.getByTestId('book-chapter-ch07')).toHaveCount(0);
    await page.getByTestId('book-technique-filter').selectOption('all');

    // 3. Launch Exercise 1 in the real alphaTab Player
    await page.getByTestId('book-exercise-row-ch07-01-e-shape-major-minor-barre').click();
    await expect(page.getByTestId('book-study-strip')).toBeVisible();
    await expect(page.getByTestId('book-strip-counter')).toHaveText('1 / 32');
    await expect(page.getByTestId('current-song-title')).toContainText('E-Shape Major');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    // 4. Toggle Lesson Notes drawer & verify English focus + tips + Ramp to Target BPM
    await page.getByTestId('book-notes-toggle').click();
    await expect(page.getByTestId('book-notes-drawer')).toBeVisible();
    await expect(page.getByTestId('book-notes-drawer')).toContainText('Focus:');
    await page.getByTestId('book-ramp-bpm-btn').click();
    await expect(page.getByTestId('book-ramp-bpm-btn')).toContainText('Stop Ramp');
    await page.getByTestId('book-ramp-bpm-btn').click();

    // 5. Mark Mastered & step to Next Exercise (2 / 32)
    await page.getByTestId('book-mastery-select').selectOption('mastered');
    await page.getByTestId('book-next-exercise').click();
    await expect(page.getByTestId('book-strip-counter')).toHaveText('2 / 32');
    await expect(page.getByTestId('current-song-title')).toContainText('A-Shape');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    // 6. Reload browser -> verify mastery progress (1 / 32 Mastered) persists cleanly
    await page.waitForTimeout(150);
    await page.reload();
    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('books-page')).toBeVisible();
    await page.getByTestId('open-book-heavy-metal-rhythm-2').click();
    await expect(page.getByTestId('book-outline-view')).toContainText('1 / 32 Mastered');

    expect(pageErrors).toEqual([]);
  });
});
