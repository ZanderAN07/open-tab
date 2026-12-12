# OpenTab

**OpenTab** is a free, open-source, local-first guitar tablature studio and music practice platform built with React, TypeScript, Tailwind CSS, and [alphaTab](https://alphatab.net/).

> **Status**: **Phase 1 & Phase 2 Personal Practice Studio complete and verified.** Runs 100% locally in the browser with no account, backend, paywall, or ads. Community backend & optional AI features remain planned in [ROADMAP.md](./ROADMAP.md).

## Core Capabilities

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
- **Home, Library & Fuzzy Search**:
  - Local Guitar Pro (`GP3`, `GP4`, `GP5`, `GPX`, `GP`) and MusicXML import via file picker or drag-and-drop with validation & duplicate detection
  - Fuzzy search, recent search history, dynamic filters (tuning, format, mastery status, favorites), collections, tags, personal notes, list/grid views, and bulk actions—persisted in IndexedDB
- **Practice Analytics Dashboard & Routine Planner**:
  - Real recorded daily/weekly/total minutes, consecutive-day streaks, 12-week activity heatmap, BPM progression, repertoire mastery breakdown, and personal goals (zero fabricated data)
  - Structured Practice Planner with reorderable exercise blocks and live step-by-step countdown runner
- **Guitar Utilities & Music Theory Suite**:
  - **Chromatic Tuner**: Real Web Audio `getUserMedia` + YIN-style CMNDF pitch detection, cents meter, tuning presets, A4 reference pitch (`430–450 Hz`), noise gate, and clickable reference tones
  - **Pro Metronome**: Web Audio lookahead scheduler, tap tempo, time signatures, subdivisions (quarter/eighth/triplets/sixteenth), clickable accent patterns, swing, silent-bar practice, and auto tempo ramp
  - **Chord & Scale Explorer + Circle of Fifths**: Interactive SVG chord diagrams, 15-fret scale explorer, Web Audio chord/scale playback, and diatonic chord progression builder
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

### Build & Test Commands

```bash
npm run lint        # oxlint (0 warnings, 0 errors)
npm run build       # TypeScript strict check + Vite production bundle
npm test            # Vitest unit tests (20 tests across 8 suites)
npm run test:e2e    # Playwright Chromium E2E tests (desktop + 390px mobile)
```

## Technical Limitations & Deferred Roadmap

- **Audio Recording / Polyphonic Transcription / Community Backend**: Not yet implemented in this local-first release; no fake UI or simulated AI results are shown. See [ROADMAP.md](./ROADMAP.md) and [TASKS.md](./TASKS.md) for Phase 3 & Phase 4 plans.
- **Per-track Panning**: alphaTab's public browser synthesizer API exposes track volume, mute, solo, and pitch transposition rather than live stereo pan sliders; therefore pan sliders are intentionally omitted rather than faked.

## Licensing & Copyright Policy

- **Application Source Code**: [MIT License](./LICENSE)
- **Third-Party Libraries & Audio/Font Assets**: [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)
- **Bundled Sample Compositions**: Original `CC0-1.0` public-domain pieces created for OpenTab (`emerald-drive.gp`, `midnight-arpeggio.gp`, `velvet-groove.gp`, `autumn-etude.musicxml`).
