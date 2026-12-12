# OpenTab Architecture

## 1. Architectural Principles

OpenTab is designed as a **local-first, modular, strictly typed web application** with a clear separation between music notation/synthesis internals, application state, local persistence, and UI presentation.

Core design rules:
- **Engine Encapsulation**: `@coderline/alphatab` is strictly isolated behind `MusicEngineAdapter` (`src/engines/MusicEngineAdapter.ts`). React components and Zustand stores never import low-level alphaTab classes directly.
- **Single Authoritative Clock**: Playback position, active measure/beat, cursor synchronization, and loop boundaries come exclusively from the music engine (`playerPositionChanged`, `playerStateChanged`, `playedBeatChanged`, `playbackRangeChanged`). No UI `setInterval` timers are used to simulate playback progress.
- **Deterministic Resource Disposal**: Changing songs or unmounting the notation viewport cleanly unsubscribes event listeners, stops audio synthesis, and disposes `AlphaTabApi` workers/worklets (`destroy()`).
- **Local-First by Default**: Phase 1 runs 100% client-side with zero backend or account requirements. Imported Guitar Pro / MusicXML binaries are stored locally in IndexedDB.
- **Modular Monolith Backend (Phase 3)**: When community features are introduced, a single FastAPI + PostgreSQL + S3-compatible object storage service is added behind versioned REST APIs without unnecessary microservices.

---

## 2. Frontend Module Boundaries

```text
src/
├── components/
│   └── ui/                  # Reusable minimalist UI primitives (Radix + Tailwind)
├── engines/
│   ├── MusicEngineAdapter.ts        # Engine-agnostic interface & event contracts
│   └── AlphaTabEngineAdapter.ts     # Concrete @coderline/alphatab v1.9 implementation
├── features/
│   ├── player/              # Transport bar, timeline scrubber, speed/BPM, A-B loop, metronome
│   ├── notation/            # Notation viewport, zoom, fullscreen, error/loading states
│   ├── mixer/               # Track switcher, volume, solo, mute, tuning & song metadata
│   ├── library/             # Local file import, search/filter, favorites, recent, bundled originals
│   ├── fretboard/           # (Phase 2) Interactive synchronized virtual fretboard
│   ├── practice/            # (Phase 2) Progressive BPM trainer, streaks, heatmap dashboard
│   └── community/           # (Phase 3) Submissions, revisions, ratings, reports, moderation
├── hooks/                   # Global keyboard shortcuts, theme sync, media queries
├── services/
│   ├── localLibraryDb.ts    # IndexedDB storage for binary tabs, favorites, recents
│   └── sampleCatalog.ts     # Original, legally redistributable bundled tablature metadata
├── stores/
│   ├── playerStore.ts       # Authoritative synced playback, track mixer, loop, and tempo state
│   ├── libraryStore.ts      # Library items, search/filter queries, active tab selection
│   └── uiStore.ts           # Theme (dark/light), sidebar/mixer visibility, fullscreen, modals
├── types/
│   ├── music.ts             # ScoreMetadata, TrackInfo, MeasureInfo, PlaybackRange, PlayerState
│   └── library.ts           # LibraryTabRecord, LibraryView, ImportValidationResult
└── utils/
    ├── fileValidation.ts    # Extension, size, and binary signature checks for GP/MusicXML
    ├── musicMath.ts         # Speed <-> BPM conversion, time formatting, tuning labels
    └── cn.ts                # Tailwind class merging helper
```

---

## 3. MusicEngineAdapter Contract

```mermaid
flowchart LR
  UI["React UI Components"] --> Stores["Zustand Stores"]
  Stores --> Adapter["MusicEngineAdapter Interface"]
  Adapter --> Impl["AlphaTabEngineAdapter"]
  Impl --> AlphaTab["@coderline/alphatab (Worker + AudioWorklet + Sonivox SF2)"]
  AlphaTab -- "Authoritative Events" --> Impl
  Impl -- "Typed Domain Events" --> Stores
```

### Key Responsibilities of `AlphaTabEngineAdapter`
1. **Initialization & Asset Routing**:
   - Uses `@coderline/alphatab-vite` to bundle web workers, audio worklets, Bravura SMuFL music fonts (`/font/`), and the Apache-2.0 Sonivox General MIDI SoundFont (`/soundfont/sonivox.sf2`).
   - Configures `player.scrollElement` to the notation viewport container so auto-scroll works inside the fixed workspace shell without scrolling the outer document.
2. **Score Loading & Validation**:
   - Loads binary `Uint8Array` / `ArrayBuffer` payloads via `api.load(data)`.
   - Handles both synchronous rejections and asynchronous `api.error` events, translating engine errors into clear, actionable user messages.
   - Extracts normalized domain metadata (`ScoreMetadata`, `TrackInfo[]`, `MeasureInfo[]` including tick boundaries per measure so measure-based looping maps directly to alphaTab MIDI ticks).
3. **Playback & Practice Controls**:
   - `play()`, `pause()`, `playPause()`, `stop()`, `restart()`
   - `seekToTime(ms)`, `seekToTick(tick)`
   - `setPlaybackSpeed(ratio)` (clamped `0.25` to `2.00`, synced with custom BPM calculation)
   - `setLooping(enabled)` and `setPlaybackRange(range | null)` (supports A-B tick range, measure-to-measure range, and drag-selection directly on notation via `playbackRangeChanged`)
   - `setMetronomeVolume(0..1)` and `setCountInVolume(0..1)`
   - `renderTracks(trackIndices)`, `setTrackVolume(index, volume)`, `setTrackMute(index, muted)`, `setTrackSolo(index, solo)`
4. **Notation Appearance**:
   - `setZoom(scale)` updates `settings.display.scale`, calls `updateSettings()`, and re-renders.
   - `setTheme(theme)` updates `settings.display.resources` (staff lines, bar separators, primary/secondary glyphs, score info, bar numbers) for high-contrast Light and Dark studio modes.
5. **Lifecycle & Disposal**:
   - `dispose()` stops playback, removes all event listeners, and calls `api.destroy()`.

---

## 4. Local Persistence Schema (Phase 1 — IndexedDB)

Database: `opentab_local_v1`

- Object store `tabs` (keyPath: `id`):
  - `id: string` (UUID or stable bundled ID)
  - `source: 'bundled' | 'local'`
  - `fileName: string`
  - `format: 'gp3' | 'gp4' | 'gp5' | 'gpx' | 'gp' | 'musicxml'`
  - `fileSize: number`
  - `title: string`
  - `artist: string`
  - `album?: string`
  - `tempo: number`
  - `trackCount: number`
  - `tracksSummary: string[]`
  - `tuningLabel: string`
  - `license: string`
  - `isFavorite: boolean`
  - `addedAt: number`
  - `lastPlayedAt: number | null`
  - `data?: ArrayBuffer` (present for local user imports; bundled tabs are fetched on demand from `/samples/`)

No personal data or user-imported files ever leave the browser in Phase 1.

---

## 5. Relational Database Schema (Phase 3 — PostgreSQL / SQLAlchemy)

Designed ahead of Phase 3 to support community contributions, versioning, licensing, and practice analytics:

```mermaid
erDiagram
  USERS ||--o{ TABS : uploads
  USERS ||--o{ TAB_VERSIONS : authors
  USERS ||--o{ FAVORITES : bookmarks
  USERS ||--o{ COLLECTIONS : owns
  USERS ||--o{ PRACTICE_SESSIONS : logs
  USERS ||--o{ PRACTICE_GOALS : sets
  USERS ||--o{ CONTRIBUTIONS : submits
  USERS ||--o{ COMMENTS : writes
  USERS ||--o{ REPORTS : files
  ARTISTS ||--o{ SONGS : performs
  SONGS ||--o{ TABS : has
  CONTENT_LICENSES ||--o{ TABS : governs
  TABS ||--o{ TAB_VERSIONS : versions
  TAB_VERSIONS ||--o{ TRACKS : contains
  TABS ||--o{ FAVORITES : bookmarked_in
  TABS ||--o{ COMMENTS : discussed_in
  TABS ||--o{ REPORTS : flagged_by
  TABS ||--o{ CONTRIBUTIONS : improved_by
```

Core tables & key metadata:
1. `users`: `id`, `email`, `username`, `display_name`, `avatar_url`, `auth_provider`, `role`, `created_at`
2. `artists`: `id`, `name`, `slug`, `country`, `created_at`
3. `songs`: `id`, `artist_id`, `title`, `slug`, `genre`, `release_year`, `default_bpm`, `created_at`
4. `content_licenses`: `id`, `spdx_code`, `name`, `url`, `allows_redistribution`, `requires_attribution`, `summary`
5. `tabs`: `id`, `song_id`, `owner_id`, `license_id`, `visibility` (`public` | `unlisted` | `private`), `status` (`active` | `under_review` | `removed`), `source_attribution`, `difficulty`, `primary_tuning`, `current_version_id`, `created_at`, `updated_at`
6. `tab_versions`: `id`, `tab_id`, `version_number`, `author_id`, `storage_key`, `file_format`, `file_sha256`, `file_size_bytes`, `changelog`, `created_at`
7. `tracks`: `id`, `tab_version_id`, `track_index`, `name`, `instrument_program`, `is_percussion`, `tuning_midi`, `capo`
8. `favorites`: `user_id`, `tab_id`, `created_at`
9. `collections`: `id`, `owner_id`, `name`, `description`, `visibility`, `created_at` (+ `collection_items` join table)
10. `practice_sessions`: `id`, `user_id`, `tab_id`, `started_at`, `duration_seconds`, `average_speed`, `max_bpm`, `loop_start_bar`, `loop_end_bar`
11. `practice_goals`: `id`, `user_id`, `tab_id`, `target_bpm`, `daily_minutes_target`, `deadline`, `completed_at`
12. `contributions`: `id`, `tab_id`, `author_id`, `base_version_id`, `proposed_storage_key`, `summary`, `status` (`open` | `approved` | `rejected`), `reviewed_by`, `reviewed_at`
13. `comments`: `id`, `tab_id`, `user_id`, `parent_id`, `bar_number`, `body`, `rating`, `created_at`
14. `reports`: `id`, `tab_id`, `reporter_id`, `reason` (`copyright` | `inaccurate` | `corrupted` | `other`), `details`, `status` (`open` | `investigating` | `resolved` | `dismissed`), `resolved_by`, `resolved_at`

---

## 6. Technical Risks & Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| **Browser Autoplay Policy** blocks `AudioContext` before user interaction | Audio fails to start if triggered programmatically | Only invoke `play()`/`playPause()` on explicit user gestures (clicks/shortcuts); show clear player-ready state after SoundFont loads. |
| **Vite 8 / Worker / AudioWorklet Bundling** breaks alphaTab worker paths | Rendering or synth fails in dev or production build | Use official `@coderline/alphatab-vite@1.9.0` (verified peer compatibility with Vite 8) and test both `vite dev` and `vite build` + `vite preview`. |
| **Dark Mode SVG Contrast** | Default alphaTab dark-on-transparent glyphs become invisible in dark mode | Dynamically reconfigure `display.resources` colors (`mainGlyphColor`, `secondaryGlyphColor`, `staffLineColor`, `barSeparatorColor`, `barNumberColor`, `scoreInfoColor`) and style `.at-cursor-bar`, `.at-cursor-beat`, `.at-selection` via CSS variables. |
| **Invalid / Corrupted Tab Files** | Uncaught exceptions freeze the player or leave stale scores rendered | Pre-validate extension/size, catch synchronous & async `api.error` events, expose clear dismissible errors, and preserve stable UI state. |
| **SoundFont / Asset Licensing** | Legal exposure if third-party assets lack compatible licenses | Bundle only alphaTab's official Apache-2.0 `sonivox.sf2` and SIL OFL-1.1 Bravura font; author 100% original sample tabs under CC0 / MIT. |
| **Memory Leaks on Song Switching** | Multiple audio contexts or workers accumulate | Reuse a single managed `AlphaTabApi` per mounted notation viewport when switching scores, and strictly call `dispose()` on unmount. |

---

## 7. Open Music Library, Catalog Architecture & Automated Import Pipeline

### Split Metadata & Lazy Score Loading
To keep startup instant and avoid loading hundreds or thousands of scores into browser memory:
1. **Compact Metadata Index (`public/catalog/index.json`)**: Contains the unified 21-field `ScoreCatalogEntry` records (ID, title, artist, composer, genre, key, BPM, duration, time signature, difficulty, instruments, guitar tuning, track/measure counts, format, SHA-256 hash, source URL, license, attribution, import date, verification status, `fingeringStatus`, and `estimatedFields`).
2. **On-Demand Score Payloads (`public/catalog/scores/*.musicxml` & `public/samples/*`)**: Individual score binaries are fetched lazily only when a user opens a song in the Player or explicitly clicks **Cache Offline** on the Song Detail page.
3. **Two-Tier Caching**:
   - **In-memory LRU Cache (`src/services/catalogService.ts`)**: Keeps the 24 most recently accessed score `ArrayBuffer`s in RAM for zero-latency switching.
   - **IndexedDB Offline Cache (`src/services/localLibraryDb.ts`)**: Persists user-imported files, user favorites/collections/notes/mastery, and explicitly offline-cached catalog scores across refreshes without requiring an account.
4. **Lazy Chord Database (`public/data/chords-db.json`)**: Loaded on demand by `src/services/chordsDbService.ts` only when the user opens Tools (Chords/Circle of Fifths) or enables a Chord Overlay on the Virtual Fretboard.

### Automated Python Pipeline (`pipeline/`)
```text
pipeline/
├── models.py             # Unified 21-field ScoreCatalogEntry & ImportDatasetStats
├── license_verifier.py   # Strict open-license allowlist + NC/ND/copyright conflict rejection
├── midi_parser.py        # Pure-Python SMF Format 0/1 parser
├── tab_converter.py      # Viterbi DP guitar string/fret assignment solver
├── musicxml_writer.py    # MusicXML 3.1 TAB writer (<technical><string>/<fret>)
├── difficulty.py         # Musical difficulty, technique extraction & SHA-256 hashing
├── cli.py                # Resumable CLI (--dataset, --limit, --dry-run, --resume)
└── importers/
    ├── chords_db.py      # tombatossals/chords-db (MIT)
    ├── mutopia.py        # Mutopia Project classical guitar catalog (PD / CC)
    ├── guitarset.py      # GuitarSet Zenodo hexaphonic JAMS annotations (CC-BY-4.0)
    ├── pdmx.py           # PDMX no_license_conflict MusicXML subset (CC-BY-4.0)
    └── dadagp.py         # Local DadaGP research-only evaluator (never published)
```
### 8. Studio Audio Engine: SoundFont Hot-Swap & Original Audio Sync
- **Strict Adapter Encapsulation**: All `@coderline/alphatab` audio APIs (`loadSoundFont`, `PlayerMode.EnabledSynthesizer`, `PlayerMode.EnabledBackingTrack`, `PlayerMode.EnabledExternalMedia`, `IExternalMediaSynthOutput`, `IExternalMediaHandler`, and `score.backingTrack`) remain strictly inside `src/engines/AlphaTabEngineAdapter.ts`.
- **SoundFont Caching & Custom Banks (`src/services/audioAssetDb.ts`, `src/stores/audioStore.ts`)**: `opentab_audio_assets_v1` IndexedDB stores both the downloaded `Studio HQ (MuseScore_General.sf3)` cache and user-imported `.sf2`/`.sf3` banks so subsequent sessions hot-load directly from local storage without network re-downloads.
- **Original Audio & Mix Synchronization**:
  - **Original Mode**: Uses alphaTab's native `PlayerMode.EnabledExternalMedia` (for user-bound local audio / CC0 demo) or `PlayerMode.EnabledBackingTrack` (for GP7/GP8 embedded audio). An `HTMLAudioElement` with `preservesPitch = true` acts as the authoritative audio clock, forwarding `audio.currentTime` (adjusted by persisted `syncOffsetMs`) into `IExternalMediaSynthOutput.updatePosition()` so alphaTab drives cursor movement, auto-scrolling, click-to-seek, Virtual Fretboard highlights, and A–B loops natively.
  - **Mix Mode**: Runs `PlayerMode.EnabledSynthesizer` (retaining full per-track Solo/Mute/Volume/Transpose + Metronome) while locking the bound `HTMLAudioElement` to alphaTab's authoritative `playerPositionChanged` / `playerStateChanged` events with an equal-power `mixBalance` crossfader.
- **Calibrated Guitar Vibrato (`src/engines/vibratoPresets.ts`)**: Overrides alphaTab's default organ-like vibrato (`noteSlightAmplitude: 0.5`, `beatSlightAmplitude: 2`) with natural guitarist phrasing (`Natural`: `0.2` / `420`, `0.38` / `320`, `0.28` / `440`, `0.52` / `360`) plus `Off`, `Subtle`, and `Expressive` presets applied via `settings.player.vibrato` + `api.loadMidiForScore()`.
- **Real Web Audio Amp & Cabinet IR Tone Chain (`src/engines/guitarToneChain.ts`)**: Encapsulated strictly inside `src/engines/`, `AlphaTabEngineAdapter` routes alphaTab's live `AlphaSynthAudioWorkletOutput` (`AudioWorkletNode`) / `AlphaSynthScriptProcessorOutput` output node through `GuitarToneChain` (`Input Gain → 4× Oversampled Asymmetric Tube WaveShaper → 3-Band Biquad EQ → Synthesized Stereo Cabinet IR Convolver → Stereo Room Reverb Convolver → Protective Dynamics Compressor → destination`), with safe automatic fallback to direct `ctx.destination` if a restricted browser blocks node rerouting. All cabinet and room impulse responses are original CC0 mathematical DSP models generated at runtime with zero external binary bloat.
