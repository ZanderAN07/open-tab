# OpenTab

A free, open-source, local-first guitar tablature player and practice studio in the browser.

**[Launch OpenTab →](https://opentab.opentab-studio.workers.dev)** · [Architecture](./ARCHITECTURE.md) · [Roadmap](./ROADMAP.md) · [Third-Party Notices](./THIRD_PARTY_NOTICES.md)

![OpenTab Stage View](./docs/assets/stage.jpg)

---

## Highlights

- **Stage & Score Playback** — Open `GP3`, `GP4`, `GP5`, `GPX`, `GP`, and `MusicXML` locally via [alphaTab](https://alphatab.net/). Switch seamlessly between the animated **Stage** fretboard view and full **Tab / Score / Tab + Score** engraving.
- **Play Along (Live Guitar Input)** — Plug a guitar in via USB audio interface or mic for low-latency AudioWorklet pitch/chord verification, **Score** mode (`Perfect` / `Early` / `Late` / `Miss` + hardest-bar replay), and **Wait** mode.
- **Studio Audio & Backing Sync** — Calibrated natural guitar vibrato, custom `1.9 MiB` practice SoundFont + on-demand `38 MiB` Studio HQ SF3 + local `.sf2`/`.sf3` import, 4× oversampled AudioWorklet amp/cabinet DSP with live monitor, and `Synth / Original / Mix` backing-track sync with multi-point `Tap Sync`.
- **Interactive Bilingual Workbooks** — 3 original CC0 guitar workbooks (18 chapters, 96 multi-track `.gp` exercises in **English** and **简体中文**) with structured lesson guides, persisted checklists, and 1-click progressive BPM ramping.
- **Built-In Practice Toolkit** — `25%–200%` speed control, A–B & measure loops, Progressive BPM Trainer, multi-track mixer, real practice heatmap & routine runner, chromatic tuner, lookahead metronome, `828` chords / `3,283` voicings (`chords-db`), and an online `.gp` tab editor.
- **Local-First & Zero Paywalls** — No account, no ads, no subscriptions. Imported tabs, practice logs, SoundFonts, and backing audio stay privately in your browser's IndexedDB.

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/lesson.jpg" alt="OpenTab 3-Column Book Study Workspace" />
      <p align="center"><sub>Interactive Book Study Workspace (EN &amp; 简体中文)</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/notation.jpg" alt="OpenTab Tab and Standard Notation" />
      <p align="center"><sub>Tab + Standard Notation with Guitar Articulations</sub></p>
    </td>
  </tr>
</table>

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Everything runs in the browser with no backend required.

### Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / Pause |
| `←` / `→` | Seek backward / forward |
| `L` | Toggle loop |
| `M` | Toggle metronome |
| `F` | Fullscreen |
| `⌘K` / `Ctrl+K` | Command Palette |
| `⌘Z` / `⌘⇧Z` | Undo / Redo (Tab Editor) |
| `Esc` | Exit fullscreen / close panels |

---

## Development & Deployment

```bash
npm run lint          # oxlint
npm run build         # TypeScript + Vite production bundle
npm test              # Vitest unit & DSP tests
npm run test:e2e      # Playwright Chromium E2E (desktop + mobile)
npm run cf:deploy     # Build & deploy to Cloudflare Workers (zero-R2)
```

<details>
<summary>More scripts &amp; Cloudflare Workers deployment details</summary>

```bash
npm run books:generate                                # Compile all 3 bilingual workbooks
npm run books:sync                                    # Validate exercises via alphaTab & sync catalog
npm run catalog:import                                # Import open datasets (Mutopia, GuitarSet, chords-db)
npm run catalog:verify                                # Verify catalog scores in alphaTab
python3 -m pytest pipeline/tests/test_pipeline.py -v  # Python dataset pipeline tests
npm run cf:types                                      # Regenerate worker-configuration.d.ts
```

**Cloudflare Workers (Free Tier / Zero-R2):**
- `dist/` is served via Workers Static Assets (including `practice.sf3` and `sonivox.sf2`).
- `MuseScore_General.sf3` (`38.1 MiB`, excluded via `public/.assetsignore`) is streamed through `worker/index.ts` from MuseScore's official MIT-licensed OSUOSL mirror with `HEAD`, `Range` (`206`), Cloudflare Edge Cache, and browser IndexedDB caching.
- `worker/index.ts` also supports an optional `SOUNDFONTS` R2 binding (`npm run soundfonts:upload`) if you prefer self-hosting large soundbanks.

```bash
npx wrangler login
npm run cf:deploy
```

</details>

---

## Tech Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Zustand · Radix UI · [alphaTab 1.9](https://alphatab.net/) · Web Audio API / AudioWorklet · IndexedDB · Cloudflare Workers

## License

- Source code: [MIT](./LICENSE)
- Third-party libraries, fonts & SoundFonts: [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)
- Curated workbook exercises (`public/books/`): `CC0-1.0`
- Local user-imported tabs remain strictly in browser storage and are never uploaded or redistributed.
