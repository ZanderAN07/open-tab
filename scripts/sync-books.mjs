/**
 * Maintainer CLI: `npm run books:sync`
 *
 * Scans public/books/<bookId>/exercises/ for .gp/.gp5/.gpx/.gp4/.gp3/.musicxml files,
 * verifies every file through @coderline/alphatab's real ScoreLoader.loadScoreFromBytes,
 * preserves handcrafted lesson notes/tips/target BPMs in each book.json, attaches any newly
 * added exercise files in natural numeric order, and rebuilds public/books/catalog.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as alphaTab from '@coderline/alphatab';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const booksRoot = path.join(repoRoot, 'public', 'books');

const SUPPORTED_EXTS = new Set(['.gp', '.gp5', '.gpx', '.gp4', '.gp3', '.musicxml', '.xml']);

export function naturalCompare(a, b) {
  return a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
}

function titleFromFileName(fileName) {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/^ch\d+[-_]\d+[-_]/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function syncAllBooks() {
  if (!fs.existsSync(booksRoot)) {
    console.error(`Missing books directory: ${booksRoot}`);
    process.exit(1);
  }

  const settings = new alphaTab.Settings();
  const bookDirs = fs
    .readdirSync(booksRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(naturalCompare);

  const catalogBooks = [];
  let totalVerified = 0;
  let totalFailed = 0;

  for (const bookId of bookDirs) {
    const bookDir = path.join(booksRoot, bookId);
    const bookJsonPath = path.join(bookDir, 'book.json');
    const exercisesDir = path.join(bookDir, 'exercises');

    if (!fs.existsSync(exercisesDir)) continue;

    const existingBook = fs.existsSync(bookJsonPath)
      ? JSON.parse(fs.readFileSync(bookJsonPath, 'utf8'))
      : {
          id: bookId,
          title: titleFromFileName(bookId),
          subtitle: 'Curated Study Workbook',
          author: 'OpenTab Curated Curriculum',
          description: '',
          difficulty: 'Intermediate',
          language: 'en',
          license: 'CC0-1.0',
          coverUrl: `books/${bookId}/cover.svg`,
          tags: [],
          chapters: [],
        };

    // Index existing handcrafted exercise metadata by fileName
    const existingByFile = new Map();
    for (const ch of existingBook.chapters || []) {
      for (const ex of ch.exercises || []) {
        existingByFile.set(ex.fileName, { chapter: ch, exercise: ex });
      }
    }

    const diskFiles = fs
      .readdirSync(exercisesDir)
      .filter((f) => SUPPORTED_EXTS.has(path.extname(f).toLowerCase()))
      .sort(naturalCompare);

    const verifiedFiles = new Map();
    for (const fileName of diskFiles) {
      const fullPath = path.join(exercisesDir, fileName);
      try {
        const bytes = new Uint8Array(fs.readFileSync(fullPath));
        const score = alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes, settings);
        if (!score || score.tracks.length === 0 || score.masterBars.length === 0) {
          throw new Error('Score has no tracks or measures');
        }
        verifiedFiles.set(fileName, {
          fileSize: bytes.byteLength,
          measureCount: score.masterBars.length,
          trackCount: score.tracks.length,
          tempo: score.tempo > 0 ? Math.round(score.tempo) : 110,
        });
        totalVerified += 1;
      } catch (err) {
        totalFailed += 1;
        console.error(
          `[books:sync] FAILED verification for ${bookId}/${fileName}:`,
          err instanceof Error ? err.message : String(err),
        );
      }
    }

    // Update existing chapters, preserving handcrafted lesson copy & removing missing/broken files
    const seenFiles = new Set();
    const nextChapters = [];
    for (const ch of existingBook.chapters || []) {
      const updatedExercises = [];
      for (const ex of ch.exercises || []) {
        const info = verifiedFiles.get(ex.fileName);
        if (!info) continue;
        seenFiles.add(ex.fileName);
        updatedExercises.push({
          ...ex,
          measureCount: info.measureCount,
          trackCount: info.trackCount,
          fileSize: info.fileSize,
          scoreUrl: `books/${bookId}/exercises/${ex.fileName}`,
        });
      }
      updatedExercises.sort((a, b) => naturalCompare(a.fileName, b.fileName));
      updatedExercises.forEach((ex, idx) => {
        ex.order = idx + 1;
      });
      if (updatedExercises.length > 0) {
        nextChapters.push({ ...ch, exercises: updatedExercises });
      }
    }

    // Attach any newly dropped exercise files to matching chapter (chXX-*) or Bonus Studies
    const newFiles = [...verifiedFiles.keys()].filter((f) => !seenFiles.has(f)).sort(naturalCompare);
    for (const fileName of newFiles) {
      const info = verifiedFiles.get(fileName);
      const chMatch = /^ch(\d+)/i.exec(fileName);
      const chNum = chMatch ? Number.parseInt(chMatch[1], 10) : 99;
      let targetChapter = nextChapters.find((c) => c.number === chNum);
      if (!targetChapter) {
        targetChapter = {
          id: chMatch ? `ch${String(chNum).padStart(2, '0')}` : 'bonus',
          number: chNum,
          title: chMatch ? `Chapter ${chNum}` : 'Additional Exercises',
          summary: 'Curated study exercises.',
          overview: 'Structured guitar rhythm exercises verified for OpenTab Book Study Mode.',
          keyConcepts: ['Practice slowly with a metronome before building speed.'],
          exercises: [],
        };
        nextChapters.push(targetChapter);
      }
      const id = fileName.replace(/\.[^.]+$/, '');
      const recStart = Math.max(55, Math.round((info.tempo * 0.7) / 5) * 5);
      targetChapter.exercises.push({
        id,
        order: targetChapter.exercises.length + 1,
        title: titleFromFileName(fileName),
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: info.tempo,
        recommendedStartBpm: recStart,
        tuning: 'E Standard',
        measureCount: info.measureCount,
        trackCount: info.trackCount,
        techniques: ['Rhythm Guitar'],
        focus: 'Practice slowly with a metronome before ramping to target BPM.',
        tips: ['Keep picking hand relaxed and lock tightly to the beat.'],
        summary: 'Develop clean fretting accuracy and locked rhythmic timing through gradual tempo progression.',
        theoryExplanation:
          'Play this study slowly at first so both hands synchronize cleanly across chord changes and rests before ramping toward the target tempo.',
        mechanics: {
          frettingHand: 'Keep fingers arched close to the fret wires and mute unused strings cleanly.',
          pickingHand: 'Maintain a relaxed wrist with consistent pick depth and even dynamic control.',
        },
        practiceSteps: [
          `Start at ${recStart} BPM with the metronome enabled and verify every note rings clearly.`,
          'Loop tricky measures in 2-bar blocks until transitions feel automatic.',
          `Use Progressive BPM Ramp (+5 BPM increments) to reach ${info.tempo} BPM cleanly.`,
        ],
        commonMistakes: [
          {
            mistake: 'Rushing chord transitions or tensing the picking wrist.',
            fix: 'Slow the tempo by 15% and focus on relaxed, economical motion.',
          },
        ],
        checklist: [
          'All notes and chords ring cleanly with no unwanted string buzz',
          'Steady timing locked to the metronome throughout every bar',
          `Played cleanly through 4 consecutive loops at ${info.tempo} BPM`,
        ],
        fileName,
        scoreUrl: `books/${bookId}/exercises/${fileName}`,
        fileSize: info.fileSize,
      });
    }

    nextChapters.sort((a, b) => a.number - b.number);
    const exerciseCount = nextChapters.reduce((acc, c) => acc + c.exercises.length, 0);

    const updatedBook = {
      ...existingBook,
      chapterCount: nextChapters.length,
      exerciseCount,
      updatedAt: new Date().toISOString(),
      chapters: nextChapters,
    };

    fs.writeFileSync(bookJsonPath, JSON.stringify(updatedBook, null, 2), 'utf8');

    catalogBooks.push({
      id: updatedBook.id,
      ...(typeof updatedBook.order === 'number' ? { order: updatedBook.order } : {}),
      title: updatedBook.title,
      subtitle: updatedBook.subtitle,
      author: updatedBook.author,
      description: updatedBook.description,
      difficulty: updatedBook.difficulty,
      language: updatedBook.language || 'en',
      coverUrl: updatedBook.coverUrl,
      bookUrl: `books/${bookId}/book.json`,
      chapterCount: updatedBook.chapterCount,
      exerciseCount: updatedBook.exerciseCount,
      tags: updatedBook.tags || [],
    });
  }

  catalogBooks.sort((a, b) => {
    const ao = typeof a.order === 'number' ? a.order : Number.MAX_SAFE_INTEGER;
    const bo = typeof b.order === 'number' ? b.order : Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return naturalCompare(a.title, b.title);
  });

  const catalog = {
    version: 1,
    generatedAt: new Date().toISOString(),
    books: catalogBooks,
  };
  fs.writeFileSync(path.join(booksRoot, 'catalog.json'), JSON.stringify(catalog, null, 2), 'utf8');

  console.log(
    `[books:sync] Complete: ${catalogBooks.length} book(s), ${totalVerified} verified exercises, ${totalFailed} failed.`,
  );
  if (totalFailed > 0 || totalVerified === 0) {
    process.exit(1);
  }
}

syncAllBooks();
