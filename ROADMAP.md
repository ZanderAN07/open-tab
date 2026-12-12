# OpenTab Roadmap

OpenTab is built in deliberate, verified phases. Every delivered feature is real, tested, and verified in a browser—no placeholder buttons or fabricated metrics.

---

## Phase 1 — Functional MVP (Completed & Verified)

- [x] Project scaffolding, Vite 8 + React + TypeScript + Tailwind CSS + alphaTab v1.9 integration
- [x] `MusicEngineAdapter` abstraction encapsulating `@coderline/alphatab`
- [x] Original CC0-1.0 multi-track Guitar Pro (`.gp`) & MusicXML sample compositions
- [x] Local GP3/GP4/GP5/GPX/GP and MusicXML import, validation, and IndexedDB persistence
- [x] Interactive tablature rendering, real SoundFont audio playback, speed/BPM, A–B & measure looping, track mixer, metronome, count-in, favorites, recents, dark/light themes, keyboard shortcuts

---

## Phase 2 — Personal Practice Studio & Utilities (Completed & Verified)

- [x] Unified design system with 5 selectable accent colors, notation themes (Dark / Light / Classic Paper), tabular numerals, and persisted Workspace Presets (`Minimal`, `Reading`, `Practice`, `Editing`, `Studio`)
- [x] Upgraded Tablature Player: Combined / Tab-Only / Score-Only modes, Vertical & Horizontal layouts, configurable measure spacing, prev/next measure navigation, master volume, per-track transposition, and per-song mixer persistence
- [x] Real-time SVG Virtual Guitar Fretboard synchronized to `playedBeatChanged` (active + upcoming note preview, 4–8 string tunings, capo, scale overlays, realistic/even spacing, left-handed flip)
- [x] Progressive BPM Speed Trainer driven by authoritative engine loop wrap-arounds
- [x] Named saved practice loops, Section Mastery (`Not Started` → `Mastered`), personal measure annotations, and live Practice Session Recorder
- [x] Editorial Home discovery page, full Library & Fuzzy Search page (dynamic metadata filters, collections, tags, bulk actions, duplicate detection, list/grid views)
- [x] Practice Analytics Dashboard (real daily/weekly/total minutes, streaks, 12-week heatmap, BPM progression, goals — zero fake data) & Practice Planner with live countdown routine runner
- [x] Guitar Utilities Suite: Real microphone Chromatic Tuner (YIN-style DSP), Precision Web Audio Lookahead Metronome (subdivisions, swing, accents, silent bars, auto BPM ramp), Chord & Scale Explorer with Web Audio playback, and interactive Circle of Fifths + Progression Builder
- [x] Structured Tablature Editor with undo/redo, copy/paste measure, autosave draft recovery, direct playback in Player, and real `.gp` Guitar Pro export
- [x] Global `Cmd/Ctrl + K` Command Palette, toast notifications, Settings & JSON backup export/import, and responsive 390px mobile layout

---

## Phase 3 — Community Platform & Audio Feedback (Planned)

- [ ] Optional local audio recording workspace (microphone/interface recording, waveform playback, export, latency calibration, monophonic timing/pitch comparison)
- [ ] FastAPI + PostgreSQL + SQLAlchemy modular monolith backend + Docker Compose + GitHub Actions CI
- [ ] S3-compatible object storage & open-source-compatible authentication (email + GitHub OAuth)
- [ ] Public/private community tab submissions, version history, diffs, ratings, bar comments, licensing & copyright moderation workflow
- [ ] Optional PWA / Service Worker offline asset precaching

---

## Phase 4 — Advanced Intelligence (Exploratory / Optional)

- [ ] Modular polyphonic guitar transcription & optional stem separation (loaded lazily, strictly opt-in)
- [ ] Personalized practice routine recommendations derived from real local session history
