/**
 * Shared AlphaTex -> GP7 compiler, round-trip alphaTab verifier, and bilingual
 * (book.json + book.zh.json) emitter for OpenTab curated study books.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as alphaTab from '@coderline/alphatab';

export const TUNING_TEX = {
  'E Standard': { gtr: 'E4 B3 G3 D3 A2 E2', bass: 'G2 D2 A1 E1' },
  'Drop D': { gtr: 'E4 B3 G3 D3 A2 D2', bass: 'G2 D2 A1 D1' },
  'Eb Standard': { gtr: 'Eb4 Bb3 Gb3 Db3 Ab2 Eb2', bass: 'Gb2 Db2 Ab1 Eb1' },
};

export function compileBilingualBook({ repoRoot, bookMeta, zhMeta, coverSvg, chapters }) {
  const booksRoot = path.join(repoRoot, 'public', 'books');
  const bookDir = path.join(booksRoot, bookMeta.id);
  const exercisesDir = path.join(bookDir, 'exercises');

  fs.mkdirSync(exercisesDir, { recursive: true });
  fs.writeFileSync(path.join(bookDir, 'cover.svg'), coverSvg, 'utf8');

  const settings = new alphaTab.Settings();
  const exporter = new alphaTab.exporter.Gp7Exporter();

  const chaptersJson = [];
  const zhChapters = {};
  const zhExercises = {};
  let totalExercises = 0;

  for (const ch of chapters) {
    const chExercises = [];
    zhChapters[ch.id] = {
      title: ch.zh.title,
      summary: ch.zh.summary,
      overview: ch.zh.overview,
      keyConcepts: ch.zh.keyConcepts,
    };

    for (let i = 0; i < ch.exercises.length; i += 1) {
      const ex = ch.exercises[i];
      const tuningName = ex.tuning || 'E Standard';
      const tuningSpec = TUNING_TEX[tuningName] || TUNING_TEX['E Standard'];

      const trackBlocks = ex.tracks.map((tr) => {
        const tuningStr = tr.tuning || (tr.isBass ? tuningSpec.bass : tuningSpec.gtr);
        return `\\track "${tr.name}"
\\instrument ${tr.instrument}
\\tuning (${tuningStr})
${tr.tex.trim()}`;
      });

      const safeTitle = ex.en.title.replace(/"/g, '\\"');
      const safeArtist = bookMeta.title.replace(/"/g, '\\"');
      const alphaTex = `\\title "${safeTitle}"
\\artist "${safeArtist}"
\\tempo ${ex.targetBpm}
${trackBlocks.join('\n\n')}
`;

      const texImporter = new alphaTab.importer.AlphaTexImporter();
      texImporter.initFromString(alphaTex, settings);
      let score;
      try {
        score = texImporter.readScore();
      } catch (err) {
        console.error(
          `[book-compiler] AlphaTex parse error in ${bookMeta.id}/${ex.id}:`,
          err?.semanticDiagnostics?.items ?? err?.parserDiagnostics?.items ?? err?.message,
        );
        throw err;
      }

      const gpBytes = exporter.export(score, settings);
      const fileName = `${ex.id}.gp`;
      const filePath = path.join(exercisesDir, fileName);
      fs.writeFileSync(filePath, gpBytes);

      // Round-trip verify with alphaTab's real ScoreLoader
      const verified = alphaTab.importer.ScoreLoader.loadScoreFromBytes(
        new Uint8Array(fs.readFileSync(filePath)),
        settings,
      );
      if (!verified || verified.tracks.length === 0 || verified.masterBars.length === 0) {
        throw new Error(`Round-trip verification failed for ${bookMeta.id}/${fileName}`);
      }

      totalExercises += 1;
      const recStart = Math.max(55, Math.round((ex.targetBpm * 0.7) / 5) * 5);

      chExercises.push({
        id: ex.id,
        order: i + 1,
        title: ex.en.title,
        type: ex.type,
        difficulty: ex.difficulty,
        targetBpm: ex.targetBpm,
        recommendedStartBpm: recStart,
        tuning: tuningName,
        measureCount: verified.masterBars.length,
        trackCount: verified.tracks.length,
        techniques: ex.techniques,
        focus: ex.en.summary,
        tips: ex.en.practiceSteps.slice(0, 2),
        summary: ex.en.summary,
        theoryExplanation: ex.en.theoryExplanation,
        mechanics: ex.en.mechanics,
        practiceSteps: ex.en.practiceSteps,
        commonMistakes: ex.en.commonMistakes,
        checklist: ex.en.checklist,
        ...(ex.en.measureNotes ? { measureNotes: ex.en.measureNotes } : {}),
        fileName,
        scoreUrl: `books/${bookMeta.id}/exercises/${fileName}`,
        fileSize: gpBytes.length,
      });

      zhExercises[ex.id] = {
        title: ex.zh.title,
        focus: ex.zh.summary,
        tips: ex.zh.practiceSteps.slice(0, 2),
        summary: ex.zh.summary,
        theoryExplanation: ex.zh.theoryExplanation,
        mechanics: ex.zh.mechanics,
        practiceSteps: ex.zh.practiceSteps,
        commonMistakes: ex.zh.commonMistakes,
        checklist: ex.zh.checklist,
        ...(ex.zh.measureNotes ? { measureNotes: ex.zh.measureNotes } : {}),
      };
    }

    chaptersJson.push({
      id: ch.id,
      number: ch.number,
      title: ch.en.title,
      summary: ch.en.summary,
      overview: ch.en.overview,
      keyConcepts: ch.en.keyConcepts,
      exercises: chExercises,
    });
  }

  const bookJson = {
    id: bookMeta.id,
    order: bookMeta.order,
    title: bookMeta.title,
    subtitle: bookMeta.subtitle,
    author: bookMeta.author,
    description: bookMeta.description,
    difficulty: bookMeta.difficulty,
    language: 'en',
    license: 'CC0-1.0 (Original OpenTab Study Exercises)',
    coverUrl: `books/${bookMeta.id}/cover.svg`,
    chapterCount: chaptersJson.length,
    exerciseCount: totalExercises,
    tags: bookMeta.tags,
    updatedAt: new Date().toISOString(),
    chapters: chaptersJson,
  };

  const bookZhJson = {
    language: 'zh-CN',
    title: zhMeta.title,
    subtitle: zhMeta.subtitle,
    author: zhMeta.author,
    description: zhMeta.description,
    difficulty: zhMeta.difficulty,
    tags: zhMeta.tags,
    chapters: zhChapters,
    exercises: zhExercises,
  };

  fs.writeFileSync(path.join(bookDir, 'book.json'), JSON.stringify(bookJson, null, 2), 'utf8');
  fs.writeFileSync(path.join(bookDir, 'book.zh.json'), JSON.stringify(bookZhJson, null, 2), 'utf8');

  console.log(
    `[book-compiler] Generated "${bookJson.title}" (${bookMeta.id}): ${chaptersJson.length} chapters, ${totalExercises} alphaTab-verified .gp exercises (EN + zh-CN).`,
  );
  return { bookJson, bookZhJson };
}
