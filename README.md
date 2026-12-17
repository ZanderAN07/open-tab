<div align="center">

# OpenTab

**Free, open-source, local-first guitar tablature studio & music practice workstation.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Cloudflare_Workers-10b981?style=flat-square&logo=cloudflare&logoColor=white)](https://opentab.opentab-studio.workers.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-27272a?style=flat-square)](./LICENSE)
[![Engine: alphaTab 1.9](https://img.shields.io/badge/Engine-alphaTab_1.9-27272a?style=flat-square)](https://alphatab.net/)
[![Languages: EN / 简体中文](https://img.shields.io/badge/Languages-EN_%7C_%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-27272a?style=flat-square)](#bilingual-support)

[Try Live Demo](https://opentab.opentab-studio.workers.dev) · [Core Features](#core-features) · [Workbooks](#curated-bilingual-workbooks) · [Quick Start](#quick-start) · [Deploy to Cloudflare](#cloudflare-workers-deployment) · [Architecture](./ARCHITECTURE.md)

<br />

<img src="./docs/assets/opentab-hero.jpg" alt="OpenTab — Interactive Guitar Tab & Practice Studio" width="100%" />

</div>

---

## Why OpenTab?

Most online guitar tab sites lock basic practice tools—slowing down a solo, looping 4 bars, muting a guitar track, or opening your own Guitar Pro files—behind monthly subscriptions and ads. **OpenTab puts every essential practice feature directly in your browser for free**, running 100% locally with zero accounts, zero paywalls, and zero server uploads for your personal files.

| Capability | Typical Paywalled Tab Sites | OpenTab |
| --- | --- | --- |
| Open local `GP3` / `GP4` / `GP5` / `GPX` / `GP` / `MusicXML` | Paid or unsupported | **Free · Local IndexedDB** |
| Playback speed (`25%–200%`) & Progressive BPM Trainer | Subscription required | **Free forever** |
| A–B & measure looping, Track Solo/Mute & Transpose | Subscription required | **Free forever** |
| Synchronized Virtual Fretboard & Cinematic Stage Mode | Limited / Paid | **Free · Real-time engine sync** |
| Real Web Audio Amp/Cabinet IR Tone + Studio SF3 + Original Audio Sync | Limited / Paid | **Free · Live DSP** |
| Bilingual Interactive Guitar Workbooks (96 lessons) | Separate course | **Built-in · EN & 简体中文** |

---

## Core Features

### 1. Interactive Tablature Player & Stage Mode
- **Full Format Support**: Powered by [`@coderline/alphatab`](https://alphatab.net/) v1.9 + SIL OFL-1.1 Bravura music font — opens `GP3`, `GP4`, `GP5`, `GPX`, `GP`, and `MusicXML` with authentic guitar articulations (bends, slides, hammer-ons/pull-offs, vibrato, harmonics, palm muting, tapping, whammy dips, alternate tunings).
- **Flexible Score Reading**: Combined (`Tab + Score`), `Tab Only`, and `Score Only` views; Vertical Page or Horizontal Continuous scroll; zoom (`50%–200%`); Dark, Light, and Classic Paper notation surfaces; click-to-seek and drag-to-loop directly on the score.
- **Cinematic Stage Mode**: Distraction-free scrolling tab ribbon + animated guitar neck visualizer designed for focused full-screen practice and jamming.
- **Synchronized Virtual Fretboard**: Driven directly by alphaTab's authoritative `playedBeatChanged` events (no fake UI timers), highlighting active and upcoming frets across 4–8 strings, custom tunings, capo bars, chord/scale overlays, and left-handed flip.

### 2. Pro Practice Controls & Multi-Track Mixer
- **Precision Practice Tools**: `25%–200%` pitch-preserving speed control, measure/A–B looping, **Progressive BPM Speed Trainer** (auto-ramps tempo after configurable loop repetitions with optional rest pauses), metronome, and count-in.
- **Studio Track Mixer**: Resizable inspector with Master volume, per-track volume (`0%–150%`), Solo, Mute, track visibility, semitone transposition (`-12` to `+12`), and per-song mixer persistence.
- **Named Loops & Section Mastery**: Bookmark hard sections, mark mastery (`Not Started` → `Mastered`), add measure notes, and record real timed practice sessions.

### 3. Studio Audio Engine, Guitar Tone Chain & Original Audio Sync
- **Calibrated Natural Guitar Vibrato**: Replaces alphaTab's overly wide default vibrato with realistic guitarist phrasing (`Natural` default, plus `Off`, `Subtle`, and `Expressive` presets).
- **Selectable SoundFont Soundbanks**:
  - **OpenTab Practice** (~1.9 MiB default): Custom practice bank combining Sonivox GM with sampled electric guitars from MuseScore General, reamped lead, velocity-sensitive pick layer, and separate muted samples (`Clean`, `Warm`, `Crunch`, `Lead` voices).
  - **Studio HQ · MuseScore General (SF3)** (38.1 MiB, MIT): Streamed on demand and cached locally in browser Cache API & IndexedDB.
  - **Sonivox Lite** (1.3 MiB, Apache-2.0) & **Custom Local `.sf2` / `.sf3` Import** with zero-interruption hot-swap.
- **Live Web Audio Amp & Cabinet Tone Chain**: Routes synthesized audio through drive/tube saturation, interactive Bass, Mid, Treble and Presence, stereo Guitar Cabinet IR (`ConvolverNode`), delay, room reverb, and dynamics limiting — with per-song saved voice overrides and tone settings (**Match this song** workflow).
- **Songsterr-Style `Synth / Original / Mix` Switcher**: Attach local `.mp3`, `.wav`, `.m4a`, `.ogg`, or `.flac` recordings you have permission to use (persisted per song in IndexedDB), detect native GP7/GP8 embedded backing tracks, blend `Original + Synth` with a live **Mix Balance** slider, and calibrate intro silence with millisecond **Sync Offset (`-5000 ms` to `+5000 ms`)**. Includes a built-in CC0 studio demo (`Emerald Groove`) to test immediately.

#### Audio Engine v2 · 监听与多点同步

- **Live Monitor** starts off on every connection. Plug a guitar into an instrument input, wear headphones, lower the output volume and enable input in **Play Along**. Choose Clean, Warm, Crunch or Lead and enable monitoring there or in Audio Studio. Disable hardware direct monitoring if you hear a doubled sound. Monitor latency depends on the device and browser. The input timing slider adjusts scoring only. The analyzer always receives the clean signal.
- **Auto-Level Songs** defaults to on. It estimates a synth trim from the score and limits it to −6 to +4 dB. It preserves mixer ratios and leaves the recording and monitor levels alone. The switch is saved locally. Different sound banks and playing styles can still differ in perceived loudness.
- **Multi-Point Sync (Fix Drift)** is available for attached recordings. Start with **Offset** for a constant intro delay. For drift, play in Mix or Original, open the sync section and tap **Mark Bar** on a downbeat. Check the displayed bar number before tapping. Add another landmark later in the song, then listen across the transition. Use ±20 ms to refine a point, × to delete it or Reset anchors to retain only the global offset. Wait for **Saved** before reloading. The recording must follow the score's bar order. Cuts, repeated sections with different timings and extreme tempo ratios may need an edited recording.
- **监听与校准**　请先戴好耳机并调低音量，在「接入跟弹」中启用输入，再选择独立的监听音色。监听默认关闭，评分始终使用干声。「自动平衡曲目音量」仅调整合成声部。绑定本地录音后，在混音或原声模式下展开「多点同步」，在目标小节第一拍标记。可用 ±20 毫秒微调，显示「已保存」后再刷新。全局偏移会整体移动所有标记。

The tube stage uses 4× oversampling and filtering to reduce aliasing. Browsers without the amp worklet use the native waveshaper. Browser pitch preservation and supported media rates vary. The score describes notes, dynamics and timing. An original recording supplies the performance and production details missing from the score. alphaTab mixes its voices to stereo before post-effects.



### 4. Curated Bilingual Workbooks

<img src="./docs/assets/opentab-workbooks.jpg" alt="OpenTab 3 Curated Bilingual Guitar Workbooks" width="100%" />

OpenTab includes **3 maintainer-curated, 100% original CC0 guitar workbooks** (18 chapters, **96 alphaTab-verified `.gp` exercises**) in both **English** and **简体中文**. Launching any exercise switches the Player into a dedicated **3-column Course Workspace**: collapsible Course Outline on the left, full alphaTab score in the center, and an Editorial Lesson Guide on the right (concept theory, fretting/picking mechanics, step-by-step drills, bar-by-bar notes, mistake-to-fix tips, persisted self-check checklist, 1-click **Ramp to Target BPM**, and `Complete & Next`).

| Workbook | Chapters | Exercises | Focus |
| --- | :---: | :---: | --- |
| **Heavy Metal Rhythm Guitar — Vol. 1**<br />`重金属节奏吉他 · 第一册` | Ch. 1–6 | **31** | Power chords, palm & left-hand muting, fourth dyads, syncopation, legato, rhythm bends, open chords, blues riffs |
| **Heavy Metal Rhythm Guitar — Vol. 2**<br />`重金属节奏吉他 · 第二册` | Ch. 7–12 | **32** | Movable barre chords, major/minor rock harmony, 16th-note gallops, CAGED voicings, pinch harmonics, triplets, odd meters, Drop D |
| **Heavy Metal Lead Guitar — Vol. 1**<br />`重金属主奏吉他 · 第一册` | Ch. 1–6 | **33** *(3-track)* | Minor pentatonic, full/half/1.5-step bends, vibrato, 16th-note speed picking, blues phrasing, Natural Minor, Dorian mode, sequences, harmonics, whammy, two-hand tapping |

### 5. Practice Analytics, Guitar Utilities & Tab Editor
- **Local-First Music Library**: Drag-and-drop multi-file GP/MusicXML import with SHA-256 duplicate detection, fuzzy search, multi-facet filters (genre, difficulty, tuning, key, format), favorites, collections, offline caching, and split lazy-loading storage.
- **Practice Dashboard & Routine Planner**: 100% real recorded telemetry (zero fake stats)—daily/weekly/total minutes, consecutive-day streaks, 12-week contribution heatmap, BPM progression, goals, and custom timed practice routines.
- **Chromatic Microphone Tuner**: Real Web Audio `getUserMedia` + YIN/CMNDF pitch detection, cents needle, alternate tuning presets, A4 calibration (`430–450 Hz`), noise gate, and reference tones.
- **Pro Metronome**: Web Audio lookahead scheduler with tap tempo, time signatures, subdivisions, clickable accent patterns, swing, silent-bar practice, and auto tempo ramp.
- **Chord & Scale Explorer + Circle of Fifths**: Powered by [`tombatossals/chords-db`](https://github.com/tombatossals/chords-db) (MIT) with **828 chords and 3,283 real guitar voicings**, fretboard overlays, Web Audio preview, and diatonic progression builder.
- **Online `.gp` Tablature Editor**: Edit frets, strings, rests, durations, measures, tracks, tunings, and tempo with `Cmd/Ctrl+Z` undo/redo, draft autosave, instant Player preview, and real binary `.gp` export.

### Bilingual Support
Switch instantaneously between **English** and **简体中文** (`EN / 中文`) from the Top Bar, Settings, or `Cmd/Ctrl + K` Command Palette—without unmounting the score, stopping playback, or reloading SoundFonts. Persists in `localStorage` and covers all UI screens plus all 96 workbook lessons.

---

## Live Play · 接入跟弹

1. Open **Play Along** on the player dock or in Stage cinema mode. Use HTTPS or localhost and enable input to grant microphone access. Audio is analyzed locally in an AudioWorklet. OpenTab does not record the input. Monitoring is opt-in. Turning input off or leaving the player releases the stream.
2. Select the interface and **Ch 1**, **Ch 2** or **Mix**. Use Ch 1 on mono microphones. Some browsers expose only a mono mix. Wear headphones to prevent backing audio from registering as your playing. Set gain below clipping and the gate just above idle noise. Auto-mute temporarily silences the selected synthesized guitar (GM 24–31), leaving other tracks and any original recording audible.
3. Pause, select **Calibrate** and pick once with each of four clicks. The median delay includes your response time. Retry missed clicks or adjust manually within 0–150 ms. Recalibrate when changing devices. The saved delay is subtracted before comparing attacks to the playback clock.
4. **Score** follows the first displayed track. Standard awards 100 points within ±40 ms and 75 through ±85 ms with the correct pitch (±40 cents for singles). Slower playback widens the timing windows. Silence, wrong pitches and missed attacks earn zero. Accuracy is points divided by possible points. Pitch match counts verified targets and average offset uses measured attempts only. A song ending, loop wrap or manual stop after at least eight judgments opens a report. Retry the weakest bar and its adjacent difficult bar if present. Practice shows last and best results stored locally per song, including loop attempts.
5. **Wait** holds at each target until a fresh attack matches for about 45 ms. A late correction releases playback without retroactive credit. Switch to Score to continue freely.

**接入跟弹**　戴上耳机，在播放器或影院模式中开启输入。选好设备和实际插线的通道，调节增益和噪声门，避免削波。暂停后跟随四声提示各拨一次弦，必要时手动微调延迟。评分模式下可从结算面板直接循环薄弱小节。等待模式会标出目标品位，音高稳定匹配后继续播放。输入音频仅在本机分析，离开播放器时释放设备。

### Detection limits and testing

YIN tracks singles at A4 = 440 Hz. A score-guided Goertzel bank checks expected chord pitches, including their octave placement. Attacks within 25 ms in a bar are grouped. Tied continuations and dead notes are skipped. Bends are checked at the target pitch, without grading the full curve. Quiet legato transitions, wide strums, dense distorted chords, weak bass fundamentals and speaker bleed can confuse detection. A microphone cannot identify who produced a matching note.

Run `npm test` for deterministic PCM and scoring cases and `npm run test:e2e` for Chromium checks including stereo Web Audio input, blocked permissions, localization, Wait and silent loops. These tests use generated signals. Real interface latency, routing and guitar performance still need hardware checks.

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, TypeScript (strict), Vite 8, Tailwind CSS 4, Radix UI, Zustand, Lucide Icons |
| **Music & Audio** | `@coderline/alphatab` v1.9, Web Audio API DSP (`GuitarToneChain`, CMNDF tuner, lookahead metronome), SF2/SF3 SoundFonts |
| **Local Storage** | IndexedDB (imported tabs, offline scores, SoundFont & backing audio cache), Cache API, `localStorage` |
| **Edge / Hosting** | Cloudflare Workers Static Assets + Edge `HTMLRewriter` SEO + allowlisted streaming SF3 edge proxy |
| **Testing & Lint** | Vitest, Playwright (Chromium desktop + 390px mobile), Pytest (`pipeline/`), `oxlint` |

---

## Quick Start

```bash
git clone <your-repo-url>
cd opentab
npm install
npm run dev
```

Open `http://localhost:5173` in your browser—no backend, database, or API keys required.

### Development & Verification Scripts

```bash
npm run lint                                          # oxlint (0 warnings, 0 errors)
npm run build                                         # TypeScript check + Vite production bundle
npm test                                              # Vitest unit tests
npm run test:e2e                                      # Playwright E2E suite (desktop + 390px mobile)
python3 -m pytest pipeline/tests/test_pipeline.py -v  # Python open-dataset pipeline tests

npm run books:generate                                # Compile all 3 bilingual workbooks (.gp + book.json + book.zh.json)
npm run books:sync                                    # Verify all public/books/*/exercises/* via alphaTab & sync catalog.json
npm run catalog:import                                # Incrementally import open datasets (Mutopia, GuitarSet, chords-db)
npm run catalog:verify                                # Verify every catalog score parses cleanly in alphaTab
```

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` | Open global Command Palette |
| `Space` | Play / Pause |
| `←` / `→` | Seek backward / forward |
| `L` | Toggle A–B / measure loop |
| `M` | Toggle metronome |
| `F` | Toggle fullscreen practice mode |
| `⌘Z` / `⌘⇧Z` | Undo / Redo inside Tab Editor |
| `Esc` | Exit fullscreen or close open dialogs/panels |

---

## Cloudflare Workers Deployment

OpenTab deploys directly to **Cloudflare Workers (`*.workers.dev` or custom domain)** on the **free tier with zero R2 required**:

- **Workers Static Assets (`dist/`)** serves the SPA, Web Workers, AudioWorklets, fonts, scores, workbooks, `practice.sf3` (~1.9 MiB), and `sonivox.sf2` (~1.3 MiB).
- **Allowlisted Upstream Proxy + Edge Cache (`worker/index.ts`)**: `public/.assetsignore` excludes `soundfont/MuseScore_General.sf3` (38.1 MiB, above Static Assets' 25 MiB per-file cap). Requests to `/soundfont/MuseScore_General.sf3` stream directly (`response.body`, zero Worker memory buffering) from MuseScore's official MIT-licensed OSUOSL mirror (`ftp.osuosl.org` with `ftp-chi.osuosl.org` fallback) with `HEAD`, HTTP `Range` (`206`), Cloudflare Edge Cache, and browser IndexedDB caching.
- **Edge SEO (`worker/seo.ts`)**: Injects route-specific titles, descriptions, canonical URLs, Open Graph tags, and JSON-LD structured data at the edge via `HTMLRewriter`.

```bash
# 1. Authenticate Wrangler once
npx wrangler login

# 2. Build & deploy directly to Cloudflare Workers (no R2 needed)
npm run cf:deploy
```

> **Optional Self-Hosted R2 Mirror**: `worker/index.ts` keeps `env.SOUNDFONTS?: R2Bucket` optionally supported. If you enable R2, add an `r2_buckets` binding named `SOUNDFONTS` in `wrangler.jsonc`, create `opentab-soundfonts`, run `npm run soundfonts:upload`, and redeploy with `npm run cf:deploy`.

---

## Technical Limitations & Roadmap

- **Deferred Features**: Audio performance recording, polyphonic transcription, and optional community backend/cloud sync are planned in [ROADMAP.md](./ROADMAP.md) and [TASKS.md](./TASKS.md). No placeholder UI or simulated AI results are shipped.
- **Per-Track Panning**: alphaTab's public browser synthesizer API exposes per-track volume, mute, solo, and pitch transposition rather than live stereo pan sliders; pan controls are intentionally omitted rather than faked.

---

## Licensing & Copyright Policy

OpenTab strictly separates application source code from hosted musical content:

- **Application Source Code**: [MIT License](./LICENSE)
- **Third-Party Libraries, SoundFonts & Fonts**: [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) (respecting alphaTab `MPL-2.0`, Bravura `SIL OFL-1.1`, Sonivox `Apache-2.0`, MuseScore General `MIT`, and `chords-db` `MIT`)
- **Curated Workbooks**: 100% original `CC0-1.0` study exercises authored for OpenTab (`public/books/`)
- **User-Imported Tabs**: Parsed locally in the browser and stored exclusively in the user's local IndexedDB—never uploaded or redistributed. Do not distribute copyrighted commercial tablature publicly without authorization.

See [ARCHITECTURE.md](./ARCHITECTURE.md) and [CONTRIBUTING.md](./CONTRIBUTING.md) for engineering guidelines.
