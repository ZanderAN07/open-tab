/**
 * Generates "Heavy Metal Lead Guitar — Vol. 1" (order: 3, Chapters 1–6, 33 exercises, EN + zh-CN)
 * under public/books/heavy-metal-lead-1/.
 */
import { workbookCover } from './workbook-cover.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileBilingualBook } from './book-compiler.mjs';
import { LEAD_VOL1_CH1_3 } from './lead-vol1-ch1-3.mjs';
import { LEAD_VOL1_CH4_6 } from './lead-vol1-ch4-6.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const coverSvg = workbookCover(3);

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
