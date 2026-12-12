# OpenTab Development Tasks

Tracks concrete increments across Phase 1 & Phase 2 Studio Upgrade. Nothing is marked complete until tested and verified.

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

## Remaining / Deferred to Phase 3 & Phase 4 (Honestly Not Built Yet)
- [ ] Optional audio recording workspace with waveform playback & latency-calibrated monophonic timing/pitch comparison
- [ ] FastAPI + PostgreSQL + SQLAlchemy community backend, Auth, S3 storage, moderation & version control
- [ ] Optional PWA offline Service Worker precaching
- [ ] Optional polyphonic transcription / stem separation
