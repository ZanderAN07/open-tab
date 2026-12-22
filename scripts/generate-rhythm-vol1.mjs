/**
 * Generates "Heavy Metal Rhythm Guitar — Vol. 1" (order: 1, Chapters 1–6, 30+ exercises, EN + zh-CN)
 * under public/books/heavy-metal-rhythm-1/.
 */
import { workbookCover } from './workbook-cover.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileBilingualBook } from './book-compiler.mjs';
import { RHYTHM_VOL1_CH1_3 } from './rhythm-vol1-ch1-3.mjs';
import { RHYTHM_VOL1_CH4_6 } from './rhythm-vol1-ch4-6.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const coverSvg = workbookCover(1);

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
