import type { PracticeStatus } from '@/types/library';

export type BookExerciseType = 'exercise' | 'riff' | 'etude';

export interface BookCatalogEntry {
  id: string;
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
  focus: string;
  tips: string[];
  fileName: string;
  scoreUrl: string;
  fileSize: number;
}

export interface BookChapter {
  id: string;
  number: number;
  title: string;
  summary: string;
  exercises: BookExercise[];
}

export interface CuratedBook {
  id: string;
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
}

export interface ActiveBookStudyContext {
  bookId: string;
  bookTitle: string;
  chapterId: string;
  chapterTitle: string;
  chapterNumber: number;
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
