# OpenTab

**OpenTab** is a free, open-source, local-first guitar tablature studio and music practice platform built with React, TypeScript, Tailwind CSS, and [alphaTab](https://alphatab.net/).

- **Live Production Demo (Cloudflare Workers)**: https://opentab.opentab-studio.workers.dev

> **Status**: **Phase 1, Phase 2 Personal Practice Studio, and Open Music Library Integration complete and verified.** Ships with **164 verified, alphaTab-playable open-licensed guitar scores** (Mutopia Project classical guitar, GuitarSet hexaphonic Jazz/Rock/Bossa/Funk/Singer-Songwriter performances, and OpenTab CC0 originals) plus **828 chords / 3,283 guitar voicings** (`tombatossals/chords-db`, MIT). Runs 100% locally in the browser with no account, backend, paywall, or ads. Community backend & optional AI features remain planned in [ROADMAP.md](./ROADMAP.md).

## Core Capabilities

- **Full Bilingual Support (English ↔ 简体中文)**:
  - Instant live language toggle (`EN / 中文`) in the Top Bar (desktop + `390px` mobile), Settings, and `Cmd/Ctrl + K` Command Palette — persists in `localStorage` and syncs `<html lang="...">` without unmounting the score or interrupting playback
  - Complete Simplified Chinese localization for all studio UI screens plus on-demand `book.zh.json` overlays covering all **3 curated workbooks (18 chapters, 96 lessons)** with authentic Chinese guitar terminology
- **Curated Study Books Mode (`public/books/`)**:
  - Maintainer-curated structured guitar workbooks (zero user upload UI) with distinct editorial covers, chapter theory primers (`overview` + `keyConcepts`), rich Lesson Guides, technique/mastery filtering, and persisted progress (`localStorage`):
    1. **Heavy Metal Rhythm Guitar — Vol. 1** (`重金属节奏吉他 · 第一册`, Chapters 1–6, 31 exercises): Power chords, palm & left-hand muting, fourth dyads, syncopation, legato, bends, open chords, and blues-scale heavy riffs
    2. **Heavy Metal Rhythm Guitar — Vol. 2** (`重金属节奏吉他 · 第二册`, Chapters 7–12, 32 exercises): Movable barre chords, major/minor rock harmony, 16th-note gallops, CAGED voicings, pinch harmonics, dissonant dyads, triplets, odd meters, and Drop D tuning
    3. **Heavy Metal Lead Guitar — Vol. 1** (`重金属主奏吉他 · 第一册`, Chapters 1–6, 33 multi-track Lead + Rhythm + Bass exercises): Minor pentatonic, bends & vibrato, 16th-note speed picking, blues phrasing, 5th-string roots, Natural Minor (Aeolian), Dorian mode, scale sequences, 1.5-step overbends, harmonics, whammy dips, and two-hand tapping
  - **Dedicated Interactive Lesson Workspace**: Entering a book exercise adapts the Player into a 3-column course workspace—left **Book Outline Sidebar** (replaces generic Library), central alphaTab score with a slim 36px breadcrumb strip (`Exit Study` restores normal Player), and right **Editorial Lesson Guide** (`Lesson | Mixer | Practice` tabs) featuring concept theory, fretting/picking mechanics, step-by-step practice guide, bar-by-bar map, mistake-to-fix tips, interactive persisted self-check checklist, 1-click **Ramp to Target BPM**, and sticky `Complete & Next` progression (plus dedicated `Score | Lesson | Outline` tabs on mobile `< 1024px`)
  - Maintainer sync tooling: `npm run books:generate` compiles all 3 bilingual workbooks and `npm run books:sync` validates all 96 `.gp` files under `public/books/*/exercises/` through `@coderline/alphatab` and regenerates `public/books/catalog.json` with curriculum ordering
- **Studio Audio Engine, Realistic Guitar Vibrato, Amp/Cab Tone Chain & Original Audio Sync**:
  - **Calibrated Guitar Vibrato**: Replaces alphaTab's aggressive organ-like default wobble with natural guitarist phrasing (`Natural` default: ~4.6–5.5 Hz, 20–38 cents), plus `Off`, `Subtle`, and `Expressive` presets re-synthesized live without losing position
  - **Stage Practice** offers Clean, Warm, Crunch and Lead. The default [OpenTab Practice bank](THIRD_PARTY_NOTICES.md#opentab-practice-soundfont) is about 1.9 MiB. It uses Sonivox GM with sampled electric guitar instruments from MuseScore General, a reamped lead, a velocity-dependent pick layer and separate muted samples. Studio HQ (38.1 MiB) loads on demand. Lite and local SF2/SF3 banks are also supported.
  - **Match this song** opens Audio Studio. Attach a recording you have permission to use, loop a phrase, and alternate Original and Synth. In Mix, align a clear attack with the offset controls. Positive offsets skip leading time in the recording. Adjust each guitar voice and each instrument level, then use the cabinet, drive, EQ, delay and room controls. Voice overrides, effect settings and levels save locally per song. Choose “As scored” to restore an instrument.
  - The score supplies instruments, rhythm, notes, dynamics, effects and pan where encoded. A score cannot identify the exact guitar, amp, room, performance or mastering. Matching is by ear. A fixed offset cannot correct drift from a different take. AlphaTab mixes voices to a stereo output, so post-effects are shared and scaled back for a full band. Recording audio bypasses those effects.
  - **Songsterr-Style `Synth / Original / Mix` Switcher**: Attach local `.mp3`, `.wav`, `.m4a`, `.ogg`, or `.flac` audio to any tab (persisted per-song in IndexedDB), detect native GP7/GP8 embedded backing tracks automatically, blend Original + Synth with a live **Mix Balance** slider, and calibrate intro silence with per-song **Sync Offset (`-5000 ms` to `+5000 ms`)** and pitch-preserving speed scaling (`preservesPitch = true`)
  - **1-Click Original Audio Demo**: Includes a genuinely synchronized CC0 studio demo (`Emerald Groove`) so you can compare `Synth ↔ Original ↔ Mix` immediately
- **Interactive Tablature & Standard Notation Player**:
  - Powered by `@coderline/alphatab` v1.9 + Apache-2.0 Sonivox SoundFont (`sonivox.sf2`) + SIL OFL-1.1 Bravura music font
  - **Notation Display Modes**: Combined (`Tab + Score`), `Tab Only`, and `Score Only`
  - **Layouts & Spacing**: Vertical page scroll or Horizontal continuous scroll, adjustable measure spacing, zoom (`50%`–`200%`), and Dark / Light / Classic Paper notation surfaces
  - Real-time cursor, beat-level highlighting, click-to-seek, drag-to-select loop ranges, prev/next measure steppers, and fullscreen practice mode
- **Real-Time Synchronized Virtual Guitar Fretboard**:
  - Driven directly by alphaTab's `playedBeatChanged` engine events (active notes + upcoming beat preview)
  - Supports 4–8 string tunings, capo bars, note names / scale degrees / fret dots, optional scale overlays, realistic logarithmic or even spacing, configurable fret counts (`12–24`), and left-handed flip
- **Studio Track Mixer & Practice Inspector** (Resizable right panel):
  - Master Output volume + per-track volume (`0%–150%`), Solo, Mute, multi-track visibility toggle, semitone pitch transposition (`-12` to `+12`), and per-song mixer persistence
  - **Progressive BPM Speed Trainer**: Configure start BPM, target BPM, increment, reps/level, and rest pauses driven by authoritative loop wrap-arounds
  - **Named Practice Loops & Section Mastery**: Save difficult sections, track mastery (`Not Started` → `Mastered`), and attach personal measure annotations
  - **Live Practice Session Recorder**: Start/pause/complete timed sessions that feed real telemetry to your dashboard
- **Open Music Library, Discovery, Song Detail & Dataset Management**:
  - **164 verified open-licensed guitar scores** stored in a split catalog architecture (`public/catalog/index.json` metadata index + lazy-fetched `public/catalog/scores/*.musicxml` with a 24-score in-memory LRU cache and optional IndexedDB offline caching)
  - Spotify-inspired **Home Discovery** (real library statistics, category shelves, Artists & Composers, Featured Open Repertoire, Recently Played, Collections)
  - Full **Library & Search** with instant search suggestions, category tabs, dynamic filters (Dataset, Genre, Difficulty, Key, License, Tuning), sorting, 30-item pagination, and **Datasets & Imports** management view showing real import counts, duplicates, failed parses, and license quarantine logs
  - Dedicated **Song Detail** page with verified vs estimated metadata indicators, Open & Play / Open with Fretboard, Download (gated on `redistributable`), Offline Cache, Favorites, Collections, Mastery, Notes, and full Source/License/Attribution/SHA-256 provenance
  - Local Guitar Pro (`GP3`, `GP4`, `GP5`, `GPX`, `GP`) and MusicXML import via file picker or drag-and-drop with validation & SHA-256 duplicate detection persisted in IndexedDB
- **Automated Open-Dataset Import Pipeline (`pipeline/`)**:
  - Reusable Python pipeline (`python3 -m pipeline.cli import`) supporting **Mutopia Project**, **GuitarSet**, **PDMX (`no_license_conflict`)**, **DadaGP** (local research-only evaluation, never redistributed publicly), and **tombatossals/chords-db**
  - Includes strict license allowlist verification, SHA-256 deduplication, Viterbi dynamic-programming guitar tablature fingering conversion (`fingeringStatus: "estimated"` vs `"verified"`), difficulty/technique estimation, resumable caching (`--resume`), `--limit`, `--dry-run`, and real `@coderline/alphatab` `ScoreLoader` verification (`npm run catalog:verify`)
- **Practice Analytics Dashboard & Routine Planner**:
  - Real recorded daily/weekly/total minutes, consecutive-day streaks, 12-week activity heatmap, BPM progression, repertoire mastery breakdown, and personal goals (zero fabricated data)
  - Structured Practice Planner with reorderable exercise blocks and live step-by-step countdown runner
- **Guitar Utilities & Music Theory Suite**:
  - **Chromatic Tuner**: Real Web Audio `getUserMedia` + YIN-style CMNDF pitch detection, cents meter, tuning presets, A4 reference pitch (`430–450 Hz`), noise gate, and clickable reference tones
  - **Pro Metronome**: Web Audio lookahead scheduler, tap tempo, time signatures, subdivisions (quarter/eighth/triplets/sixteenth), clickable accent patterns, swing, silent-bar practice, and auto tempo ramp
  - **Chord & Scale Explorer + Circle of Fifths**: Powered by **tombatossals/chords-db (MIT)** with **828 chords and 3,283 real guitar voicings**, root-key & quality filters, multi-voicing stepper, barre & finger diagrams, Virtual Fretboard chord overlay, 15-fret scale explorer, Web Audio playback, and diatonic chord progression builder
- **Structured Tablature Editor**:
  - Edit frets, strings, rests, durations, measures, tracks, tunings, tempo, and time signatures with `Cmd/Ctrl+Z` undo/redo, copy/paste measure, local draft autosave, direct **Save & Play in Player**, and real **Export `.gp`** Guitar Pro binary export
- **Workspace Presets, Command Palette & Settings**:
  - Workspace presets (`Minimal`, `Reading`, `Practice`, `Editing`, `Studio`), global `Cmd/Ctrl + K` Command Palette, 5 accent colors, Dark/Light themes, JSON backup export/import, and responsive mobile navigation

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` | Open global Command Palette |
| `Space` | Play / Pause |
| `←` / `→` | Seek backward / forward (5 seconds) |
| `L` | Toggle loop |
| `M` | Toggle metronome |
| `F` | Toggle fullscreen practice mode |
| `⌘Z` / `⌘⇧Z` | Undo / Redo inside Tab Editor |
| `Esc` | Exit fullscreen or close open dialogs/panels |

## Quick Start

```bash
npm install
npm run dev
```

### Build, Catalog Pipeline & Test Commands

```bash
npm run lint                                    # oxlint (0 warnings, 0 errors)
npm run build                                   # TypeScript strict check + Vite production bundle
npm test                                        # Vitest unit tests
npm run test:e2e                                # Playwright Chromium E2E tests (desktop + 390px mobile)
python3 -m pytest pipeline/tests/test_pipeline.py -v  # Python dataset pipeline & DP tab converter tests
npm run catalog:import                          # Incrementally import/refresh Mutopia, GuitarSet & chords-db
npm run catalog:verify                          # Verify every catalog score parses cleanly in alphaTab
npm run books:sync                              # Validate public/books/*/exercises/* via alphaTab & sync catalog.json
npm run books:generate                          # Regenerate original CC0 study workbook .gp exercises
npm run soundfonts:upload                       # Optional: upload >10 MB .sf2/.sf3 banks to a self-hosted R2 bucket
npm run cf:types                                # Regenerate worker-configuration.d.ts from wrangler.jsonc
npm run cf:deploy                               # Build Vite SPA + deploy zero-R2 Worker to Cloudflare Workers
```

### Cloudflare Workers Deployment (Free-Tier / Zero-R2)

OpenTab deploys directly to **Cloudflare Workers** (`*.workers.dev`) on the free tier **without requiring R2 or a payment method**:

- **Workers Static Assets (`dist/`)** serves the Vite SPA, Web Workers, AudioWorklets, fonts, `.gp` scores, curated books, and `sonivox.sf2` (1.3 MB) with instant startup.
- **Allowlisted Upstream Proxy + Edge Cache (`worker/index.ts`)**: `public/.assetsignore` excludes `soundfont/MuseScore_General.sf3` (38.1 MB, exceeding Workers Static Assets' 25 MiB per-file limit). Requests to `/soundfont/MuseScore_General.sf3` are streamed directly (`response.body`, zero Worker memory buffering) from MuseScore's official MIT-licensed OSUOSL mirror (`https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/MuseScore_General.sf3`, with `ftp-chi.osuosl.org` fallback) with `HEAD`, HTTP `Range` (`206`), Cloudflare Edge Cache (`cacheTtl: 31536000`), and immutable browser Cache API + IndexedDB persistence.
- **Local development** (`npm run dev` / `npm run preview`) continues serving `public/soundfont/MuseScore_General.sf3` straight from disk.

```bash
# 1. Authenticate Wrangler once
npx wrangler login

# 2. Build & deploy directly to Cloudflare Workers (*.workers.dev) — no R2 required
npm run cf:deploy
```

> **Optional Self-Hosted R2 Mirror**: `worker/index.ts` keeps `env.SOUNDFONTS?: R2Bucket` optionally supported. If you later enable R2, add an `r2_buckets` binding named `SOUNDFONTS` in `wrangler.jsonc`, create the bucket (`npx wrangler r2 bucket create opentab-soundfonts`), run `npm run soundfonts:upload`, and redeploy with `npm run cf:deploy`.

#### Optional Large-Scale PDMX / DadaGP Local Commands

```bash
# Ingest additional verified guitar/bass scores from a local PDMX no_license_conflict archive
python3 -m pipeline.cli import --dataset pdmx --pdmx-dir /path/to/PDMX --limit 300 --resume

# Evaluate local DadaGP Guitar Pro files for research-only compatibility (never published to public/)
python3 -m pipeline.cli import --dataset dadagp --dadagp-dir /path/to/DadaGP --limit 100
```

## Technical Limitations & Deferred Roadmap

- **Audio Recording / Polyphonic Transcription / Community Backend**: Not yet implemented in this local-first release; no fake UI or simulated AI results are shown. See [ROADMAP.md](./ROADMAP.md) and [TASKS.md](./TASKS.md) for Phase 3 & Phase 4 plans.
- **Per-track Panning**: alphaTab's public browser synthesizer API exposes track volume, mute, solo, and pitch transposition rather than live stereo pan sliders; therefore pan sliders are intentionally omitted rather than faked.

## Licensing & Copyright Policy

- **Application Source Code**: [MIT License](./LICENSE)
- **Third-Party Libraries & Audio/Font Assets**: [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)
- **Bundled Sample Compositions**: Original `CC0-1.0` public-domain pieces created for OpenTab (`emerald-drive.gp`, `midnight-arpeggio.gp`, `velvet-groove.gp`, `autumn-etude.musicxml`).
