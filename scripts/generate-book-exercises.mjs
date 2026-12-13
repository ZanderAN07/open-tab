/**
 * Generates the curated English Heavy Metal Rhythm Guitar — Vol. 2 workbook under
 * public/books/heavy-metal-rhythm-2/ with 32 original, idiomatic, alphaTab-verified
 * Guitar Pro 7 (.gp) exercises, riffs, and chapter etudes, plus a minimalist SVG cover
 * and structured book.json / catalog.json metadata.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as alphaTab from '@coderline/alphatab';
import { CHAPTER_PRIMERS, EXERCISE_LESSONS } from './book-lessons-content.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const booksRoot = path.join(repoRoot, 'public', 'books');
const bookId = 'heavy-metal-rhythm-2';
const bookDir = path.join(booksRoot, bookId);
const exercisesDir = path.join(bookDir, 'exercises');

fs.mkdirSync(exercisesDir, { recursive: true });

const TUNING_TEX = {
  'E Standard': { gtr: 'E4 B3 G3 D3 A2 E2', bass: 'G2 D2 A1 E1' },
  'Drop D': { gtr: 'E4 B3 G3 D3 A2 D2', bass: 'G2 D2 A1 D1' },
  'Eb Standard': { gtr: 'Eb4 Bb3 Gb3 Db3 Ab2 Eb2', bass: 'Gb2 Db2 Ab1 Eb1' },
};

const CHAPTERS = [
  {
    id: 'ch07',
    number: 7,
    title: 'Chapter 7 — Barre Chords & Riffs',
    summary:
      'Master movable 6th- and 5th-string barre shapes, tight alternate strumming, syncopated rests, harmonic chugs, and classic four-bar riff structures.',
    exercises: [
      {
        id: 'ch07-01-e-shape-major-minor-barre',
        title: 'E-Shape Major & Minor Barre Chords',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 100,
        tuning: 'E Standard',
        techniques: ['Barre Chords', '6th-String Root'],
        focus:
          'Keep your index finger rolled slightly onto its bony side right behind the fret wire to ring all six strings cleanly.',
        tips: [
          'Press major (middle finger on G string) and lift cleanly to minor without shifting your index anchor.',
          'Release grip tension slightly during position shifts from fret 1 (F) to fret 3 (G) and fret 5 (A).',
        ],
        gtrTex: `
:4 (1.6 3.5 3.4 2.3 1.2 1.1) (1.6 3.5 3.4 2.3 1.2 1.1) (1.6 3.5 3.4 1.3 1.2 1.1) (1.6 3.5 3.4 1.3 1.2 1.1) |
:4 (3.6 5.5 5.4 4.3 3.2 3.1) (3.6 5.5 5.4 4.3 3.2 3.1) (3.6 5.5 5.4 3.3 3.2 3.1) (3.6 5.5 5.4 3.3 3.2 3.1) |
:4 (5.6 7.5 7.4 6.3 5.2 5.1) (5.6 7.5 7.4 5.3 5.2 5.1) (3.6 5.5 5.4 4.3 3.2 3.1) (1.6 3.5 3.4 2.3 1.2 1.1) |
:2 (0.6 2.5 2.4 1.3 0.2 0.1) (0.6 2.5 2.4 0.3 0.2 0.1) |
`,
        bassTex: `
:2 1.4 1.4 | :2 3.4 3.4 | :4 5.4 5.4 3.4 1.4 | :2 0.4 0.4 |
`,
      },
      {
        id: 'ch07-02-a-shape-barre-shifts',
        title: 'A-Shape Major & Minor Barre Shifts',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 104,
        tuning: 'E Standard',
        techniques: ['Barre Chords', '5th-String Root'],
        focus:
          'Touch the low E string lightly with the tip of your index finger to mute it automatically on 5th-string root shapes.',
        tips: [
          'For A-shape major, flatten the ring finger across strings 4, 3, and 2 while keeping the high E muted or open.',
          'Practice switching smoothly between C major, C minor, D major, and B minor across frets 2–5.',
        ],
        gtrTex: `
:4 (3.5 5.4 5.3 5.2) (3.5 5.4 5.3 5.2) (3.5 5.4 5.3 4.2 3.1) (3.5 5.4 5.3 4.2 3.1) |
:4 (5.5 7.4 7.3 7.2) (5.5 7.4 7.3 7.2) (5.5 7.4 7.3 6.2 5.1) (5.5 7.4 7.3 6.2 5.1) |
:4 (2.5 4.4 4.3 3.2 2.1) (2.5 4.4 4.3 3.2 2.1) (3.5 5.4 5.3 5.2) (5.5 7.4 7.3 7.2) |
:2 (7.5 9.4 9.3 8.2 7.1) (0.5 2.4 2.3 2.2) |
`,
        bassTex: `
:2 3.3 3.3 | :2 5.3 5.3 | :4 2.3 2.3 3.3 5.3 | :2 7.3 0.3 |
`,
      },
      {
        id: 'ch07-03-alternate-strumming-syncopation',
        title: 'Alternate Strumming, Syncopation & Rests',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Alternate Strumming', 'Syncopation', 'Rests'],
        focus:
          'Keep your strumming hand moving in a steady down-up eighth-note pendulum—even over rests and tied syncopations.',
        tips: [
          'Strike offbeat "&" anticipations with crisp upstrokes to maintain groove consistency.',
          'Silence rests immediately by relaxing fretting pressure and resting the picking palm on the bridge.',
        ],
        gtrTex: `
:8 (0.6 2.5 2.4) r (0.6 2.5 2.4) (0.6 2.5 2.4) r (3.6 5.5 5.4) r (5.6 7.5 7.4) |
:8 r (5.6 7.5 7.4) (3.6 5.5 5.4) r (2.5 4.4 4.3) (2.5 4.4 4.3) r (0.6 2.5 2.4) |
:8 (3.6 5.5 5.4) r (3.6 5.5 5.4) (5.6 7.5 7.4) r (7.5 9.4 9.3) r (5.5 7.4 7.3) |
:8 r (3.5 5.4 5.3) (2.5 4.4 4.3) r :4 (0.6 2.5 2.4) r |
`,
        bassTex: `
:8 0.4 r 0.4 0.4 r 3.4 r 5.4 | :8 r 5.4 3.4 r 2.3 2.3 r 0.4 | :8 3.4 r 3.4 5.4 r 7.3 r 5.3 | :8 r 3.3 2.3 r :4 0.4 r |
`,
      },
      {
        id: 'ch07-04-muted-harmonics-groove',
        title: 'Palm-Muted Chugs & Natural Harmonics',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 118,
        tuning: 'E Standard',
        techniques: ['Palm Muting', 'Natural Harmonics'],
        focus:
          'Contrast tight, percussive bridge palm mutes with bright, bell-like natural harmonics at frets 5, 7, and 12.',
        tips: [
          'Touch the string lightly directly over the metal fret wire (not behind it) and lift immediately after picking.',
          'Keep palm-muted low E eighth notes uniform in volume so the harmonic chimes cut cleanly above the groove.',
        ],
        gtrTex: `
:8 0.6{pm} 0.6{pm} 0.6{pm} 7.4{nh} 0.6{pm} 0.6{pm} 5.4{nh} 0.6{pm} |
:8 0.6{pm} 0.6{pm} 12.3{nh} 0.6{pm} (3.6 5.5) (5.6 7.5) 0.6{pm} 0.6{pm} |
:8 0.6{pm} 0.6{pm} 0.6{pm} 7.3{nh} 0.6{pm} 0.6{pm} 5.3{nh} 0.6{pm} |
:8 (5.6 7.5) (3.6 5.5) (2.6 4.5) 0.6{pm} :4 (0.6 2.5 2.4) 12.4{nh} |
`,
        bassTex: `
:8 0.4 0.4 0.4 0.4 0.4 0.4 0.4 0.4 | :8 0.4 0.4 0.4 0.4 3.4 5.4 0.4 0.4 | :8 0.4 0.4 0.4 0.4 0.4 0.4 0.4 0.4 | :8 5.4 3.4 2.4 0.4 :4 0.4 0.4 |
`,
      },
      {
        id: 'ch07-05-riff-forms-aaaa-abac-aaab',
        title: 'Metal Riff Forms: AAAA, ABAB, ABAC & AAAB',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 122,
        tuning: 'E Standard',
        techniques: ['Riff Forms', 'Power Chords', 'Palm Muting'],
        focus:
          'Hear how metal songwriters build tension across four-bar phrases by repeating motif A three times before a turnaround B.',
        tips: [
          'Notice how bars 1–3 establish an AAAB rhythmic hook while bar 4 resolves with a chromatic turnaround.',
          'Accent the unmuted power chords strongly against the muted low-string pedal.',
        ],
        gtrTex: `
:8 0.6{pm} 0.6{pm} (7.5 9.4) 0.6{pm} (5.5 7.4) 0.6{pm} (7.5 9.4) 0.6{pm} |
:8 0.6{pm} 0.6{pm} (7.5 9.4) 0.6{pm} (5.5 7.4) 0.6{pm} (7.5 9.4) 0.6{pm} |
:8 0.6{pm} 0.6{pm} (7.5 9.4) 0.6{pm} (5.5 7.4) 0.6{pm} (7.5 9.4) 0.6{pm} |
:8 (8.5 10.4) (7.5 9.4) (5.5 7.4) (3.5 5.4) (2.5 4.4) (3.5 5.4) (2.5 4.4) (0.6 2.5) |
`,
        bassTex: `
:8 0.4 0.4 7.3 0.4 5.3 0.4 7.3 0.4 | :8 0.4 0.4 7.3 0.4 5.3 0.4 7.3 0.4 | :8 0.4 0.4 7.3 0.4 5.3 0.4 7.3 0.4 | :8 8.3 7.3 5.3 3.3 2.3 3.3 2.3 0.4 |
`,
      },
      {
        id: 'ch07-06-iron-horizon-etude',
        title: 'Iron Horizon — Chapter 7 Study Etude',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 126,
        tuning: 'E Standard',
        techniques: ['Barre Chords', 'Syncopation', 'Natural Harmonics', 'Palm Muting'],
        focus:
          'Combine E/A barre chords, syncopated rests, harmonic fills, and AAAB riff architecture into one cohesive rock study.',
        tips: [
          'Start at 75% tempo (95 BPM) using the Ramp to Target BPM button until every chord transition is silent and crisp.',
          'Lock the bar 4 and bar 8 turnarounds tightly with the bass line.',
        ],
        gtrTex: `
:8 0.6{pm} 0.6{pm} (0.6 2.5 2.4) r (3.6 5.5 5.4) r (5.6 7.5 7.4) 0.6{pm} |
:8 0.6{pm} 0.6{pm} (7.5 9.4 9.3) r (5.5 7.4 7.3) 0.6{pm} 7.4{nh} 5.4{nh} |
:8 0.6{pm} 0.6{pm} (0.6 2.5 2.4) r (3.6 5.5 5.4) r (5.6 7.5 7.4) 0.6{pm} |
:8 (3.5 5.4 5.3 5.2) (3.5 5.4 5.3 5.2) (5.5 7.4 7.3 7.2) r :4 (7.5 9.4 9.3 8.2) (5.5 7.4 7.3 7.2) |
:8 (3.6 5.5 5.4 4.3 3.2) r (3.6 5.5 5.4 4.3 3.2) (5.6 7.5 7.4 6.3 5.2) r (5.6 7.5 7.4 6.3 5.2) 0.6{pm} 0.6{pm} |
:8 (2.5 4.4 4.3 3.2) r (2.5 4.4 4.3 3.2) (3.5 5.4 5.3 5.2) r (5.5 7.4 7.3 7.2) 12.3{nh} 0.6{pm} |
:8 0.6{pm} 0.6{pm} (7.5 9.4) (5.5 7.4) (3.5 5.4) (2.5 4.4) (3.6 5.5) (5.6 7.5) |
:4 (0.6 2.5 2.4) (0.6 2.5 2.4) :2 (0.6 2.5 2.4 0.3) |
`,
        bassTex: `
:8 0.4 0.4 0.4 r 3.4 r 5.4 0.4 | :8 0.4 0.4 7.3 r 5.3 0.4 0.4 0.4 | :8 0.4 0.4 0.4 r 3.4 r 5.4 0.4 | :8 3.3 3.3 5.3 r :4 7.3 5.3 |
:8 3.4 r 3.4 5.4 r 5.4 0.4 0.4 | :8 2.3 r 2.3 3.3 r 5.3 0.4 0.4 | :8 0.4 0.4 7.3 5.3 3.3 2.3 3.4 5.4 | :4 0.4 0.4 :2 0.4 |
`,
      },
    ],
  },
  {
    id: 'ch08',
    number: 8,
    title: 'Chapter 8 — Chord Theory & Major Progressions',
    summary:
      'Apply major-scale diatonic triads, key transposition, bVII rock hooks, sus/add9 voicings, slash inversions, and half-time feels.',
    exercises: [
      {
        id: 'ch08-01-diatonic-major-triads',
        title: 'Diatonic Triads Across the Major Scale',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 96,
        tuning: 'E Standard',
        techniques: ['Chord Theory', 'Diatonic Harmony'],
        focus:
          'Internalize the universal major-key chord formula: I – ii – iii – IV – V – vi – vii° (played here in G major).',
        tips: [
          'Name each Roman numeral aloud as you play (G, Am, Bm, C, D, Em, F#dim, G).',
          'Listen to how the minor ii, iii, and vi chords provide contrast against the bright I, IV, and V triads.',
        ],
        gtrTex: `
:2 (3.6 5.5 5.4 4.3) (5.6 7.5 7.4 5.3) |
:2 (7.6 9.5 9.4 7.3) (3.5 5.4 5.3 5.2) |
:2 (5.5 7.4 7.3 7.2) (7.5 9.4 9.3 8.2) |
:2 (9.5 10.4 11.3) (10.5 12.4 12.3 12.2) |
`,
        bassTex: `
:2 3.4 5.4 | :2 7.4 3.3 | :2 5.3 7.3 | :2 9.3 10.3 |
`,
      },
      {
        id: 'ch08-02-e-major-rock-progressions',
        title: 'E Major Progressions & Transposition',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 110,
        tuning: 'E Standard',
        techniques: ['Major Progressions', 'Transposition'],
        focus:
          'Play a classic I–V–vi–IV arena progression in E major (bars 1–2), then transpose the exact interval pattern up to G major (bars 3–4).',
        tips: [
          'Track the fretboard geometry (root → down a string +2 frets for V, +2 more for vi) rather than memorizing isolated fret numbers.',
          'Keep your eighth-note down-strums even and driving.',
        ],
        gtrTex: `
:8 (0.6 2.5 2.4 1.3) (0.6 2.5 2.4 1.3) (0.6 2.5 2.4 1.3) (0.6 2.5 2.4 1.3) (2.5 4.4 4.3 4.2) (2.5 4.4 4.3 4.2) (2.5 4.4 4.3 4.2) (2.5 4.4 4.3 4.2) |
:8 (4.5 6.4 6.3 5.2) (4.5 6.4 6.3 5.2) (4.5 6.4 6.3 5.2) (4.5 6.4 6.3 5.2) (0.5 2.4 2.3 2.2) (0.5 2.4 2.3 2.2) (0.5 2.4 2.3 2.2) (0.5 2.4 2.3 2.2) |
:8 (3.6 5.5 5.4 4.3) (3.6 5.5 5.4 4.3) (3.6 5.5 5.4 4.3) (3.6 5.5 5.4 4.3) (5.5 7.4 7.3 7.2) (5.5 7.4 7.3 7.2) (5.5 7.4 7.3 7.2) (5.5 7.4 7.3 7.2) |
:8 (7.5 9.4 9.3 8.2) (7.5 9.4 9.3 8.2) (7.5 9.4 9.3 8.2) (7.5 9.4 9.3 8.2) (3.5 5.4 5.3 5.2) (3.5 5.4 5.3 5.2) (3.5 5.4 5.3 5.2) (3.5 5.4 5.3 5.2) |
`,
        bassTex: `
:2 0.4 2.3 | :2 4.3 0.3 | :2 3.4 5.3 | :2 7.3 3.3 |
`,
      },
      {
        id: 'ch08-03-flat-seven-rock-riff',
        title: 'The bVII Mixolydian Rock Chord Movement',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 124,
        tuning: 'E Standard',
        techniques: ['bVII Chord', 'Power Chords', 'Palm Muting'],
        focus:
          'Use the borrowed bVII chord (D in E major, G in A major) to give major-key riffs an unmistakable hard-rock anthem punch.',
        tips: [
          'Hear the signature I – bVII – IV – I rock cadence (E – D – A – E) powering bars 1–2.',
          'Dig in with firm downstrokes on the chord hits and mute the open pedal notes tightly.',
        ],
        gtrTex: `
:8 (0.6 2.5 2.4) 0.6{pm} 0.6{pm} (5.5 7.4 7.3) 0.6{pm} 0.6{pm} (0.5 2.4 2.3) 0.6{pm} |
:8 (0.5 2.4 2.3) (5.5 7.4 7.3) (0.6 2.5 2.4) 0.6{pm} 0.6{pm} 0.6{pm} (5.5 7.4 7.3) (0.5 2.4 2.3) |
:8 (5.6 7.5 7.4) 5.6{pm} 5.6{pm} (3.6 5.5 5.4) 5.6{pm} 5.6{pm} (5.5 7.4 7.3) 5.6{pm} |
:4 (3.6 5.5 5.4) (5.5 7.4 7.3) :2 (0.6 2.5 2.4 1.3) |
`,
        bassTex: `
:8 0.4 0.4 0.4 5.3 0.4 0.4 0.3 0.4 | :8 0.3 5.3 0.4 0.4 0.4 0.4 5.3 0.3 | :8 5.4 5.4 5.4 3.4 5.4 5.4 5.3 5.4 | :4 3.4 5.3 :2 0.4 |
`,
      },
      {
        id: 'ch08-04-sus-and-add9-voicings',
        title: 'Suspended (Sus2 / Sus4) & Add9 Colors',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 102,
        tuning: 'E Standard',
        techniques: ['Sus Chords', 'Add9', 'Arpeggio'],
        focus:
          'Create soaring clean intros and power-ballad bridges by moving one melody finger across sus2, major, sus4, and add9 shapes.',
        tips: [
          'Let every string ring cleanly without muting adjacent high strings with the undersides of your fingers.',
          'Notice how Dsus2 → D → Dsus4 → D and Cadd9 → G create melodic motion inside static harmony.',
        ],
        gtrTex: `
:8 0.4 2.3 3.2 0.1 0.4 2.3 3.2 2.1 |
:8 0.4 2.3 3.2 3.1 0.4 2.3 3.2 2.1 |
:8 3.5 2.4 0.3 3.2 3.1 3.2 0.3 2.4 |
:8 0.5 2.4 2.3 0.2 0.5 2.4 2.3 3.2 |
`,
        bassTex: `
:1 0.2 | :1 0.2 | :1 3.3 | :1 0.3 |
`,
      },
      {
        id: 'ch08-05-slash-chords-common-tones',
        title: 'Slash Chords, Inversions & Common-Tone Pedals',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Slash Chords', 'Pedal Tone'],
        focus:
          'Walk the bass line smoothly stepwise (G → D/F# → Em7 → C/E → D/F#) while holding upper chord tones stationary.',
        tips: [
          'Keep your ring finger planted on the 3rd fret of the B string (D note) as a common-tone anchor across bars 1–2.',
          'Listen for the cinematic descending bass line created by first-inversion slash chords.',
        ],
        gtrTex: `
:4 (3.6 2.5 0.4 0.3 3.2) (3.6 2.5 0.4 0.3 3.2) (2.6 0.4 2.3 3.2) (2.6 0.4 2.3 3.2) |
:4 (0.6 2.5 2.4 0.3 3.2) (0.6 2.5 2.4 0.3 3.2) (0.6 3.5 2.4 0.3 1.2) (2.6 0.4 2.3 3.2) |
:8 0.5{pm} 0.5{pm} (0.5 7.4 6.3) 0.5{pm} (0.5 5.4 5.3) 0.5{pm} (0.5 4.4 2.3) 0.5{pm} |
:4 (0.5 2.4 2.3) (2.6 0.4 2.3 3.2) :2 (3.6 2.5 0.4 0.3 3.2) |
`,
        bassTex: `
:2 3.4 2.4 | :4 0.4 0.4 0.4 2.4 | :2 0.3 0.3 | :4 0.3 2.4 :2 3.4 |
`,
      },
      {
        id: 'ch08-06-solar-anthem-etude',
        title: 'Solar Anthem — Chapter 8 Half-Time & 16th-Note Etude',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 116,
        tuning: 'E Standard',
        techniques: ['Half-Time Feel', 'Major Progressions', 'Slash Chords', '16th-Note Syncopation'],
        focus:
          'Blend major-key bVII harmony, slash bass movement, and a dramatic half-time breakdown with crisp 16th-note pickups.',
        tips: [
          'Count "1-e-&-a" cleanly on the 16th-note pickups in bars 2 and 6 so you never rush into the downbeat.',
          'Let the half-time slash chords in bars 5–6 breathe with full sustain.',
        ],
        gtrTex: `
:8 (0.6 2.5 2.4) 0.6{pm} 0.6{pm} (5.5 7.4 7.3) 0.6{pm} 0.6{pm} (0.5 2.4 2.3) 0.6{pm} |
:8 (0.5 2.4 2.3) (2.5 4.4 4.3) (0.6 2.5 2.4) 0.6{pm} :16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (5.5 7.4) (0.5 2.4) |
:8 (4.5 6.4 6.3) 0.6{pm} (2.5 4.4 4.3) 0.6{pm} (0.5 2.4 2.3) 0.6{pm} (5.5 7.4 7.3) 0.6{pm} |
:4 (0.5 2.4 2.3) (2.5 4.4 4.3) :2 (0.6 2.5 2.4 1.3) |
:2 (3.6 5.5 5.4 4.3) (2.6 0.4 2.3 3.2) |
:4 (0.6 2.5 2.4 0.3) (3.5 2.4 0.3 3.2) :16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :4 (5.5 7.4 7.3) |
:8 (0.5 2.4 2.3) (0.5 2.4 2.3) (5.5 7.4 7.3) (5.5 7.4 7.3) (2.5 4.4 4.3) (2.5 4.4 4.3) (0.5 2.4 2.3) (5.5 7.4 7.3) |
:1 (0.6 2.5 2.4 1.3 0.2 0.1) |
`,
        bassTex: `
:8 0.4 0.4 0.4 5.3 0.4 0.4 0.3 0.4 | :8 0.3 2.3 0.4 0.4 0.4 0.4 5.3 0.3 | :8 4.3 0.4 2.3 0.4 0.3 0.4 5.3 0.4 | :4 0.3 2.3 :2 0.4 |
:2 3.4 2.4 | :4 0.4 3.3 :4 0.4 5.3 | :8 0.3 0.3 5.3 5.3 2.3 2.3 0.3 5.3 | :1 0.4 |
`,
      },
    ],
  },
  {
    id: 'ch09',
    number: 9,
    title: 'Chapter 9 — Minor Chord Progressions',
    summary:
      'Command natural minor progressions, modal interchange (major V/IV/I), dark bV tritone and bII Phrygian colors, 16th-note gallops, and extended power chords.',
    exercises: [
      {
        id: 'ch09-01-natural-minor-diatonic-chords',
        title: 'Natural Minor Diatonic Harmony (E Minor)',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 104,
        tuning: 'E Standard',
        techniques: ['Minor Harmony', 'Power Chords'],
        focus:
          'Master the classic heavy metal i – bVI – bVII – i progression (Em – C – D – Em) and its natural minor relatives (G, Am, Bm).',
        tips: [
          'Keep your fretting hand relaxed in open and 2nd–7th position as you outline i – bVII – bVI – bVII.',
          'Listen to how bVI → bVII → i creates an epic, driving metal resolution.',
        ],
        gtrTex: `
:4 (0.6 2.5 2.4) (0.6 2.5 2.4) (3.5 5.4 5.3) (3.5 5.4 5.3) |
:4 (5.5 7.4 7.3) (5.5 7.4 7.3) (0.6 2.5 2.4) (0.6 2.5 2.4) |
:4 (0.6 2.5 2.4) (3.6 5.5 5.4) (0.5 2.4 2.3) (2.5 4.4 4.3) |
:4 (3.5 5.4 5.3) (5.5 7.4 7.3) :2 (0.6 2.5 2.4) |
`,
        bassTex: `
:2 0.4 3.3 | :2 5.3 0.4 | :4 0.4 3.4 0.3 2.3 | :4 3.3 5.3 :2 0.4 |
`,
      },
      {
        id: 'ch09-02-transposing-minor-riffs',
        title: 'Movable Minor Riffs & Key Transposition',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 120,
        tuning: 'E Standard',
        techniques: ['Transposition', 'Palm Muting', 'Minor Harmony'],
        focus:
          'Play the same minor riff motif in A minor (bars 1–2) and transpose it cleanly down to G minor (bars 3–4) using movable 6th-string positions.',
        tips: [
          'Shift your palm-muting point slightly toward the saddle when fretting higher on the neck to preserve tight low-end chunk.',
          'Use your pinky for the b3 and 4th scale tones so your index never leaves the root fret.',
        ],
        gtrTex: `
:8 5.6{pm} 5.6{pm} 8.6 5.6{pm} 7.5 5.6{pm} 8.5 7.5 |
:8 5.6{pm} 5.6{pm} (3.6 5.5) (5.6 7.5) 5.6{pm} (1.6 3.5) (3.6 5.5) (5.6 7.5) |
:8 3.6{pm} 3.6{pm} 6.6 3.6{pm} 5.5 3.6{pm} 6.5 5.5 |
:8 3.6{pm} 3.6{pm} (1.6 3.5) (3.6 5.5) 3.6{pm} (3.5 5.4) (5.5 7.4) (3.6 5.5) |
`,
        bassTex: `
:8 5.4 5.4 8.4 5.4 7.3 5.4 8.3 7.3 | :8 5.4 5.4 3.4 5.4 5.4 1.4 3.4 5.4 | :8 3.4 3.4 6.4 3.4 5.3 3.4 6.3 5.3 | :8 3.4 3.4 1.4 3.4 3.4 3.3 5.3 3.4 |
`,
      },
      {
        id: 'ch09-03-borrowed-major-v-iv-i',
        title: 'Borrowed Major V, IV & Picardy I in Minor',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Modal Interchange', 'Harmonic Minor'],
        focus:
          'Inject neoclassical drama with the harmonic-minor major V (B major in Em) and Dorian major IV (A major in Em).',
        tips: [
          'Hear the raised 7th (D# on fret 4 of the B string in B major) pulling irresistibly back to E minor.',
          'Bar 4 resolves on a Picardy major I (E major) for a classic dramatic cadence.',
        ],
        gtrTex: `
:4 (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) (0.5 2.4 2.3 2.2) (0.5 2.4 2.3 2.2) |
:4 (3.5 5.4 5.3 5.2) (3.5 5.4 5.3 5.2) (2.5 4.4 4.3 4.2) (2.5 4.4 4.3 4.2) |
:8 0.6{pm} 0.6{pm} (0.6 2.5 2.4) (0.5 2.4 2.3 2.2) 0.6{pm} (3.5 5.4 5.3) (2.5 4.4 4.3 4.2) (2.5 4.4 4.3 4.2) |
:2 (2.5 4.4 4.3 4.2) (0.6 2.5 2.4 1.3 0.2 0.1) |
`,
        bassTex: `
:2 0.4 0.3 | :2 3.3 2.3 | :8 0.4 0.4 0.4 0.3 0.4 3.3 2.3 2.3 | :2 2.3 0.4 |
`,
      },
      {
        id: 'ch09-04-tritone-b5-phrygian-b2',
        title: 'Tritone (bV) & Phrygian (bII) Metal Colors',
        type: 'riff',
        difficulty: 'Advanced',
        targetBpm: 132,
        tuning: 'E Standard',
        techniques: ['bII Phrygian', 'bV Tritone', 'Palm Muting'],
        focus:
          'Harness the two darkest intervals in heavy metal: the Phrygian bII (F5 over E) and the menacing bV tritone (Bb5 over E).',
        tips: [
          'Keep index finger poised over fret 1 so the 0 → 1 Phrygian half-step crunch snaps instantly.',
          'Strike the Bb5 (fret 6 on low E) with aggressive downstrokes to spotlight the tritone tension.',
        ],
        gtrTex: `
:8 0.6{pm} 0.6{pm} (1.6 3.5) 0.6{pm} 0.6{pm} (6.6 8.5) (5.6 7.5) 0.6{pm} |
:8 0.6{pm} 0.6{pm} (1.6 3.5) 0.6{pm} (3.6 5.5) (1.6 3.5) 0.6{pm} 0.6{pm} |
:8 0.6{pm} (6.6 8.5) 0.6{pm} (5.6 7.5) 0.6{pm} (3.6 5.5) (1.6 3.5) 0.6{pm} |
:8 (1.6 3.5) 0.6{pm} (6.6 8.5) (5.6 7.5) (3.6 5.5) (1.6 3.5) :4 (0.6 2.5) |
`,
        bassTex: `
:8 0.4 0.4 1.4 0.4 0.4 6.4 5.4 0.4 | :8 0.4 0.4 1.4 0.4 3.4 1.4 0.4 0.4 | :8 0.4 6.4 0.4 5.4 0.4 3.4 1.4 0.4 | :8 1.4 0.4 6.4 5.4 3.4 1.4 :4 0.4 |
`,
      },
      {
        id: 'ch09-05-sixteenth-gallops-extended-power',
        title: '16th-Note Gallop Patterns & Extended Power Chords',
        type: 'riff',
        difficulty: 'Advanced',
        targetBpm: 136,
        tuning: 'E Standard',
        techniques: ['16th-Note Gallop', 'Extended Power Chords', 'Palm Muting'],
        focus:
          'Lock into the iconic metal gallop (eighth + two sixteenths: down – down-up) and thicken power chords with added low 5ths.',
        tips: [
          'Use a light, wrist-driven down–down-up picking motion—never tense your forearm on gallops.',
          'Extended inverted power chords (like 3-3-5 or 5-5-7 across strings 6-5-4) add massive bottom-end weight.',
        ],
        gtrTex: `
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (3.6 3.5 5.4) :16 0.6{pm} 0.6{pm} :8 (5.6 5.5 7.4) :16 0.6{pm} 0.6{pm} |
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (7.5 9.4 9.3) :16 0.6{pm} 0.6{pm} :8 (5.5 7.4 7.3) :16 0.6{pm} 0.6{pm} :8 (3.5 5.4 5.3) (2.5 4.4 4.3) |
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (1.6 3.5 3.4) :16 0.6{pm} 0.6{pm} :8 (3.6 5.5 5.4) :16 0.6{pm} 0.6{pm} |
:8 (5.5 7.4 7.3) (3.5 5.4 5.3) (2.5 4.4 4.3) 0.6{pm} :4 (0.6 2.5 2.4) r |
`,
        bassTex: `
:8 0.4 :16 0.4 0.4 :8 0.4 :16 0.4 0.4 :8 3.4 :16 0.4 0.4 :8 5.4 :16 0.4 0.4 |
:8 0.4 :16 0.4 0.4 :8 7.3 :16 0.4 0.4 :8 5.3 :16 0.4 0.4 :8 3.3 2.3 |
:8 0.4 :16 0.4 0.4 :8 0.4 :16 0.4 0.4 :8 1.4 :16 0.4 0.4 :8 3.4 :16 0.4 0.4 |
:8 5.3 3.3 2.3 0.4 :4 0.4 r |
`,
      },
      {
        id: 'ch09-06-obsidian-pulse-etude',
        title: 'Obsidian Pulse — Chapter 9 Minor Study Etude',
        type: 'etude',
        difficulty: 'Advanced',
        targetBpm: 134,
        tuning: 'E Standard',
        techniques: ['bII Phrygian', 'bV Tritone', '16th-Note Gallop', 'Minor Harmony'],
        focus:
          'Drive an aggressive minor-key metal etude uniting gallops, Phrygian bII, tritone bV, and harmonic-minor major V.',
        tips: [
          'Use Measure Loop on bars 1–4 first to lock your gallop wrist mechanics before pushing past 115 BPM.',
          'Emphasize the dramatic B major (V) lift in bar 7 before returning to E5.',
        ],
        gtrTex: `
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (1.6 3.5) :16 0.6{pm} 0.6{pm} :8 (3.6 5.5) :16 0.6{pm} 0.6{pm} :8 (1.6 3.5) 0.6{pm} |
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (6.6 8.5) :16 0.6{pm} 0.6{pm} :8 (5.6 7.5) :16 0.6{pm} 0.6{pm} :8 (3.6 5.5) (1.6 3.5) |
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (7.5 9.4 9.3) :16 0.6{pm} 0.6{pm} :8 (5.5 7.4 7.3) :16 0.6{pm} 0.6{pm} :8 (3.5 5.4 5.3) 0.6{pm} |
:8 (2.5 4.4 4.3) (3.5 5.4 5.3) (5.5 7.4 7.3) (3.5 5.4 5.3) :4 (2.5 4.4 4.3 4.2) (0.6 2.5 2.4) |
:8 (3.5 5.4 5.3) 3.5{pm} (3.5 5.4 5.3) (5.5 7.4 7.3) 5.5{pm} (5.5 7.4 7.3) (7.5 9.4 9.3) 0.6{pm} |
:8 (6.6 8.5) (5.6 7.5) (3.6 5.5) (1.6 3.5) :4 (0.6 2.5 2.4) (1.6 3.5 3.4) |
:8 2.5{pm} 2.5{pm} (2.5 4.4 4.3 4.2) 2.5{pm} (2.5 4.4 4.3 4.2) (3.5 5.4 5.3) (5.5 7.4 7.3) (2.5 4.4 4.3 4.2) |
:1 (0.6 2.5 2.4) |
`,
        bassTex: `
:8 0.4 :16 0.4 0.4 :8 1.4 :16 0.4 0.4 :8 3.4 :16 0.4 0.4 :8 1.4 0.4 |
:8 0.4 :16 0.4 0.4 :8 6.4 :16 0.4 0.4 :8 5.4 :16 0.4 0.4 :8 3.4 1.4 |
:8 0.4 :16 0.4 0.4 :8 7.3 :16 0.4 0.4 :8 5.3 :16 0.4 0.4 :8 3.3 0.4 |
:8 2.3 3.3 5.3 3.3 :4 2.3 0.4 |
:8 3.3 3.3 3.3 5.3 5.3 5.3 7.3 0.4 |
:8 6.4 5.4 3.4 1.4 :4 0.4 1.4 |
:8 2.3 2.3 2.3 2.3 2.3 3.3 5.3 2.3 |
:1 0.4 |
`,
      },
    ],
  },
  {
    id: 'ch10',
    number: 10,
    title: 'Chapter 10 — 16th-Note Rhythms & CAGED Barre Shapes',
    summary:
      'Build razor-sharp 16th-note subdivisions, downpicked accents, connected D/G/C barre shapes, riff pinch harmonics, 7th/9th grooves, and odd meters.',
    exercises: [
      {
        id: 'ch10-01-sixteenth-offbeat-accents',
        title: '16th-Note Offbeat Accents & Subdivisions',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 100,
        tuning: 'E Standard',
        techniques: ['16th-Note Syncopation', 'Accents', 'Palm Muting'],
        focus:
          'Develop surgical right-hand control by accenting the "e" and "a" 16th-note subdivisions against muted low-string pulses.',
        tips: [
          'Use strict alternate picking (D-U-D-U) on every 16th group so accented upstrokes fall naturally on "e" and "a".',
          'Practice with the Metronome enabled and subdivide mentally: 1-e-&-a, 2-e-&-a.',
        ],
        gtrTex: `
:16 0.6{pm} (0.6 2.5) 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} (3.6 5.5) 0.6{pm} 0.6{pm} (5.6 7.5) 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} (3.6 5.5) |
:16 0.6{pm} 0.6{pm} (5.5 7.4) 0.6{pm} 0.6{pm} (7.5 9.4) 0.6{pm} 0.6{pm} (5.5 7.4) 0.6{pm} 0.6{pm} (3.5 5.4) 0.6{pm} (2.5 4.4) 0.6{pm} 0.6{pm} |
:16 0.6{pm} (0.6 2.5) 0.6{pm} (3.6 5.5) 0.6{pm} 0.6{pm} (5.6 7.5) 0.6{pm} 0.6{pm} (7.5 9.4) 0.6{pm} 0.6{pm} (5.5 7.4) 0.6{pm} (3.5 5.4) 0.6{pm} |
:8 (2.5 4.4) 0.6{pm} (3.5 5.4) 0.6{pm} :4 (0.6 2.5 2.4) r |
`,
        bassTex: `
:4 0.4 3.4 5.4 3.4 | :4 5.3 7.3 5.3 2.3 | :4 0.4 5.4 7.3 3.3 | :8 2.3 0.4 3.3 0.4 :4 0.4 r |
`,
      },
      {
        id: 'ch10-02-downpicked-sixteenths-thrash',
        title: 'Downpicked 16ths & Accented Thrash Picking',
        type: 'riff',
        difficulty: 'Advanced',
        targetBpm: 116,
        tuning: 'E Standard',
        techniques: ['Downpicking', 'Palm Muting', 'Accents'],
        focus:
          'Build stamina and uniform aggressive attack using tight all-downstroke picking on muted thrash bursts.',
        tips: [
          'Angle the pick slightly (~20°) toward the neck so it glides off the wound low E string without catching.',
          'Start at 80 BPM and only bump speed when your picking wrist stays completely loose.',
        ],
        gtrTex: `
:16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (5.5 7.4) (7.5 9.4) :16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (8.5 10.4) (7.5 9.4) |
:16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (5.5 7.4) (3.5 5.4) :16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (2.5 4.4) (3.5 5.4) |
:16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (7.5 9.4) (5.5 7.4) :16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (3.6 5.5) (5.6 7.5) |
:8 (6.6 8.5) (5.6 7.5) (3.6 5.5) (1.6 3.5) :4 (0.6 2.5) (0.6 2.5) |
`,
        bassTex: `
:8 0.4 0.4 5.3 7.3 0.4 0.4 8.3 7.3 | :8 0.4 0.4 5.3 3.3 0.4 0.4 2.3 3.3 | :8 0.4 0.4 7.3 5.3 0.4 0.4 3.4 5.4 | :8 6.4 5.4 3.4 1.4 :4 0.4 0.4 |
`,
      },
      {
        id: 'ch10-03-caged-d-g-c-barre-shapes',
        title: 'CAGED D-, G-, and C-Form Barre Shapes Connected',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 96,
        tuning: 'E Standard',
        techniques: ['CAGED Barre', 'Chord Voicings'],
        focus:
          'Unlock the entire fretboard by playing the same G major chord across all five CAGED positions—focusing on the tricky C, G, and D forms.',
        tips: [
          'Connect G major smoothly: E-form (fret 3) → D-form (fret 5) → C-form (fret 7) → A-form (fret 10) → G-form partial (fret 12).',
          'Use partial top-4-string voicings on G-form and D-form shapes for clean studio rhythm parts.',
        ],
        gtrTex: `
:2 (3.6 5.5 5.4 4.3 3.2 3.1) (5.4 7.3 8.2 7.1) |
:2 (10.5 9.4 7.3 8.2 7.1) (10.5 12.4 12.3 12.2) |
:2 (12.4 12.3 12.2 15.1) (10.5 9.4 7.3 8.2) |
:2 (5.4 7.3 8.2 7.1) (3.6 5.5 5.4 4.3 3.2 3.1) |
`,
        bassTex: `
:1 3.4 | :1 10.3 | :1 10.3 | :1 3.4 |
`,
      },
      {
        id: 'ch10-04-pinch-harmonics-in-riffs',
        title: 'Pinch & Artificial Harmonics in Heavy Riffs',
        type: 'riff',
        difficulty: 'Advanced',
        targetBpm: 124,
        tuning: 'E Standard',
        techniques: ['Pinch Harmonics', 'Palm Muting', 'Vibrato'],
        focus:
          'Choke up on the pick so the side of your picking thumb brushes the string immediately after the attack to make single-note accents scream.',
        tips: [
          'Switch to your bridge pickup and try the Rock Cabinet tone preset to make pinch harmonics jump out effortlessly.',
          'Add subtle wide vibrato right after each pinch harmonic on frets 3, 5, and 7.',
        ],
        gtrTex: `
:8 0.6{pm} 0.6{pm} 3.6{ph v} 0.6{pm} 0.6{pm} 5.6{ph v} 0.6{pm} 0.6{pm} |
:8 0.6{pm} 7.5{ph v} 5.5 0.6{pm} (3.6 5.5) (5.6 7.5) 3.6{ph v} 0.6{pm} |
:8 0.6{pm} 0.6{pm} 5.5{ph v} 0.6{pm} 7.5{ph v} 0.6{pm} 5.4{ph v} 0.6{pm} |
:8 (5.6 7.5) (3.6 5.5) (1.6 3.5) 3.6{ph v} :4 (0.6 2.5 2.4) r |
`,
        bassTex: `
:8 0.4 0.4 3.4 0.4 0.4 5.4 0.4 0.4 | :8 0.4 7.3 5.3 0.4 3.4 5.4 3.4 0.4 | :8 0.4 0.4 5.3 0.4 7.3 0.4 5.2 0.4 | :8 5.4 3.4 1.4 3.4 :4 0.4 r |
`,
      },
      {
        id: 'ch10-05-seventh-ninth-funk-metal',
        title: 'Dominant 7th, 9th & 7#9 Funk-Metal Grooves',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 114,
        tuning: 'E Standard',
        techniques: ['7th & 9th Chords', 'Syncopation'],
        focus:
          'Add funky swagger to heavy grooves using E7#9 (the classic Hendrix/funk-metal chord), A9, and B9 with snappy left-hand muting.',
        tips: [
          'Release fretting pressure immediately after each chord stab to create percussive funk-metal space.',
          'Slide into the E9 / A9 chords from one fret below for extra rhythmic snap.',
        ],
        gtrTex: `
:8 (7.5 6.4 7.3 8.2) r :16 0.6{pm} 0.6{pm} :8 (7.5 6.4 7.3 8.2) r (5.5 4.4 5.3 5.2) r (7.5 6.4 7.3 8.2) |
:8 r (7.5 6.4 7.3 8.2) 0.6{pm} 0.6{pm} (5.4 4.3 5.2 5.1) r (7.4 6.3 7.2 7.1) r |
:8 (7.5 6.4 7.3 8.2) r :16 0.6{pm} 0.6{pm} :8 (7.5 6.4 7.3 8.2) (5.5 4.4 5.3 5.2) (7.5 6.4 7.3 8.2) r (5.6 7.5 5.4 6.3) |
:4 (7.6 9.5 7.4 8.3) (5.6 7.5 5.4 6.3) :2 (7.5 6.4 7.3 8.2) |
`,
        bassTex: `
:8 0.4 r 0.4 0.4 r 5.3 r 7.3 | :8 r 7.3 0.4 0.4 0.3 r 2.3 r | :8 0.4 r 0.4 0.4 5.3 7.3 r 5.4 | :4 7.4 5.4 :2 0.4 |
`,
      },
      {
        id: 'ch10-06-voltage-drive-etude',
        title: 'Voltage Drive — Chapter 10 Odd Meter (7/8 & 5/4) Etude',
        type: 'etude',
        difficulty: 'Advanced',
        targetBpm: 126,
        tuning: 'E Standard',
        techniques: ['Odd Meter', '16th-Note Syncopation', 'Pinch Harmonics', '7th & 9th Chords'],
        focus:
          'Stay locked inside asymmetrical progressive metal meters: group 7/8 as (2+2+3) and 5/4 as (3+2) without losing the pocket.',
        tips: [
          'Count bars 1–4 as "1-2, 1-2, 1-2-3" in 7/8 time.',
          'In bars 5–6 (5/4 time), lean into the heavy 3+2 pulse before resolving back to 4/4.',
        ],
        gtrTex: `
\\ts 7 8 :8 0.6{pm} (0.6 2.5) 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 3.6{ph} |
\\ts 7 8 :8 0.6{pm} (0.6 2.5) 0.6{pm} (5.5 7.4) 0.6{pm} (3.5 5.4) (2.5 4.4) |
\\ts 7 8 :8 0.6{pm} (0.6 2.5) 0.6{pm} (3.6 5.5) 0.6{pm} (6.6 8.5) (5.6 7.5) |
\\ts 7 8 :8 (7.5 6.4 7.3 8.2) r (5.5 4.4 5.3 5.2) r (3.6 5.5) (5.6 7.5) (0.6 2.5) |
\\ts 5 4 :8 0.6{pm} 0.6{pm} (7.5 9.4) 0.6{pm} (5.5 7.4) 0.6{pm} (3.5 5.4) 0.6{pm} (2.5 4.4) 5.5{ph} |
\\ts 5 4 :8 0.6{pm} 0.6{pm} (8.5 10.4) 0.6{pm} (7.5 9.4) 0.6{pm} (5.5 7.4) (3.5 5.4) (2.5 4.4) (0.6 2.5) |
\\ts 4 4 :16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (3.6 5.5) (5.6 7.5) :16 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} :8 (7.5 9.4) (5.5 7.4) |
\\ts 4 4 :2 (7.5 6.4 7.3 8.2) (0.6 2.5 2.4) |
`,
        bassTex: `
\\ts 7 8 :8 0.4 0.4 0.4 3.4 0.4 5.4 3.4 |
\\ts 7 8 :8 0.4 0.4 0.4 5.3 0.4 3.3 2.3 |
\\ts 7 8 :8 0.4 0.4 0.4 3.4 0.4 6.4 5.4 |
\\ts 7 8 :8 7.3 r 5.3 r 3.4 5.4 0.4 |
\\ts 5 4 :8 0.4 0.4 7.3 0.4 5.3 0.4 3.3 0.4 2.3 5.3 |
\\ts 5 4 :8 0.4 0.4 8.3 0.4 7.3 0.4 5.3 3.3 2.3 0.4 |
\\ts 4 4 :8 0.4 0.4 3.4 5.4 0.4 0.4 7.3 5.3 |
\\ts 4 4 :2 7.3 0.4 |
`,
      },
    ],
  },
  {
    id: 'ch11',
    number: 11,
    title: 'Chapter 11 — Dyads, Triplets & Drop D',
    summary:
      'Cut through dense mixes with two-note dyads and dissonant 2nds, master 8th/quarter triplets and 12/8 shuffles, and unleash Drop D and Eb Standard riffs.',
    exercises: [
      {
        id: 'ch11-01-double-stop-dyads-thirds-fourths',
        title: 'Double-Stop Dyads: Thirds, Fourths & Fifths',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 116,
        tuning: 'E Standard',
        techniques: ['Dyads', 'Double Stops'],
        focus:
          'Replace full chords with punchy two-note fourths and thirds on strings 4 and 3 so high-gain distortion stays crystal clear.',
        tips: [
          'Use a rolling index-finger mini-barre on inverted fourths (same fret on D and G strings) for instant classic rock bite.',
          'Mute the surrounding strings with your fretting fingertips so only the two target notes sound.',
        ],
        gtrTex: `
:8 0.5{pm} 0.5{pm} (5.4 5.3) 0.5{pm} (7.4 7.3) 0.5{pm} (9.4 9.3) (7.4 7.3) |
:8 0.5{pm} 0.5{pm} (7.4 5.3) 0.5{pm} (5.4 4.3) 0.5{pm} (7.4 7.3) (5.4 5.3) |
:8 0.6{pm} 0.6{pm} (9.4 9.3) 0.6{pm} (7.4 7.3) 0.6{pm} (5.4 5.3) (4.4 4.3) |
:4 (5.4 5.3) (7.4 7.3) :2 (2.4 2.3) |
`,
        bassTex: `
:4 0.3 0.3 0.3 0.3 | :4 0.3 0.3 0.3 0.3 | :4 0.4 0.4 0.4 0.4 | :4 3.4 5.4 :2 0.4 |
`,
      },
      {
        id: 'ch11-02-major-minor-second-dissonance',
        title: 'Major & Minor 2nd Dyads for Modern Metal Tension',
        type: 'riff',
        difficulty: 'Advanced',
        targetBpm: 122,
        tuning: 'E Standard',
        techniques: ['Dissonant Dyads', 'Palm Muting'],
        focus:
          'Create crushing modern-metal harmonic tension by ringing adjacent half-step (minor 2nd) and whole-step (major 2nd) intervals together.',
        tips: [
          'Keep your wrist low to comfortably reach the 4-fret stretch on minor-2nd dyads like (7.5 3.4) or (6.5 2.4).',
          'Balance both notes equally so the acoustic beating between the two pitches rings clearly.',
        ],
        gtrTex: `
:8 0.6{pm} 0.6{pm} (7.5 3.4) 0.6{pm} 0.6{pm} (7.5 4.4) 0.6{pm} 0.6{pm} |
:8 0.6{pm} (6.5 2.4) 0.6{pm} (5.5 2.4) 0.6{pm} (7.5 3.4) (5.5 2.4) 0.6{pm} |
:8 0.6{pm} 0.6{pm} (8.5 4.4) 0.6{pm} (7.5 3.4) 0.6{pm} (5.5 2.4) 0.6{pm} |
:4 (6.5 2.4) (5.5 2.4) :2 (0.6 2.5 2.4) |
`,
        bassTex: `
:8 0.4 0.4 7.3 0.4 0.4 7.3 0.4 0.4 | :8 0.4 6.3 0.4 5.3 0.4 7.3 5.3 0.4 | :8 0.4 0.4 8.3 0.4 7.3 0.4 5.3 0.4 | :4 6.3 5.3 :2 0.4 |
`,
      },
      {
        id: 'ch11-03-eighth-note-triplets-chug',
        title: '8th-Note Triplets & Heavy Triplet Chug Grooves',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 128,
        tuning: 'E Standard',
        techniques: ['Triplets', 'Palm Muting'],
        focus:
          'Divide each beat cleanly into three equal notes ("1-trip-let, 2-trip-let") using strict alternate picking (D-U-D, U-D-U).',
        tips: [
          'Notice how alternate picking reverses the downbeat stroke on consecutive triplets (D-U-D then U-D-U).',
          'Keep every triplet note evenly spaced—avoid turning triplets into a gallop.',
        ],
        gtrTex: `
:8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (3.6 5.5) :8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (5.6 7.5) |
:8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (6.6 8.5) (5.6 7.5) |
:8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (7.5 9.4) :8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (5.5 7.4) |
:8{tu 3} 5.6 3.6 2.6 :8{tu 3} 3.6 2.6 0.6 :2 (0.6 2.5) |
`,
        bassTex: `
:4 0.4 3.4 0.4 5.4 | :4 0.4 0.4 6.4 5.4 | :4 0.4 7.3 0.4 5.3 | :4 5.4 3.4 :2 0.4 |
`,
      },
      {
        id: 'ch11-04-twelve-eight-shuffle-and-quarter-triplets',
        title: '12/8 Metal Shuffle & Quarter-Note Triplets',
        type: 'exercise',
        difficulty: 'Advanced',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['12/8 Shuffle', 'Quarter Triplets'],
        focus:
          'Feel the rolling triplet swing of 12/8 blues-metal (bars 1–2) and contrast it with broad 3-against-2 quarter-note triplets (bars 3–4).',
        tips: [
          'In 12/8, feel four big dotted-quarter beats per bar (1-2-3, 4-5-6, 7-8-9, 10-11-12).',
          'For quarter-note triplets in 4/4 (bars 3–4), count two groups of 8th-note triplets and strike every second partial.',
        ],
        gtrTex: `
\\ts (12 8) :4 (0.6 2.5) :8 0.6{pm} :4 (3.6 5.5) :8 0.6{pm} :4 (5.6 7.5) :8 0.6{pm} :4 (3.6 5.5) :8 0.6{pm} |
\\ts (12 8) :4 (5.5 7.4) :8 0.6{pm} :4 (3.5 5.4) :8 0.6{pm} :4 (2.5 4.4) :8 0.6{pm} :4 (0.6 2.5){d} |
\\ts (4 4) :4{tu 3} (0.6 2.5) (3.6 5.5) (5.6 7.5) :4{tu 3} (7.5 9.4) (5.5 7.4) (3.5 5.4) |
\\ts (4 4) :4{tu 3} (5.6 7.5) (3.6 5.5) (1.6 3.5) :2 (0.6 2.5 2.4) |
`,
        bassTex: `
\\ts (12 8) :4 0.4{d} 3.4{d} 5.4{d} 3.4{d} |
\\ts (12 8) :4 5.3{d} 3.3{d} 2.3{d} 0.4{d} |
\\ts (4 4) :4{tu 3} 0.4 3.4 5.4 :4{tu 3} 7.3 5.3 3.3 |
\\ts (4 4) :4{tu 3} 5.4 3.4 1.4 :2 0.4 |
`,
      },
      {
        id: 'ch11-05-drop-d-power-riffs',
        title: 'Drop D One-Finger Power Riffs & Open-D Pedals',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 132,
        tuning: 'Drop D',
        techniques: ['Drop D', 'Palm Muting', 'Hammer-On / Pull-Off'],
        focus:
          'Lower the 6th string down one whole step to D2 to play blazing one-finger barred power chords across strings 6, 5, and 4.',
        tips: [
          'Because strings 6–5–4 now form a D5 chord automatically, fast chord leaps like 0–3–5–7–8 become effortless.',
          'Snap quick hammer-ons (0h3, 5h7) cleanly while keeping your palm resting tightly on the bridge.',
        ],
        gtrTex: `
:8 (0.6 0.5 0.4) 0.6{pm} (3.6 3.5 3.4) 0.6{pm} (5.6 5.5 5.4) 0.6{pm} (3.6 3.5 3.4) (0.6 0.5 0.4) |
:8 0.6{pm} 0.6{pm} (7.6 7.5 7.4) (8.6 8.5 8.4) (7.6 7.5 7.4) (5.6 5.5 5.4) (3.6 3.5 3.4) 0.6{pm} |
:8 0.6{h} 3.6 0.6{pm} 5.6{h} 7.6 0.6{pm} (8.6 8.5 8.4) (7.6 7.5 7.4) |
:8 (5.6 5.5 5.4) (3.6 3.5 3.4) (1.6 1.5 1.4) 0.6{pm} :4 (0.6 0.5 0.4) r |
`,
        bassTex: `
:8 0.4 0.4 3.4 0.4 5.4 0.4 3.4 0.4 | :8 0.4 0.4 7.4 8.4 7.4 5.4 3.4 0.4 | :8 0.4 3.4 0.4 5.4 7.4 0.4 8.4 7.4 | :8 5.4 3.4 1.4 0.4 :4 0.4 r |
`,
      },
      {
        id: 'ch11-06-crimson-waltz-etude',
        title: 'Crimson Waltz — Chapter 11 Eb Standard & 6/8 Etude',
        type: 'etude',
        difficulty: 'Advanced',
        targetBpm: 124,
        tuning: 'Eb Standard',
        techniques: ['Eb Standard', 'Triplets', 'Dyads', 'Palm Muting'],
        focus:
          'Explore half-step-down Eb Standard tuning in a dark, swaying 6/8 heavy metal waltz combining dyads and palm-muted triplets.',
        tips: [
          'Tuning down a half-step gives lower string tension for effortless bends and a thicker, darker midrange growl.',
          'Accent beats 1 and 4 in each 6/8 bar to maintain the menacing waltz sway.',
        ],
        gtrTex: `
\\ts (6 8) :8 (0.6 2.5) 0.6{pm} 0.6{pm} (3.6 5.5) 0.6{pm} 0.6{pm} |
\\ts (6 8) :8 (5.6 7.5) 0.6{pm} (6.6 8.5) (5.6 7.5) (3.6 5.5) 0.6{pm} |
\\ts (6 8) :8 (0.6 2.5) 0.6{pm} 0.6{pm} (7.4 7.3) 0.6{pm} (5.4 5.3) |
\\ts (6 8) :8 (4.4 4.3) (5.4 5.3) (7.4 7.3) :4 (2.5 4.4){d} |
\\ts (6 8) :8 (3.5 5.4) 3.5{pm} 3.5{pm} (5.5 7.4) 5.5{pm} 5.5{pm} |
\\ts (6 8) :8 (7.5 9.4) (5.5 7.4) (3.5 5.4) (2.5 4.4) (3.6 5.5) (1.6 3.5) |
\\ts (6 8) :8 0.6{pm} 0.6{pm} (1.6 3.5) (3.6 5.5) (5.6 7.5) (2.5 4.4) |
\\ts (6 8) :2 (0.6 2.5 2.4){d} |
`,
        bassTex: `
\\ts (6 8) :4 0.4{d} 3.4{d} | \\ts (6 8) :8 5.4 5.4 6.4 5.4 3.4 0.4 | \\ts (6 8) :4 0.4{d} 7.3{d} | \\ts (6 8) :4 5.3{d} 2.3{d} |
\\ts (6 8) :4 3.3{d} 5.3{d} | \\ts (6 8) :8 7.3 5.3 3.3 2.3 3.4 1.4 | \\ts (6 8) :8 0.4 0.4 1.4 3.4 5.4 2.3 | \\ts (6 8) :2 0.4{d} |
`,
      },
    ],
  },
  {
    id: 'ch12',
    number: 12,
    title: 'Chapter 12 — Comprehensive Rhythm Study',
    summary:
      'Put every technique from Chapters 7–11 together in a high-energy multi-section metal showcase combining gallops, Phrygian intervals, odd meter, triplets, and Drop D.',
    exercises: [
      {
        id: 'ch12-01-citadel-rhythm-breakdown',
        title: 'Citadel — Multi-Technique Riff Drill',
        type: 'riff',
        difficulty: 'Advanced',
        targetBpm: 130,
        tuning: 'E Standard',
        techniques: ['bII Phrygian', '16th-Note Gallop', 'Odd Meter', 'Natural Harmonics'],
        focus:
          'Isolate the most demanding rhythmic transitions of the final showcase: 7/8 Phrygian gallops into tight harmonic accents.',
        tips: [
          'Loop bars 1–2 at 80% speed before tackling the 4/4 turnaround in bars 3–4.',
          'Keep your right hand anchored consistently as you jump between 16th gallops and natural harmonics.',
        ],
        gtrTex: `
\\ts 7 8 :8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (1.6 3.5) (3.6 5.5) 0.6{pm} (6.6 8.5) (5.6 7.5) |
\\ts 7 8 :8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (1.6 3.5) 7.4{nh} 0.6{pm} (3.6 5.5) (1.6 3.5) |
\\ts 4 4 :8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (7.5 9.4) :16 0.6{pm} 0.6{pm} :8 (5.5 7.4) (3.5 5.4) (2.5 4.4) 5.4{nh} |
\\ts 4 4 :8 (6.6 8.5) (5.6 7.5) (3.6 5.5) (1.6 3.5) :4 (0.6 2.5 2.4) (0.6 2.5 2.4) |
`,
        bassTex: `
\\ts 7 8 :8 0.4 0.4 1.4 3.4 0.4 6.4 5.4 |
\\ts 7 8 :8 0.4 0.4 1.4 0.4 0.4 3.4 1.4 |
\\ts 4 4 :8 0.4 0.4 7.3 0.4 5.3 3.3 2.3 0.4 |
\\ts 4 4 :8 6.4 5.4 3.4 1.4 :4 0.4 0.4 |
`,
      },
      {
        id: 'ch12-02-citadel-capstone-etude',
        title: 'Citadel of Steel — Vol. 2 Capstone Etude',
        type: 'etude',
        difficulty: 'Advanced',
        targetBpm: 138,
        tuning: 'Drop D',
        techniques: ['Drop D', '16th-Note Gallop', 'Triplets', 'Pinch Harmonics', 'Dyads'],
        focus:
          'Complete the workbook with a full 12-bar Drop D capstone integrating gallops, dissonant dyads, pinch harmonics, triplet fills, and a soaring half-time chorus.',
        tips: [
          'Break the study into three 4-bar loops (Intro Riff, Triplet Bridge, Half-Time Chorus) and ramp each from 95 BPM to 138 BPM.',
          'Use the Virtual Fretboard to visualize the Drop D root shifts across frets 0, 3, 5, 7, 8, and 10.',
        ],
        gtrTex: `
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (0.6 0.5 0.4) :16 0.6{pm} 0.6{pm} :8 (3.6 3.5 3.4) (5.6 5.5 5.4) (3.6 3.5 3.4) 0.6{pm} |
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (7.6 7.5 7.4) :16 0.6{pm} 0.6{pm} :8 (8.6 8.5 8.4) (7.6 7.5 7.4) (5.6 5.5 5.4) 3.6{ph} |
:8 0.6{pm} :16 0.6{pm} 0.6{pm} :8 (0.6 0.5 0.4) :16 0.6{pm} 0.6{pm} :8 (1.6 1.5 1.4) (3.6 3.5 3.4) (1.6 1.5 1.4) 0.6{pm} |
:8 (5.6 5.5 5.4) (3.6 3.5 3.4) (1.6 1.5 1.4) 0.6{pm} :4 (0.6 0.5 0.4) 5.4{nh} |
:8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (7.4 7.3) :8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (5.4 5.3) |
:8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (8.4 7.3) :8{tu 3} 7.6 5.6 3.6 :4 (1.6 1.5 1.4) |
:8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (10.6 10.5 10.4) :8{tu 3} 0.6{pm} 0.6{pm} 0.6{pm} :4 (8.6 8.5 8.4) |
:8 (7.6 7.5 7.4) (5.6 5.5 5.4) (3.6 3.5 3.4) (5.6 5.5 5.4) :4 (7.6 7.5 7.4) 7.4{ph v} |
:2 (8.6 8.5 8.4) (10.6 10.5 10.4) |
:2 (0.6 0.5 0.4) (3.6 3.5 3.4) |
:4 (5.6 5.5 5.4) (7.6 7.5 7.4) (8.6 8.5 8.4) (7.6 7.5 7.4) |
:1 (0.6 0.5 0.4) |
`,
        bassTex: `
:8 0.4 0.4 0.4 0.4 3.4 5.4 3.4 0.4 |
:8 0.4 0.4 7.4 0.4 8.4 7.4 5.4 3.4 |
:8 0.4 0.4 0.4 0.4 1.4 3.4 1.4 0.4 |
:8 5.4 3.4 1.4 0.4 :4 0.4 0.4 |
:4 0.4 7.3 0.4 5.3 |
:4 0.4 8.3 5.4 1.4 |
:4 0.4 10.4 0.4 8.4 |
:8 7.4 5.4 3.4 5.4 :4 7.4 7.4 |
:2 8.4 10.4 |
:2 0.4 3.4 |
:4 5.4 7.4 8.4 7.4 |
:1 0.4 |
`,
      },
    ],
  },
];

// Generate minimalist editorial SVG book cover
const coverSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#111317"/>
      <stop offset="100%" stop-color="#181b21"/>
    </linearGradient>
    <linearGradient id="stripe" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="#34d399"/>
    </linearGradient>
  </defs>
  <rect width="320" height="420" rx="8" fill="url(#bg)"/>
  <rect x="0" y="0" width="8" height="420" fill="url(#stripe)"/>
  <rect x="28" y="34" width="264" height="1" fill="#272a32"/>
  <text x="28" y="60" fill="#10b981" font-family="Inter, -apple-system, sans-serif" font-size="11" font-weight="600" letter-spacing="2">OPENTAB WORKBOOK · VOL. 2</text>
  <text x="28" y="108" fill="#f4f4f5" font-family="Inter, -apple-system, sans-serif" font-size="27" font-weight="700">Heavy Metal</text>
  <text x="28" y="140" fill="#f4f4f5" font-family="Inter, -apple-system, sans-serif" font-size="27" font-weight="700">Rhythm Guitar</text>
  <text x="28" y="170" fill="#9ca3af" font-family="Inter, -apple-system, sans-serif" font-size="13">Riff &amp; Technique Study Guide</text>
  <g stroke="#2a2e38" stroke-width="1">
    <line x1="28" y1="216" x2="292" y2="216"/>
    <line x1="28" y1="230" x2="292" y2="230"/>
    <line x1="28" y1="244" x2="292" y2="244"/>
    <line x1="28" y1="258" x2="292" y2="258"/>
    <line x1="28" y1="272" x2="292" y2="272"/>
    <line x1="28" y1="286" x2="292" y2="286"/>
  </g>
  <g fill="#10b981" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">
    <circle cx="64" cy="286" r="9" fill="#111317" stroke="#10b981" stroke-width="1.6"/>
    <text x="64" y="290" text-anchor="middle">0</text>
    <circle cx="114" cy="272" r="9" fill="#111317" stroke="#10b981" stroke-width="1.6"/>
    <text x="114" y="276" text-anchor="middle">7</text>
    <circle cx="164" cy="258" r="9" fill="#111317" stroke="#10b981" stroke-width="1.6"/>
    <text x="164" y="262" text-anchor="middle">9</text>
    <circle cx="214" cy="272" r="9" fill="#10b981"/>
    <text x="214" y="276" text-anchor="middle" fill="#090b0e">5</text>
    <circle cx="264" cy="286" r="9" fill="#111317" stroke="#34d399" stroke-width="1.6"/>
    <text x="264" y="290" text-anchor="middle">3</text>
  </g>
  <rect x="28" y="336" width="264" height="1" fill="#272a32"/>
  <text x="28" y="362" fill="#d4d4d8" font-family="JetBrains Mono, monospace" font-size="11">CH. 7–12 · 32 RIFFS &amp; ETUDES</text>
  <text x="28" y="384" fill="#71717a" font-family="Inter, -apple-system, sans-serif" font-size="11">Barre Chords · Harmony · 16ths · Drop D</text>
</svg>
`;
fs.writeFileSync(path.join(bookDir, 'cover.svg'), coverSvg, 'utf8');

const settings = new alphaTab.Settings();
const exporter = new alphaTab.exporter.Gp7Exporter();

const chaptersJson = [];
let totalExercises = 0;

for (const ch of CHAPTERS) {
  const chExercises = [];
  for (let i = 0; i < ch.exercises.length; i += 1) {
    const ex = ch.exercises[i];
    const tuningSpec = TUNING_TEX[ex.tuning] || TUNING_TEX['E Standard'];
    const alphaTex = `
\\title "${ex.title}"
\\artist "Heavy Metal Rhythm Guitar — Vol. 2"
\\tempo ${ex.targetBpm}
\\track "Rhythm Guitar"
\\instrument 30
\\tuning (${tuningSpec.gtr})
${ex.gtrTex.trim()}

\\track "Electric Bass"
\\instrument 34
\\tuning (${tuningSpec.bass})
${ex.bassTex.trim()}
`;

    // 1. Parse AlphaTex -> Score via AlphaTexImporter directly for clear diagnostics
    const texImporter = new alphaTab.importer.AlphaTexImporter();
    texImporter.initFromString(alphaTex, settings);
    let score;
    try {
      score = texImporter.readScore();
    } catch (err) {
      console.error(`AlphaTex parse error in ${ex.id}:`, err?.semanticDiagnostics?.items ?? err?.parserDiagnostics?.items ?? err?.message);
      throw err;
    }
    // 2. Export genuine GP7 binary
    const gpBytes = exporter.export(score, settings);
    const fileName = `${ex.id}.gp`;
    const filePath = path.join(exercisesDir, fileName);
    fs.writeFileSync(filePath, gpBytes);

    // 3. Round-trip verify with ScoreLoader.loadScoreFromBytes
    const verified = alphaTab.importer.ScoreLoader.loadScoreFromBytes(
      new Uint8Array(fs.readFileSync(filePath)),
      settings,
    );
    if (!verified || verified.tracks.length === 0 || verified.masterBars.length === 0) {
      throw new Error(`Round-trip verification failed for ${fileName}`);
    }

    totalExercises += 1;
    const lesson = EXERCISE_LESSONS[ex.id];
    if (!lesson) {
      throw new Error(`Missing rich lesson content for exercise "${ex.id}" in book-lessons-content.mjs`);
    }
    chExercises.push({
      id: ex.id,
      order: i + 1,
      title: ex.title,
      type: ex.type,
      difficulty: ex.difficulty,
      targetBpm: ex.targetBpm,
      recommendedStartBpm: Math.max(55, Math.round((ex.targetBpm * 0.7) / 5) * 5),
      tuning: ex.tuning,
      measureCount: verified.masterBars.length,
      trackCount: verified.tracks.length,
      techniques: ex.techniques,
      focus: ex.focus,
      tips: ex.tips,
      summary: lesson.summary,
      theoryExplanation: lesson.theoryExplanation,
      mechanics: lesson.mechanics,
      practiceSteps: lesson.practiceSteps,
      commonMistakes: lesson.commonMistakes,
      checklist: lesson.checklist,
      ...(lesson.measureNotes ? { measureNotes: lesson.measureNotes } : {}),
      fileName,
      scoreUrl: `books/${bookId}/exercises/${fileName}`,
      fileSize: gpBytes.length,
    });
  }

  const primer = CHAPTER_PRIMERS[ch.id];
  if (!primer) {
    throw new Error(`Missing chapter primer for "${ch.id}" in book-lessons-content.mjs`);
  }
  chaptersJson.push({
    id: ch.id,
    number: ch.number,
    title: ch.title,
    summary: ch.summary,
    overview: primer.overview,
    keyConcepts: primer.keyConcepts,
    exercises: chExercises,
  });
}

const bookJson = {
  id: bookId,
  order: 2,
  title: 'Heavy Metal Rhythm Guitar — Vol. 2',
  subtitle: 'Riff & Technique Workbook (Chapters 7–12)',
  author: 'OpenTab Curated Curriculum',
  description:
    'A structured 6-chapter rhythm guitar study program progressing from movable barre shapes and major/minor rock harmony to 16th-note gallops, CAGED voicings, pinch harmonics, dissonant dyads, triplets, odd meters, and Drop D tuning.',
  difficulty: 'Intermediate – Advanced',
  language: 'en',
  license: 'CC0-1.0 (Original OpenTab Study Exercises)',
  coverUrl: `books/${bookId}/cover.svg`,
  chapterCount: chaptersJson.length,
  exerciseCount: totalExercises,
  tags: ['Heavy Metal', 'Rhythm Guitar', 'Barre Chords', '16th Notes', 'Drop D', 'Harmony'],
  updatedAt: new Date().toISOString(),
  chapters: chaptersJson,
};

fs.writeFileSync(path.join(bookDir, 'book.json'), JSON.stringify(bookJson, null, 2), 'utf8');

const catalogJson = {
  version: 1,
  generatedAt: new Date().toISOString(),
  books: [
    {
      id: bookJson.id,
      title: bookJson.title,
      subtitle: bookJson.subtitle,
      author: bookJson.author,
      description: bookJson.description,
      difficulty: bookJson.difficulty,
      language: bookJson.language,
      coverUrl: bookJson.coverUrl,
      bookUrl: `books/${bookId}/book.json`,
      chapterCount: bookJson.chapterCount,
      exerciseCount: bookJson.exerciseCount,
      tags: bookJson.tags,
    },
  ],
};

fs.writeFileSync(path.join(booksRoot, 'catalog.json'), JSON.stringify(catalogJson, null, 2), 'utf8');
console.log(
  `Generated book "${bookJson.title}": ${chaptersJson.length} chapters, ${totalExercises} round-trip alphaTab-verified .gp exercises.`,
);
