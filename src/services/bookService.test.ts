import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  computeBookProgress,
  computeChapterProgress,
  flattenBookExercises,
  makeProgressKey,
  naturalCompare,
} from '@/services/bookService';
import { useBookStore } from '@/stores/bookStore';
import type { CuratedBook, ExerciseStudyProgress } from '@/types/books';

const MOCK_BOOK: CuratedBook = {
  id: 'test-metal-book',
  title: 'Test Metal Workbook',
  subtitle: 'Chapters 7–8',
  author: 'OpenTab Curated Curriculum',
  description: 'Unit test curriculum fixture.',
  difficulty: 'Intermediate',
  language: 'en',
  license: 'CC0-1.0',
  coverUrl: 'books/test-metal-book/cover.svg',
  chapterCount: 2,
  exerciseCount: 4,
  tags: ['Metal', 'Rhythm'],
  updatedAt: '2026-12-12T00:00:00.000Z',
  chapters: [
    {
      id: 'ch07',
      number: 7,
      title: 'Chapter 7 — Barre Chords',
      summary: 'Movable shapes.',
      overview: 'Build movable barre chords and clean syncopation.',
      keyConcepts: ['E-shape roots', 'Clean rests'],
      exercises: [
        {
          id: 'ch07-01-barre',
          order: 1,
          title: 'E-Shape Barre',
          type: 'exercise',
          difficulty: 'Intermediate',
          targetBpm: 100,
          recommendedStartBpm: 70,
          tuning: 'E Standard',
          measureCount: 4,
          trackCount: 2,
          techniques: ['Barre Chords'],
          focus: 'Clean index roll.',
          tips: ['Keep wrist relaxed.'],
          summary: 'Master E-shape barre shapes across frets 1–5.',
          theoryExplanation: 'E-shape barres transpose the open E chord up the neck.',
          mechanics: {
            frettingHand: 'Roll index slightly onto its firmer side.',
            pickingHand: 'Even quarter-note downstrokes.',
          },
          practiceSteps: ['Play cleanly at 70 BPM.', 'Ramp to 100 BPM.'],
          commonMistakes: [{ mistake: 'Muted G string.', fix: 'Move closer to fret wire.' }],
          checklist: ['All 6 strings ring clearly', 'Clean shifts at 100 BPM'],
          fileName: 'ch07-01-barre.gp',
          scoreUrl: 'books/test-metal-book/exercises/ch07-01-barre.gp',
          fileSize: 4096,
        },
        {
          id: 'ch07-02-riff',
          order: 2,
          title: 'Syncopated Riff',
          type: 'riff',
          difficulty: 'Intermediate',
          targetBpm: 120,
          recommendedStartBpm: 85,
          tuning: 'E Standard',
          measureCount: 4,
          trackCount: 2,
          techniques: ['Syncopation'],
          focus: 'Lock with snare.',
          tips: ['Count 1-e-&-a.'],
          summary: 'Lock offbeat accents cleanly.',
          theoryExplanation: 'Syncopated upstrokes create forward groove.',
          mechanics: {
            frettingHand: 'Relax pressure on rests.',
            pickingHand: 'Keep an unbroken down-up pendulum.',
          },
          practiceSteps: ['Count aloud at 85 BPM.', 'Ramp to 120 BPM.'],
          commonMistakes: [{ mistake: 'Ringing rests.', fix: 'Mute immediately.' }],
          checklist: ['Dead silent rests', 'Locked at 120 BPM'],
          fileName: 'ch07-02-riff.gp',
          scoreUrl: 'books/test-metal-book/exercises/ch07-02-riff.gp',
          fileSize: 4096,
        },
      ],
    },
    {
      id: 'ch08',
      number: 8,
      title: 'Chapter 8 — Major Progressions',
      summary: 'Diatonic rock harmony.',
      overview: 'Connect diatonic major triads and bVII cadences.',
      keyConcepts: ['I–ii–iii–IV–V–vi–vii°', 'bVII rock chord'],
      exercises: [
        {
          id: 'ch08-01-triads',
          order: 1,
          title: 'Major Triads',
          type: 'exercise',
          difficulty: 'Intermediate',
          targetBpm: 110,
          recommendedStartBpm: 75,
          tuning: 'E Standard',
          measureCount: 4,
          trackCount: 2,
          techniques: ['Diatonic Chords'],
          focus: 'Smooth voice leading.',
          tips: ['Keep common tones ringing.'],
          summary: 'Play all seven major-key diatonic triads.',
          theoryExplanation: 'Stacking thirds yields the universal major chord formula.',
          mechanics: {
            frettingHand: 'Move shapes as a unit.',
            pickingHand: 'Balanced four-string strums.',
          },
          practiceSteps: ['Name Roman numerals aloud.', 'Build to 110 BPM.'],
          commonMistakes: [{ mistake: 'Gaps between chords.', fix: 'Prepare shape mid-air.' }],
          checklist: ['Recite I–vii° cleanly', 'Smooth transitions at 110 BPM'],
          fileName: 'ch08-01-triads.gp',
          scoreUrl: 'books/test-metal-book/exercises/ch08-01-triads.gp',
          fileSize: 4096,
        },
        {
          id: 'ch08-02-etude',
          order: 2,
          title: 'Chapter 8 Study Etude',
          type: 'etude',
          difficulty: 'Intermediate',
          targetBpm: 132,
          recommendedStartBpm: 90,
          tuning: 'E Standard',
          measureCount: 8,
          trackCount: 2,
          techniques: ['Barre Chords', 'bVII Rock Cadence'],
          focus: 'Full-song stamina.',
          tips: ['Loop transitions.'],
          summary: 'Perform the Chapter 8 study etude.',
          theoryExplanation: 'Combines Mixolydian rock hooks with half-time contrast.',
          mechanics: {
            frettingHand: 'Smooth barre pivots.',
            pickingHand: 'Clean alternate 16th pickups.',
          },
          practiceSteps: ['Loop 4-bar halves.', 'Ramp to 132 BPM.'],
          commonMistakes: [{ mistake: 'Rushing pickups.', fix: 'Count 3-e-&-a.' }],
          checklist: ['Clean half-time drop', 'Played twice through at 132 BPM'],
          fileName: 'ch08-02-etude.gp',
          scoreUrl: 'books/test-metal-book/exercises/ch08-02-etude.gp',
          fileSize: 5120,
        },
      ],
    },
  ],
};

describe('bookService utilities', () => {
  it('sorts chapter and exercise filenames in natural numeric order', () => {
    const names = [
      'ch10-01-gallop.gp',
      'ch07-10-etude.gp',
      'ch07-02-a-shape.gp',
      'ch07-01-e-shape.gp',
      'ch08-03-bvii.gp',
    ];
    const sorted = [...names].sort(naturalCompare);
    expect(sorted).toEqual([
      'ch07-01-e-shape.gp',
      'ch07-02-a-shape.gp',
      'ch07-10-etude.gp',
      'ch08-03-bvii.gp',
      'ch10-01-gallop.gp',
    ]);
  });

  it('flattens book exercises in chapter and exercise order', () => {
    const flat = flattenBookExercises(MOCK_BOOK);
    expect(flat).toHaveLength(4);
    expect(flat.map((item) => item.exercise.id)).toEqual([
      'ch07-01-barre',
      'ch07-02-riff',
      'ch08-01-triads',
      'ch08-02-etude',
    ]);
    expect(flat[2]?.chapter.number).toBe(8);
  });

  it('computes chapter and overall book mastery statistics accurately', () => {
    const progress: Record<string, ExerciseStudyProgress> = {
      [makeProgressKey('test-metal-book', 'ch07-01-barre')]: {
        mastery: 'mastered',
        bestBpm: 105,
        lastPracticedAt: Date.now(),
        practiceCount: 2,
        checkedItems: [0, 1],
      },
      [makeProgressKey('test-metal-book', 'ch07-02-riff')]: {
        mastery: 'practicing',
        bestBpm: 95,
        lastPracticedAt: Date.now(),
        practiceCount: 1,
        checkedItems: [0],
      },
    };

    const ch7Stats = computeChapterProgress('test-metal-book', MOCK_BOOK.chapters[0]!, progress);
    expect(ch7Stats).toEqual({
      total: 2,
      mastered: 1,
      inProgress: 1,
      percent: 50,
    });

    const bookStats = computeBookProgress(MOCK_BOOK, progress);
    expect(bookStats).toEqual({
      total: 4,
      mastered: 1,
      inProgress: 1,
      percent: 25,
    });
  });

  it('ships complete rich English instructional content for all 6 chapters and 32 exercises in Heavy Metal Rhythm Vol. 2', () => {
    const bookPath = path.resolve(
      import.meta.dirname,
      '../../public/books/heavy-metal-rhythm-2/book.json',
    );
    const book = JSON.parse(fs.readFileSync(bookPath, 'utf8')) as CuratedBook;
    expect(book.chapters).toHaveLength(6);

    const flat = flattenBookExercises(book);
    expect(flat).toHaveLength(32);

    for (const ch of book.chapters) {
      expect(ch.overview.length).toBeGreaterThan(80);
      expect(ch.keyConcepts.length).toBeGreaterThanOrEqual(3);
    }

    for (const { exercise } of flat) {
      expect(exercise.summary.length).toBeGreaterThan(30);
      expect(exercise.theoryExplanation.length).toBeGreaterThan(80);
      expect(exercise.mechanics.frettingHand.length).toBeGreaterThan(30);
      expect(exercise.mechanics.pickingHand.length).toBeGreaterThan(30);
      expect(exercise.practiceSteps.length).toBeGreaterThanOrEqual(3);
      expect(exercise.commonMistakes.length).toBeGreaterThanOrEqual(2);
      expect(exercise.checklist.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('bookStore persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useBookStore.setState({
      progress: {},
      lastExerciseByBook: {},
      activeStudy: null,
    });
  });

  it('persists exercise mastery status, monotonic best BPM, and self-check checklist items in localStorage', () => {
    const store = useBookStore.getState();

    store.setExerciseMastery('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre', 'learning');
    store.recordExerciseBpm('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre', 88);
    // Recording a lower BPM should preserve the higher personal best
    store.recordExerciseBpm('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre', 76);
    store.toggleChecklistItem('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre', 2);
    store.toggleChecklistItem('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre', 0);
    // Toggling index 2 again removes it while keeping index 0
    store.toggleChecklistItem('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre', 2);

    const prog = useBookStore
      .getState()
      .getExerciseProgress('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre');
    expect(prog.mastery).toBe('learning');
    expect(prog.bestBpm).toBe(88);
    expect(prog.checkedItems).toEqual([0]);

    store.setExerciseMastery('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre', 'mastered');
    const raw = window.localStorage.getItem('opentab.bookProgress.v1');
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!) as Record<string, ExerciseStudyProgress>;
    const key = makeProgressKey('heavy-metal-rhythm-2', 'ch07-01-e-shape-major-minor-barre');
    expect(parsed[key]?.mastery).toBe('mastered');
    expect(parsed[key]?.bestBpm).toBe(88);
    expect(parsed[key]?.checkedItems).toEqual([0]);
  });
});
