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
- **Notice**: Derived from the Sonivox EAS General MIDI sound set and redistributed under Apache-2.0 to provide client-side Web Audio instrument synthesis.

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

## Bundled Sample Musical Content

All sample `.gp` and `.musicxml` files included in `public/samples/` are original compositions created for OpenTab and dedicated to the public domain under `CC0-1.0`. No copyrighted third-party tablatures are included in this repository.
