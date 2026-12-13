/**
 * Generates "Heavy Metal Lead Guitar — Vol. 1" (order: 3, Chapters 1–6, 33 exercises, EN + zh-CN)
 * under public/books/heavy-metal-lead-1/.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileBilingualBook } from './book-compiler.mjs';
import { LEAD_VOL1_CH1_3 } from './lead-vol1-ch1-3.mjs';
import { LEAD_VOL1_CH4_6 } from './lead-vol1-ch4-6.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

// Distinct minimalist editorial SVG cover (warm amber-gold accent stripe for Lead Vol. 1)
const coverSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
  <defs>
    <linearGradient id="bg-l1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#14110e"/>
      <stop offset="100%" stop-color="#1e1913"/>
    </linearGradient>
    <linearGradient id="stripe-l1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
  </defs>
  <rect width="320" height="420" rx="8" fill="url(#bg-l1)"/>
  <rect x="0" y="0" width="8" height="420" fill="url(#stripe-l1)"/>
  <rect x="28" y="34" width="264" height="1" fill="#33291e"/>
  <text x="28" y="60" fill="#fbbf24" font-family="Inter, -apple-system, sans-serif" font-size="11" font-weight="600" letter-spacing="2">OPENTAB WORKBOOK · LEAD VOL. 1</text>
  <text x="28" y="108" fill="#fafaf9" font-family="Inter, -apple-system, sans-serif" font-size="27" font-weight="700">Heavy Metal</text>
  <text x="28" y="140" fill="#fafaf9" font-family="Inter, -apple-system, sans-serif" font-size="27" font-weight="700">Lead Guitar</text>
  <text x="28" y="170" fill="#a8a29e" font-family="Inter, -apple-system, sans-serif" font-size="13">Pentatonics, Speed, Bends &amp; Solos</text>
  <g stroke="#33291e" stroke-width="1">
    <line x1="28" y1="216" x2="292" y2="216"/>
    <line x1="28" y1="230" x2="292" y2="230"/>
    <line x1="28" y1="244" x2="292" y2="244"/>
    <line x1="28" y1="258" x2="292" y2="258"/>
    <line x1="28" y1="272" x2="292" y2="272"/>
    <line x1="28" y1="286" x2="292" y2="286"/>
  </g>
  <path d="M 62 244 Q 116 236 146 230 T 222 216 L 266 216" fill="none" stroke="#f59e0b" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.55"/>
  <g fill="#fbbf24" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">
    <circle cx="62" cy="244" r="9" fill="#14110e" stroke="#fbbf24" stroke-width="1.6"/>
    <text x="62" y="248" text-anchor="middle">7</text>
    <circle cx="114" cy="230" r="9" fill="#fbbf24"/>
    <text x="114" y="234" text-anchor="middle" fill="#14110e">8</text>
    <circle cx="168" cy="216" r="9" fill="#14110e" stroke="#fbbf24" stroke-width="1.6"/>
    <text x="168" y="220" text-anchor="middle">12</text>
    <circle cx="220" cy="216" r="9" fill="#fbbf24"/>
    <text x="220" y="220" text-anchor="middle" fill="#14110e">15</text>
    <circle cx="266" cy="216" r="9" fill="#14110e" stroke="#fde68a" stroke-width="1.6"/>
    <text x="266" y="220" text-anchor="middle">T</text>
  </g>
  <rect x="28" y="336" width="264" height="1" fill="#33291e"/>
  <text x="28" y="362" fill="#f5f5f4" font-family="JetBrains Mono, monospace" font-size="11">CH. 1–6 · 33 LICKS &amp; SOLOS</text>
  <text x="28" y="384" fill="#78716c" font-family="Inter, -apple-system, sans-serif" font-size="11">Bends · Aeolian · Dorian · Tapping</text>
</svg>
`;

compileBilingualBook({
  repoRoot,
  bookMeta: {
    id: 'heavy-metal-lead-1',
    order: 3,
    title: 'Heavy Metal Lead Guitar — Vol. 1',
    subtitle: 'Pentatonic Phrasing, Speed Picking, Bends & Solo Studies (Chapters 1–6)',
    author: 'OpenTab Curated Curriculum',
    description:
      'A comprehensive 6-chapter heavy metal lead guitar workbook with full multi-track Rhythm Guitar & Electric Bass backing—progressing from Box-1 pentatonics, bends, vibrato, and blues phrasing to 16th-note speed picking, Natural Minor, Dorian mode, sequences, overbends, harmonics, whammy dips, and two-hand tapping.',
    difficulty: 'Beginner – Intermediate',
    tags: ['Lead Guitar', 'Pentatonic', 'Bends', 'Speed Picking', 'Natural Minor', 'Dorian', 'Two-Hand Tapping'],
  },
  zhMeta: {
    title: '重金属主奏吉他 · 第一册',
    subtitle: '五声音阶分句、速弹拨弦、推弦与独奏训练（第 1–6 章）',
    author: 'OpenTab 精选吉他课程',
    description:
      '配备完整节奏吉他与电贝斯多轨伴奏的系统化 6 章重金属主奏吉他教材，从第一把位五声音阶、推弦揉弦与布鲁斯分句起步，层层递进至 16 分音符速弹、自然小调、多利亚调式、音阶模进、1.5 音大推弦、自然泛音、摇把压音与双手点弦独奏。',
    difficulty: '入门 – 中级',
    tags: ['主奏吉他', '五声音阶', '推弦揉弦', '速弹拨弦', '自然小调', '多利亚调式', '双手点弦'],
  },
  coverSvg,
  chapters: [...LEAD_VOL1_CH1_3, ...LEAD_VOL1_CH4_6],
});
