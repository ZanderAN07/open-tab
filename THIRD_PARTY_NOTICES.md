# Third-Party Notices & Asset Licenses

OpenTab builds on open-source software and properly licensed music typography and audio assets. All direct dependencies and bundled assets have been verified for open-source compatibility.

---

## Core Music Engine & Bundled Media Assets

### 1. alphaTab (`@coderline/alphatab` & `@coderline/alphatab-vite` v1.9.0)
- **Author**: Daniel Kuschny / CoderLine
- **License**: Mozilla Public License 2.0 (`MPL-2.0`)
- **Repository**: https://github.com/CoderLine/alphaTab
- **Notice**: OpenTab consumes alphaTab as an unmodified npm dependency via `MusicEngineAdapter`. Any modifications to alphaTab source files themselves must remain governed by `MPL-2.0`.

### 2. Bravura Music Font (bundled with alphaTab)
- **Author**: Steinberg Media Technologies GmbH
- **License**: SIL Open Font License 1.1 (`SIL OFL-1.1`)
- **Notice**: Used to render SMuFL-compliant music notation and tablature glyphs. Full license text is preserved alongside the font assets (`Bravura-OFL.txt`).

### 3. Sonivox General MIDI SoundFont (`sonivox.sf2`, bundled with alphaTab)
- **Copyright**: Copyright (c) 2004–2006 Sonic Network Inc.
- **License**: Apache License, Version 2.0 (`Apache-2.0`)
- **Notice**: Derived from the Sonivox EAS General MIDI sound set (~1.3 MB) and redistributed under Apache-2.0 as OpenTab's fast-loading `Sonivox Lite` fallback bank.

### 4. MuseScore General SoundFont (`MuseScore_General.sf3`, v0.2)
- **Authors**: S. Christian Collins (MuseScore adaptation, Copyright (c) 2018–2019), derived from FluidR3Mono by Michael Cowgill (Copyright (c) 2014–2017) and FluidR3 by Frank Wen (Copyright (c) 2000–2002, 2008), with Temple Blocks by Ethan Winer (2002) and Drumline Cymbals by Michael Schorsch (2016).
- **Upstream**: https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/ (`39,900,972` bytes / ~38.1 MB compressed SF3)
- **License**: `MIT` (full upstream license text preserved in `public/licenses/MuseScore-General.md`)
- **Notice**: Powers OpenTab's `Studio HQ (SF3)` soundbank preset with richer electric/acoustic guitars, bass, and studio drum samples. In Cloudflare Workers deployments, `worker/index.ts` streams `MuseScore_General.sf3` from the official OSUOSL mirror (`ftp.osuosl.org` / `ftp-chi.osuosl.org`) via Cloudflare Edge Cache (or an optional self-hosted R2 bucket), and OpenTab caches it locally in browser Cache API & IndexedDB after initial load.

### 5. OpenTab Original Audio Demo & Synthesized Cabinet IR DSP (`public/audio/`, `src/engines/guitarToneChain.ts`)
- **License**: `CC0-1.0` / `MIT` (Original OpenTab Compositions & DSP)
- **Notice**: Original 8-bar CC0 guitar rock study (`studio-demo-emerald-groove.{gp,wav}`) and mathematically synthesized Guitar Cabinet / Room Reverb impulse responses generated cleanly at runtime with zero third-party proprietary IR assets.

---

## Direct Application Dependencies

| Package | Version | License |
| --- | --- | --- |
| `@coderline/alphatab` | 1.9.0 | MPL-2.0 |
| `react` | 19.3.1 | MIT |
| `react-dom` | 19.3.1 | MIT |
| `zustand` | 5.1.0 | MIT |
| `lucide-react` | 1.90.0 | ISC |
| `@radix-ui/react-dialog` | 1.3.4 | MIT |
| `@radix-ui/react-slider` | 1.6.4 | MIT |
| `@radix-ui/react-tooltip` | 1.4.4 | MIT |
| `class-variance-authority` | 0.7.1 | Apache-2.0 |
| `clsx` | 2.1.1 | MIT |
| `tailwind-merge` | 3.7.3 | MIT |

## Direct Development & Testing Dependencies

| Package | Version | License |
| --- | --- | --- |
| `@coderline/alphatab-vite` | 1.9.0 | MPL-2.0 |
| `vite` | 8.4.2 | MIT |
| `@vitejs/plugin-react` | 6.3.1 | MIT |
| `tailwindcss` / `@tailwindcss/vite` | 4.3.5 | MIT |
| `typescript` | 7.0.2 | Apache-2.0 |
| `vitest` | 4.1.12 | MIT |
| `@testing-library/react` | 16.3.3 | MIT |
| `@testing-library/jest-dom` | 6.9.1 | MIT |
| `@testing-library/user-event` | 14.6.15 | MIT |
| `jsdom` | 29.1.1 | MIT |
| `fake-indexeddb` | 6.2.9 | Apache-2.0 |
| `@playwright/test` | 1.66.0 | Apache-2.0 |
| `oxlint` | 1.97.0 | MIT |

---

## Bundled Open Music Datasets & Repertoire Licenses

OpenTab enforces a strict allowlist of legally redistributable licenses for all public catalog entries (`Public Domain`, `PDM-1.0`, `CC0-1.0`, `CC-BY-3.0`, `CC-BY-4.0`, `CC-BY-SA-3.0`, `CC-BY-SA-4.0`, `MIT`). Every imported score carries explicit source URL, attribution, SHA-256 hash, license metadata, and fingering verification status.

### 1. OpenTab Original Samples (`public/samples/`)
- **License**: `CC0-1.0` (Public Domain Dedication)
- **Content**: Original compositions created for OpenTab (`emerald-drive.gp`, `midnight-arpeggio.gp`, `velvet-groove.gp`, `autumn-etude.musicxml`).

### 2. Guitar Chord Database (`public/data/chords-db.json`)
- **Upstream**: https://github.com/tombatossals/chords-db (`lib/guitar.json`)
- **License**: `MIT`
- **Content**: 828 guitar chords and 3,283 playable guitar voicings with barre indicators, fingerings, and MIDI pitches. Powers OpenTab's Chord Explorer, interactive SVG chord diagrams, Virtual Fretboard chord overlays, and Circle of Fifths Progression Builder.

### 3. Mutopia Project Classical Guitar Catalog (`public/catalog/scores/mutopia-*.musicxml`)
- **Upstream**: https://www.mutopiaproject.org/ (https://github.com/MutopiaProject/MutopiaProject)
- **Licenses**: Verified per-piece from upstream RDF metadata (`Public Domain`, `CC-BY-3.0`, `CC-BY-4.0`, `CC-BY-SA-3.0`, `CC-BY-SA-4.0`). Pieces with incompatible or unverified licenses are automatically rejected and logged in `public/catalog/report.json`.
- **Attribution**: Preserved per-piece (composer, typesetter/maintainer, upstream Mutopia ID, and source URL).
- **Tablature Note**: MIDI source arrangements converted to MusicXML 3.1 tablature via OpenTab's Viterbi dynamic-programming fingering solver are transparently labeled `fingeringStatus: "estimated"`.

### 4. GuitarSet Performance Dataset (`public/catalog/scores/guitarset-*.musicxml`)
- **Upstream**: https://github.com/marl/GuitarSet · Zenodo Record `3371780`
- **Citation**: Qingyang Xi, Rachel M. Bittner, Johan Pauwels, Xuzhou Ye, and Juan P. Bello, *"GuitarSet: A Dataset for Guitar Transcription"*, ISMIR 2018.
- **License**: `CC-BY-4.0`
- **Content**: Real hexaphonic per-string recorded guitar solo and comping performances across Rock, Jazz, Bossa Nova, Funk, and Singer-Songwriter styles. Because upstream JAMS annotations record exact string and fret positions, these scores preserve authentic guitar fingerings (`fingeringStatus: "verified"`).

### 5. PDMX (`no_license_conflict` subset — Optional Pipeline Dataset)
- **Upstream**: https://github.com/pnlong/PDMX · Zenodo Record `15571083`
- **License**: `CC-BY-4.0` (filtered strictly to `subset:no_license_conflict` with internal MusicXML `<rights>` verification)
- **Availability**: Supported by `pipeline/importers/pdmx.py` via `--dataset pdmx --pdmx-dir <path>` so developers can ingest additional hundreds or thousands of verified guitar/bass MusicXML scores without forcing a multi-gigabyte archive download to launch OpenTab.

### 6. DadaGP (Research-Only Compatibility Policy)
- **Upstream**: https://github.com/dada-bots/dadaGP
- **Policy**: **Never publicly redistributed.** `pipeline/importers/dadagp.py` evaluates local DadaGP `.gp` files strictly as `visibility: "research_only"` and `redistributable: false`, never copying copyrighted Guitar Pro arrangements into `public/`.

## Stage typography

Stage uses Instrument Serif Regular from `@fontsource/instrument-serif`. Copyright 2022 The Instrument Serif Project Authors. The [SIL Open Font License 1.1](public/licenses/InstrumentSerif-OFL.txt) ships with the font.

### OpenTab Practice SoundFont

OpenTab modifies the [Sonivox GM SF3 distributed with alphaTab](https://www.npmjs.com/package/@coderline/alphatab) and electric guitar samples from [MuseScore General v0.2](https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/). The resulting file is `public/audio/practice.sf3`. This bank is separate from the CC0 composition above.

- Sonivox EAS, copyright 2004–2006 Sonic Network Inc., supplies the General MIDI base. The [Apache License 2.0](public/licenses/Apache-2.0.txt) applies to this material.
- MuseScore General, derived from FluidR3 and FluidR3Mono, supplies the guitar samples. The [MIT terms and upstream credits](public/licenses/MuseScore-General.md) apply to this material. Retain both license files when distributing the bank.
- OpenTab replaces the instrument zones for zero-based General MIDI programs 26–30. It revoices clean, neck, palm-muted and overdriven instruments, layers a velocity-dependent pick sound, and generates the lead samples by processing the clean recordings. No released song recordings, proprietary amplifier models or third-party cabinet responses are included in the bank.
- To rebuild, place the alphaTab Sonivox SF3 from `node_modules/@coderline/alphatab/dist/soundfont/` and MuseScore General v0.2 SF3 in `public/soundfont/` under their original filenames, install Python packages `numpy`, `scipy` and `soundfile` with Vorbis support, then run `python3 scripts/build-practice-bank.py`. This is an optional offline step. Playback uses the checked-in SF3 and requires no Python installation.
