# OpenTab Development Tasks

Tracks concrete increments across Phase 1 & Phase 2 Studio Upgrade. Nothing is marked complete until tested and verified.

## Live Play · 接入跟弹

- [x] Opt-in local AudioWorklet analysis with device selection, stereo routing, gain, gate, RMS, peak, clipping and four-click latency calibration
- [x] Verify YIN, repeated pick onsets, expected chords, noise rejection, latency compensation, bends, timing grades, Wait and weakest bars with deterministic PCM
- [x] Integrate Score and Wait with player transport, Stage canvas feedback, selected guitar mute, loop reports and local Practice results
- [x] Test blocked permissions, bilingual settings, reload, channel isolation, wrong notes, correct A2 and silent A–B retries in Chromium
- [x] Inspect Stage and setup at 1440×900 and 390×844 in both themes
- [ ] Measure end-to-end latency and false matches with a physical two-input interface, built-in microphone, guitar and bass. Check dense strums, distortion, quiet legato and backing bleed.

## Phase 1 — Functional MVP
- [x] Repository setup, Vite 8 + React + TS + alphaTab v1.9, architecture & licensing docs
- [x] `MusicEngineAdapter` + `AlphaTabEngineAdapter` + original CC0 `.gp` and `.musicxml` samples
- [x] IndexedDB atomic local persistence (`tx.oncomplete`), Zustand stores, validation & music math
- [x] Core interactive player, transport controls, mixer, favorites/recents, dark/light themes, keyboard shortcuts

## Phase 2 — Comprehensive UI & Studio Functionality Upgrade (P0–P2)
- [x] **P0 — Design System & Shell**: Unified design tokens, 5 accent colors, notation themes (`dark`/`light`/`paper`), tabular numerals, collapsible NavRail, mobile bottom nav, Workspace Presets (`Minimal`, `Reading`, `Practice`, `Editing`, `Studio`), global `Cmd/Ctrl+K` Command Palette, contextual toasts
- [x] **P0/P1 — Upgraded Player & Transport**: `ScoreTab`/`Tab`/`Score` stave modes, `Page`/`Horizontal` layout modes, measure spacing, prev/next measure navigation, master volume, beat-level readout
- [x] **P1 — Studio Mixer & Practice Inspector**: Resizable right inspector, track icons/colors, per-track transposition, per-song mixer persistence, Progressive BPM Speed Trainer, Named Saved Loops, Section Mastery & personal annotations, live Practice Session Recorder
- [x] **P1 — Synchronized Virtual Fretboard**: Real-time `playedBeatChanged` active + upcoming note preview, 4–8 strings, capo, scale overlays, note names/scale degrees, realistic/even spacing, left-handed flip
- [x] **P1 — Home, Library & Fuzzy Search**: Editorial Home view, fuzzy search, recent search history, dynamic tuning/format/status filters, collections, tags, duplicate detection, bulk actions, list/grid views
- [x] **P2 — Practice Dashboard & Planner**: Real recorded KPIs, 12-week activity heatmap, BPM progression, goals, mastery breakdown, editable routines with live step-by-step timer
- [x] **P2 — Guitar Utilities**: Real microphone Chromatic Tuner (CMNDF DSP), Precision Web Audio Metronome (accents, subdivisions, swing, silent bars, tempo trainer), Chord & Scale Explorer with audio playback, Circle of Fifths & Progression Builder
- [x] **P2 — Structured Tablature Editor**: Interactive fret/string grid, durations/rests, copy/paste measure, undo/redo (`Cmd+Z`/`Cmd+Shift+Z`), autosave draft, direct Player preview, real `.gp` binary export
- [x] **P2 — Settings & Data**: Theme, notation surface, accent color, workspace default, fretboard & A4 pitch defaults, storage counts, JSON backup export/import, reset preferences
- [x] **QA & Verification**: 20 Vitest unit tests, 3 Playwright E2E suites (desktop + 390px mobile), live browser visual QA, responsive drawer collision fix, select caret & initial scroll polish

## Phase 2.5 — Large-Scale Open Music Library Integration
- [x] **Python Dataset Import Pipeline (`pipeline/`)**: Resumable CLI (`--dataset`, `--limit`, `--dry-run`, `--resume`), strict open-license verifier, SHA-256 duplicate detection, pure-Python MIDI parser, Viterbi DP guitar tablature fingering solver (`fingeringStatus: "estimated"`), MusicXML 3.1 TAB writer, difficulty/technique estimator, and Pytest suite
- [x] **Real Open Datasets Integrated & alphaTab-Verified**:
  - **Mutopia Project**: 80 verified Public Domain / CC classical guitar scores (9 malformed MIDIs + 1 license conflict quarantined in `report.json`)
  - **GuitarSet (CC-BY-4.0)**: 80 hexaphonic per-string recorded solo/comping performances across Rock, Jazz, Bossa Nova, Funk, and Singer-Songwriter (`fingeringStatus: "verified"`)
  - **OpenTab Originals (CC0-1.0)**: 4 original multi-track `.gp` & `.musicxml` scores
  - **Guitar Chord Database (`tombatossals/chords-db`, MIT)**: 828 chords & 3,283 real guitar voicings integrated into Chord Explorer, Virtual Fretboard chord overlays, and Circle of Fifths Progression Builder
  - **PDMX (`no_license_conflict`) & DadaGP**: Importer for optional large-scale PDMX MusicXML archives + research-only local DadaGP compatibility evaluator (strictly isolated from public distribution)
- [x] **Split Storage & Caching**: `public/catalog/index.json` + lazy-fetched `public/catalog/scores/*.musicxml` + 24-entry LRU cache + IndexedDB offline caching
- [x] **Discovery, Song Detail & Library Management UI**: Spotify-inspired Home Discovery, Library search suggestions / multi-facet filtering / pagination / Datasets & Imports management view, and dedicated Song Detail page with verified vs estimated badges, download gating, offline cache, and full provenance

## Phase 2.6 — Pro Audio Engine, Bilingual Studio & 3-Book Curated Curriculum
- [x] **Pro Audio Engine Upgrade**: Calibrated natural guitar vibrato (`settings.player.vibrato`), live Web Audio Amp/3-Band EQ/Cabinet IR/Room Reverb tone chain (`GuitarToneChain`), `MuseScore_General.sf3` (MIT) + Cache API/IndexedDB caching + custom `.sf2`/`.sf3` hot-swap, and `Synth / Original / Mix` backing track playback with per-song Sync Offset calibration and CC0 Original Audio Demo
- [x] **Full Bilingual Support (EN ↔ 简体中文)**: Typed i18n dictionary (`src/i18n/messages.ts`) with compile-time & Vitest key parity, instant live `EN / 中文` switcher in TopBar/Settings/Command Palette with zero playback interruption, and complete `book.zh.json` overlays for all 3 curated workbooks
- [x] **3-Book Curated Study Mode (`public/books/`, 18 Chapters, 96 Verified `.gp` Exercises)**:
  - Maintainer-only file-based book architecture (`catalog.json`, `book.json`, `book.zh.json`, distinct `cover.svg`, `exercises/*.gp`) with `npm run books:generate` & `npm run books:sync` alphaTab `ScoreLoader` verification (zero user upload UI)
  - **Book 1 — Heavy Metal Rhythm Guitar — Vol. 1** (`order: 1`, Chapters 1–6, 31 exercises, EN + 简体中文)
  - **Book 2 — Heavy Metal Rhythm Guitar — Vol. 2** (`order: 2`, Chapters 7–12, 32 exercises, EN + 简体中文)
  - **Book 3 — Heavy Metal Lead Guitar — Vol. 1** (`order: 3`, Chapters 1–6, 33 multi-track Lead + Rhythm + Bass exercises, EN + 简体中文)
  - Dedicated **Book Study Workspace**: left `BookOutlineSidebar`, slim 36px `BookStudyStrip` with `Exit Study`, right editorial `LessonGuidePanel` (`Lesson | Mixer | Practice` tabs with concept theory, fretting/picking mechanics, practice steps, bar-by-bar map, mistake→fix tips, persisted self-check checklist, `Ramp → Target BPM`, and `Complete & Next`), plus dedicated mobile `Score | Lesson | Outline` segmented tabs
- [x] **Cloudflare Workers + R2 Architecture**: `worker/index.ts`, `wrangler.jsonc`, `public/.assetsignore`, `public/soundfont/manifest.json`, `scripts/upload-soundfonts-r2.mjs`, HTTP `HEAD`/`Range` `206` streaming from R2 for large SoundFonts (`MuseScore_General.sf3`), verified locally with `wrangler dev --local`

## Remaining / Deferred to Phase 3 & Phase 4 (Honestly Not Built Yet)
- [ ] Optional audio recording workspace with waveform playback & latency-calibrated monophonic timing/pitch comparison
- [ ] FastAPI + PostgreSQL + SQLAlchemy community backend, Auth, S3 storage, moderation & version control
- [ ] Optional PWA offline Service Worker precaching
- [ ] Optional polyphonic transcription / stem separation
