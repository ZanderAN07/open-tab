/**
 * Generates "Heavy Metal Rhythm Guitar — Vol. 1" (order: 1, Chapters 1–6, 30+ exercises, EN + zh-CN)
 * under public/books/heavy-metal-rhythm-1/.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileBilingualBook } from './book-compiler.mjs';
import { RHYTHM_VOL1_CH1_3 } from './rhythm-vol1-ch1-3.mjs';
import { RHYTHM_VOL1_CH4_6 } from './rhythm-vol1-ch4-6.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

// Distinct minimalist editorial SVG cover (cool sky-slate accent stripe for Vol. 1 Foundations)
const coverSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
  <defs>
    <linearGradient id="bg-r1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f1318"/>
      <stop offset="100%" stop-color="#171d26"/>
    </linearGradient>
    <linearGradient id="stripe-r1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>
  <rect width="320" height="420" rx="8" fill="url(#bg-r1)"/>
  <rect x="0" y="0" width="8" height="420" fill="url(#stripe-r1)"/>
  <rect x="28" y="34" width="264" height="1" fill="#263040"/>
  <text x="28" y="60" fill="#38bdf8" font-family="Inter, -apple-system, sans-serif" font-size="11" font-weight="600" letter-spacing="2">OPENTAB WORKBOOK · VOL. 1</text>
  <text x="28" y="108" fill="#f4f4f5" font-family="Inter, -apple-system, sans-serif" font-size="27" font-weight="700">Heavy Metal</text>
  <text x="28" y="140" fill="#f4f4f5" font-family="Inter, -apple-system, sans-serif" font-size="27" font-weight="700">Rhythm Guitar</text>
  <text x="28" y="170" fill="#94a3b8" font-family="Inter, -apple-system, sans-serif" font-size="13">Power Chords, Muting &amp; Groove</text>
  <g stroke="#263040" stroke-width="1">
    <line x1="28" y1="216" x2="292" y2="216"/>
    <line x1="28" y1="230" x2="292" y2="230"/>
    <line x1="28" y1="244" x2="292" y2="244"/>
    <line x1="28" y1="258" x2="292" y2="258"/>
    <line x1="28" y1="272" x2="292" y2="272"/>
    <line x1="28" y1="286" x2="292" y2="286"/>
  </g>
  <g fill="#38bdf8" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">
    <circle cx="70" cy="286" r="9" fill="#38bdf8"/>
    <text x="70" y="290" text-anchor="middle" fill="#0c1118">0</text>
    <circle cx="118" cy="272" r="9" fill="#0f1318" stroke="#38bdf8" stroke-width="1.6"/>
    <text x="118" y="276" text-anchor="middle">2</text>
    <circle cx="174" cy="286" r="9" fill="#0f1318" stroke="#38bdf8" stroke-width="1.6"/>
    <text x="174" y="290" text-anchor="middle">3</text>
    <circle cx="222" cy="272" r="9" fill="#38bdf8"/>
    <text x="222" y="276" text-anchor="middle" fill="#0c1118">5</text>
    <circle cx="264" cy="258" r="9" fill="#0f1318" stroke="#7dd3fc" stroke-width="1.6"/>
    <text x="264" y="262" text-anchor="middle">5</text>
  </g>
  <rect x="28" y="336" width="264" height="1" fill="#263040"/>
  <text x="28" y="362" fill="#e2e8f0" font-family="JetBrains Mono, monospace" font-size="11">CH. 1–6 · 31 RIFFS &amp; ETUDES</text>
  <text x="28" y="384" fill="#64748b" font-family="Inter, -apple-system, sans-serif" font-size="11">Power Chords · Palm Muting · Blues</text>
</svg>
`;

compileBilingualBook({
  repoRoot,
  bookMeta: {
    id: 'heavy-metal-rhythm-1',
    order: 1,
    title: 'Heavy Metal Rhythm Guitar — Vol. 1',
    subtitle: 'Foundations of Power Chords, Muting & Rock Rhythm (Chapters 1–6)',
    author: 'OpenTab Curated Curriculum',
    description:
      'A foundational 6-chapter heavy metal rhythm guitar workbook building from 6th- and 5th-string power chords, palm muting, and left-hand scratches to fourth dyads, syncopation, legato riffs, open chords, and blues-scale metal grooves.',
    difficulty: 'Beginner – Intermediate',
    tags: ['Heavy Metal', 'Power Chords', 'Palm Muting', 'Syncopation', 'Blues Riffs', 'Foundations'],
  },
  zhMeta: {
    title: '重金属节奏吉他 · 第一册',
    subtitle: '强力和弦、制音与摇滚节奏基础（第 1–6 章）',
    author: 'OpenTab 精选吉他课程',
    description:
      '系统化的 6 章重金属节奏吉他入门与进阶教材，从 6/5 弦强力和弦、掌心闷音与左手切音打牢根基，逐步掌握四度双音、切分律动、击勾弦连奏、推弦、开放和弦与布鲁斯音阶重型 Riff。',
    difficulty: '入门 – 中级',
    tags: ['重金属', '强力和弦', '掌心闷音', '切分律动', '布鲁斯 Riff', '基础入门'],
  },
  coverSvg,
  chapters: [...RHYTHM_VOL1_CH1_3, ...RHYTHM_VOL1_CH4_6],
});
