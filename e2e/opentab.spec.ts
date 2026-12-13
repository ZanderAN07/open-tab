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

  test('dedicated Book Study Workspace: Course Outline sidebar, Editorial Lesson Guide, persisted checklist, Complete & Next, Exit Study, and mobile Score/Lesson/Outline tabs', async ({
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

    // 2. Open book outline -> verify Chapters 7–12 with chapter primers and technique filter
    await page.getByTestId('open-book-heavy-metal-rhythm-2').click();
    await expect(page.getByTestId('book-outline-view')).toBeVisible();
    await expect(page.getByTestId('book-chapter-ch07')).toBeVisible();
    await expect(page.getByTestId('book-chapter-primer-ch07')).toBeVisible();
    await expect(page.getByTestId('book-chapter-ch12')).toBeVisible();
    await expect(page.getByTestId('book-outline-view')).toContainText('0 / 32 Mastered');

    await page.getByTestId('book-technique-filter').selectOption('Drop D');
    await expect(page.getByTestId('book-chapter-ch11')).toBeVisible();
    await expect(page.getByTestId('book-chapter-ch07')).toHaveCount(0);
    await page.getByTestId('book-technique-filter').selectOption('all');

    // 3. Launch Exercise 1 -> enters dedicated Book Study Workspace
    await page.getByTestId('book-exercise-row-ch07-01-e-shape-major-minor-barre').click();

    // Left sidebar swapped to Book Outline (no generic Library sidebar / Import Tab button)
    await expect(page.getByTestId('book-outline-sidebar')).toBeVisible();
    await expect(page.getByTestId('library-tab-list')).toHaveCount(0);

    // Slim 36px breadcrumb strip & real alphaTab SVG notation
    await expect(page.getByTestId('book-study-strip')).toBeVisible();
    await expect(page.getByTestId('book-strip-counter')).toHaveText('1 / 32');
    await expect(page.getByTestId('current-song-title')).toContainText('E-Shape Major');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    // Right inspector defaults to Lesson Guide with rich structured sections
    await expect(page.getByTestId('lesson-guide-panel')).toBeVisible();
    await expect(page.getByTestId('lesson-section-concept')).toBeVisible();
    await expect(page.getByTestId('lesson-section-mechanics')).toContainText('Fretting Hand');
    await expect(page.getByTestId('lesson-section-mechanics')).toContainText('Picking Hand');
    await expect(page.getByTestId('lesson-section-practice')).toContainText('How to Practice');
    await expect(page.getByTestId('lesson-section-mistakes')).toContainText('Watch Out For');
    await expect(page.getByTestId('lesson-section-checklist')).toBeVisible();

    // Can switch cleanly to Mixer and back to Lesson without leaving Book Study Mode
    await page.getByTestId('inspector-tab-mixer').click();
    await expect(page.getByTestId('mixer-track-0')).toBeVisible();
    await page.getByTestId('inspector-tab-lesson').click();
    await expect(page.getByTestId('lesson-guide-panel')).toBeVisible();

    // Test Ramp to Target BPM button inside Lesson Guide
    await page.getByTestId('lesson-ramp-bpm-btn').click();
    await expect(page.getByTestId('lesson-ramp-bpm-btn')).toContainText('Stop Ramp');
    await page.getByTestId('lesson-ramp-bpm-btn').click();

    // 4. Interactive self-check checklist -> check all 3 items -> verify Mark Mastered prompt
    await page.getByTestId('lesson-checklist-item-0').click();
    await page.getByTestId('lesson-checklist-item-1').click();
    await page.getByTestId('lesson-checklist-item-2').click();
    await expect(page.getByTestId('lesson-all-checked-prompt')).toBeVisible();

    // 5. Click Complete & Next -> marks Ex 1 Mastered & advances smoothly to Exercise 2 (2 / 32)
    await page.getByTestId('lesson-complete-next-btn').click();
    await expect(page.getByTestId('book-strip-counter')).toHaveText('2 / 32');
    await expect(page.getByTestId('lesson-guide-title')).toContainText('A-Shape');
    await expect(page.getByTestId('book-outline-sidebar')).toContainText('1 / 32 Mastered');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    // 6. Reload browser -> verify Exercise 1 checklist & mastery persist cleanly
    await page.waitForTimeout(150);
    await page.reload();
    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('books-page')).toBeVisible();
    await page.getByTestId('open-book-heavy-metal-rhythm-2').click();
    await expect(page.getByTestId('book-outline-view')).toContainText('1 / 32 Mastered');
    await page.getByTestId('book-exercise-row-ch07-01-e-shape-major-minor-barre').click();
    await expect(page.getByTestId('lesson-guide-panel')).toBeVisible();
    await expect(page.getByTestId('lesson-section-checklist')).toContainText('3 / 3');

    // 7. Click Exit Study -> cleanly restores standard Library + Mixer Player
    await page.getByTestId('book-exit-study-btn').click();
    await expect(page.getByTestId('book-study-strip')).toHaveCount(0);
    await expect(page.getByTestId('book-outline-sidebar')).toHaveCount(0);
    await expect(page.getByTestId('library-tab-list')).toBeVisible();
    await expect(page.getByTestId('inspector-tab-info')).toBeVisible();

    // 8. Mobile 390px Book Study UX: Score | Lesson | Outline segmented tabs
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId('mobile-nav-books').click();
    await page.getByTestId('book-continue-study-btn').click();
    await expect(page.getByTestId('mobile-book-switcher')).toBeVisible();
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    await page.getByTestId('mobile-book-tab-lesson').click();
    await expect(page.getByTestId('mobile-book-lesson-pane')).toBeVisible();
    await expect(page.getByTestId('mobile-book-lesson-pane')).toContainText('How to Practice');

    await page.getByTestId('mobile-book-tab-outline').click();
    await expect(page.getByTestId('mobile-book-outline-pane')).toBeVisible();
    await page.getByTestId('outline-exercise-ch07-03-alternate-strumming-syncopation').click();
    // Selecting an exercise from mobile outline auto-returns cleanly to Score view
    await expect(page.getByTestId('book-strip-counter')).toHaveText('3 / 32');

    expect(pageErrors).toEqual([]);
  });

  test('bilingual EN <-> 简体中文 toggle translates UI & Book Lesson Guide live without interrupting notation and persists across reload', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible();

    // Open Book Study Mode in English
    await page.getByTestId('nav-books').click();
    await page.getByTestId('open-book-heavy-metal-rhythm-2').click();
    await page.getByTestId('book-exercise-row-ch07-01-e-shape-major-minor-barre').click();
    await expect(page.getByTestId('lesson-guide-title')).toContainText('E-Shape Major');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    // Toggle to Simplified Chinese live in Player without unmounting notation
    await page.getByTestId('language-toggle-button').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.getByTestId('nav-books')).toContainText('书籍');
    await expect(page.getByTestId('lesson-guide-title')).toContainText('E 指型大小调大横按转换');
    await expect(page.getByTestId('lesson-section-concept')).toContainText('学习目标与核心乐理');
    await expect(page.getByTestId('lesson-section-mechanics')).toContainText('左手按弦与换把');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible();

    // Verify Settings language select reflects zh-CN and persists after reload
    await page.getByTestId('nav-settings').click();
    await expect(page.getByTestId('settings-language-select')).toHaveValue('zh-CN');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.getByTestId('nav-books')).toContainText('书籍');

    // Toggle back to English cleanly
    await page.getByTestId('language-toggle-button').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByTestId('nav-books')).toContainText('Books');

    expect(pageErrors).toEqual([]);
  });

  test('3-book curriculum shelf (Rhythm Vol. 1, Rhythm Vol. 2, Lead Vol. 1) in EN & 简体中文 with multi-track solo switching', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('books-page')).toBeVisible();

    // Verify all 3 books render in exact curriculum order with zero user upload UI
    const bookCards = page.locator('[data-testid^="book-card-"]');
    await expect(bookCards).toHaveCount(3);
    await expect(bookCards.nth(0)).toHaveAttribute('data-testid', 'book-card-heavy-metal-rhythm-1');
    await expect(bookCards.nth(1)).toHaveAttribute('data-testid', 'book-card-heavy-metal-rhythm-2');
    await expect(bookCards.nth(2)).toHaveAttribute('data-testid', 'book-card-heavy-metal-lead-1');
    await expect(page.getByTestId('books-page')).not.toContainText(/import book|upload book/i);

    // Open Rhythm Vol. 1 -> verify Exercise 1 renders SVG notation & full Lesson Guide in EN + zh-CN
    await page.getByTestId('open-book-heavy-metal-rhythm-1').click();
    await expect(page.getByTestId('book-outline-view')).toContainText('0 / 31 Mastered');
    await page.getByTestId('book-exercise-row-ch01-01-sixth-string-power-chords').click();
    await expect(page.getByTestId('book-strip-counter')).toHaveText('1 / 31');
    await expect(page.getByTestId('lesson-guide-title')).toContainText('6th-String Power Chords');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    // Switch live to Simplified Chinese -> verify Rhythm Vol. 1 Lesson Guide localizes immediately
    await page.getByTestId('language-toggle-button').click();
    await expect(page.getByTestId('lesson-guide-title')).toContainText('6 弦强力和弦');
    await expect(page.getByTestId('book-outline-sidebar')).toContainText('重金属节奏吉他 · 第一册');

    // Return to Books shelf in Simplified Chinese -> verify all 3 localized titles -> open Lead Vol. 1
    await page.getByTestId('nav-books').click();
    await page.getByTestId('books-back-to-catalog').click();
    await expect(page.getByTestId('book-card-heavy-metal-rhythm-1')).toContainText('重金属节奏吉他 · 第一册');
    await expect(page.getByTestId('book-card-heavy-metal-rhythm-2')).toContainText('重金属节奏吉他 · 第二册');
    await expect(page.getByTestId('book-card-heavy-metal-lead-1')).toContainText('重金属主奏吉他 · 第一册');

    // Open Lead Vol. 1 Capstone Solo Study -> verify 3-track Mixer (Lead + Rhythm + Bass) & track switching
    await page.getByTestId('open-book-heavy-metal-lead-1').click();
    await page.getByTestId('book-exercise-row-ch06-05-ch06-capstone-solo-study').click();
    await expect(page.getByTestId('book-strip-counter')).toHaveText('33 / 33');
    await expect(page.getByTestId('lesson-guide-title')).toContainText('闪电之冠');
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 15_000,
    });

    // Switch to English & verify Lead Vol. 1 multi-track mixer switching
    await page.getByTestId('language-toggle-button').click();
    await expect(page.getByTestId('lesson-guide-title')).toContainText('Crown of Lightning');

    await page.getByTestId('inspector-tab-mixer').click();
    await expect(page.getByTestId('mixer-track-0')).toContainText('Lead Guitar');
    await expect(page.getByTestId('mixer-track-1')).toContainText('Rhythm Guitar');
    await expect(page.getByTestId('mixer-track-2')).toContainText('Electric Bass');

    // Switch rendered track from Lead Guitar to Rhythm Guitar and back cleanly
    await page.getByTestId('select-track-1').click();
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 10_000,
    });
    await page.getByTestId('select-track-0').click();
    await expect(page.locator('[data-testid="alphatab-surface"] svg').first()).toBeVisible({
      timeout: 10_000,
    });

    expect(pageErrors).toEqual([]);
  });
});
