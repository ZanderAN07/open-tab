import type { PracticeStatus } from '@/types/library';
import type { AppLanguage } from '@/types/settings';

export type BookExerciseType = 'exercise' | 'riff' | 'etude';

export interface BookCatalogEntry {
  id: string;
  order?: number;
  title: string;
  subtitle: string;
  author: string;
  description: string;
  difficulty: string;
  language: string;
  coverUrl: string;
  bookUrl: string;
  chapterCount: number;
  exerciseCount: number;
  tags: string[];
}

export interface BookCatalogPayload {
  version: number;
  generatedAt: string;
  books: BookCatalogEntry[];
}

export interface ExerciseMechanics {
  frettingHand: string;
  pickingHand: string;
}

export interface ExerciseMistake {
  mistake: string;
  fix: string;
}

export interface MeasureNote {
  bars: string;
  note: string;
}

export interface BookExercise {
  id: string;
  order: number;
  title: string;
  type: BookExerciseType;
  difficulty: string;
  targetBpm: number;
  recommendedStartBpm: number;
  tuning: string;
  measureCount: number;
  trackCount: number;
  techniques: string[];
  /** Concise 1-sentence focus cue (retained for quick scanning & backward compatibility) */
  focus: string;
  /** Short quick tips (retained for backward compatibility) */
  tips: string[];
  /** Rich structured lesson content */
  summary: string;
  theoryExplanation: string;
  mechanics: ExerciseMechanics;
  practiceSteps: string[];
  commonMistakes: ExerciseMistake[];
  checklist: string[];
  measureNotes?: MeasureNote[];
  fileName: string;
  scoreUrl: string;
  fileSize: number;
}

export interface BookChapter {
  id: string;
  number: number;
  title: string;
  summary: string;
  overview: string;
  keyConcepts: string[];
  exercises: BookExercise[];
}

export interface CuratedBook {
  id: string;
  order?: number;
  title: string;
  subtitle: string;
  author: string;
  description: string;
  difficulty: string;
  language: string;
  license: string;
  coverUrl: string;
  chapterCount: number;
  exerciseCount: number;
  tags: string[];
  updatedAt: string;
  chapters: BookChapter[];
}

export interface ExerciseStudyProgress {
  mastery: PracticeStatus;
  bestBpm: number;
  lastPracticedAt: number | null;
  practiceCount: number;
  checkedItems: number[];
}

export interface ActiveBookStudyContext {
  bookId: string;
  bookTitle: string;
  chapterId: string;
  chapterTitle: string;
  chapterNumber: number;
  chapterOverview: string;
  chapterKeyConcepts: string[];
  exercise: BookExercise;
  flatIndex: number;
  totalExercises: number;
  prevExerciseId: string | null;
  nextExerciseId: string | null;
}

export interface BookProgressStats {
  total: number;
  mastered: number;
  inProgress: number;
  percent: number;
}

export interface BookExerciseLocalization {
  title: string;
  focus?: string;
  tips?: string[];
  summary: string;
  theoryExplanation: string;
  mechanics: ExerciseMechanics;
  practiceSteps: string[];
  commonMistakes: ExerciseMistake[];
  checklist: string[];
  measureNotes?: MeasureNote[];
}

export interface BookChapterLocalization {
  title: string;
  summary: string;
  overview: string;
  keyConcepts: string[];
}

export interface BookLocalizationOverlay {
  language: AppLanguage;
  title: string;
  subtitle: string;
  author: string;
  description: string;
  difficulty: string;
  tags?: string[];
  chapters: Record<string, BookChapterLocalization>;
  exercises: Record<string, BookExerciseLocalization>;
}
