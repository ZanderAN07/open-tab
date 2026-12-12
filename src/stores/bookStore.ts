import { create } from 'zustand';
import {
  fetchBookExerciseBytes,
  flattenBookExercises,
  loadBooksCatalog,
  loadCuratedBook,
  makeProgressKey,
} from '@/services/bookService';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePracticeStore } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import type {
  ActiveBookStudyContext,
  BookCatalogEntry,
  CuratedBook,
  ExerciseStudyProgress,
} from '@/types/books';
import type { PracticeStatus } from '@/types/library';

const PROGRESS_STORAGE_KEY = 'opentab.bookProgress.v1';
const LAST_STUDY_STORAGE_KEY = 'opentab.bookLastStudy.v1';

const DEFAULT_PROGRESS: ExerciseStudyProgress = {
  mastery: 'not_started',
  bestBpm: 0,
  lastPracticedAt: null,
  practiceCount: 0,
};

function loadProgressMap(): Record<string, ExerciseStudyProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ExerciseStudyProgress>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveProgressMap(map: Record<string, ExerciseStudyProgress>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function loadLastStudyByBook(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LAST_STUDY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLastStudyByBook(map: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_STUDY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

interface BookStoreState {
  isCatalogLoaded: boolean;
  isLoadingCatalog: boolean;
  catalog: BookCatalogEntry[];
  booksById: Record<string, CuratedBook>;
  selectedBookId: string | null;
  progress: Record<string, ExerciseStudyProgress>;
  lastExerciseByBook: Record<string, string>;
  activeStudy: ActiveBookStudyContext | null;
  isLoadingExercise: boolean;
  error: string | null;

  initBooksCatalog: () => Promise<void>;
  selectBook: (bookId: string | null) => Promise<CuratedBook | null>;
  openExercise: (bookId: string, exerciseId: string) => Promise<boolean>;
  continueBook: (bookId: string) => Promise<boolean>;
  stepExercise: (direction: 'prev' | 'next') => Promise<boolean>;
  clearActiveStudy: () => void;

  setExerciseMastery: (bookId: string, exerciseId: string, mastery: PracticeStatus) => void;
  recordExerciseBpm: (bookId: string, exerciseId: string, bpm: number) => void;
  logBookPracticeMinutes: (bookId: string, exerciseId: string, minutes: number, bpm: number) => void;
  getExerciseProgress: (bookId: string, exerciseId: string) => ExerciseStudyProgress;
}

export const useBookStore = create<BookStoreState>((set, get) => ({
  isCatalogLoaded: false,
  isLoadingCatalog: false,
  catalog: [],
  booksById: {},
  selectedBookId: null,
  progress: loadProgressMap(),
  lastExerciseByBook: loadLastStudyByBook(),
  activeStudy: null,
  isLoadingExercise: false,
  error: null,

  initBooksCatalog: async () => {
    if (get().isCatalogLoaded || get().isLoadingCatalog) return;
    set({ isLoadingCatalog: true, error: null });
    const catalog = await loadBooksCatalog();
    // Eagerly fetch lightweight book outlines so book cards display accurate mastery progress
    const loadedEntries = await Promise.all(
      catalog.map(async (entry) => {
        const book = await loadCuratedBook(entry.id);
        return book ? ([entry.id, book] as const) : null;
      }),
    );
    const booksById: Record<string, CuratedBook> = { ...get().booksById };
    for (const item of loadedEntries) {
      if (item) booksById[item[0]] = item[1];
    }
    set({
      catalog,
      booksById,
      isCatalogLoaded: true,
      isLoadingCatalog: false,
    });
  },

  selectBook: async (bookId) => {
    if (!bookId) {
      set({ selectedBookId: null });
      return null;
    }
    set({ selectedBookId: bookId, error: null });
    const existing = get().booksById[bookId];
    if (existing) return existing;
    const loaded = await loadCuratedBook(bookId);
    if (loaded) {
      set((s) => ({ booksById: { ...s.booksById, [bookId]: loaded } }));
    }
    return loaded;
  },

  openExercise: async (bookId, exerciseId) => {
    set({ isLoadingExercise: true, error: null });
    try {
      const book = get().booksById[bookId] ?? (await loadCuratedBook(bookId));
      if (!book) {
        throw new Error('Could not load curated book metadata.');
      }
      if (!get().booksById[bookId]) {
        set((s) => ({ booksById: { ...s.booksById, [bookId]: book } }));
      }

      const flat = flattenBookExercises(book);
      const flatIndex = flat.findIndex((item) => item.exercise.id === exerciseId);
      if (flatIndex < 0) {
        throw new Error('Selected book exercise was not found.');
      }

      const current = flat[flatIndex]!;
      const prev = flatIndex > 0 ? flat[flatIndex - 1]!.exercise.id : null;
      const next = flatIndex < flat.length - 1 ? flat[flatIndex + 1]!.exercise.id : null;

      const bytes = await fetchBookExerciseBytes(current.exercise.scoreUrl);

      const now = Date.now();
      const key = makeProgressKey(bookId, exerciseId);
      const existingProg = get().progress[key] ?? DEFAULT_PROGRESS;
      const nextProgress: Record<string, ExerciseStudyProgress> = {
        ...get().progress,
        [key]: {
          ...existingProg,
          lastPracticedAt: now,
          practiceCount: existingProg.practiceCount + 1,
        },
      };
      saveProgressMap(nextProgress);

      const nextLastByBook = { ...get().lastExerciseByBook, [bookId]: exerciseId };
      saveLastStudyByBook(nextLastByBook);

      const studyContext: ActiveBookStudyContext = {
        bookId: book.id,
        bookTitle: book.title,
        chapterId: current.chapter.id,
        chapterTitle: current.chapter.title,
        chapterNumber: current.chapter.number,
        exercise: current.exercise,
        flatIndex,
        totalExercises: flat.length,
        prevExerciseId: prev,
        nextExerciseId: next,
      };

      set({
        selectedBookId: book.id,
        activeStudy: studyContext,
        progress: nextProgress,
        lastExerciseByBook: nextLastByBook,
        isLoadingExercise: false,
      });

      // Open seamlessly in the real AlphaTab Player without cluttering the song library
      useLibraryStore
        .getState()
        .openExternalScoreBuffer(`book:${book.id}:${current.exercise.id}`, current.exercise.fileName, bytes);
      useUiStore.getState().setRoute('player');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to open book exercise.';
      set({ isLoadingExercise: false, error: msg });
      return false;
    }
  },

  continueBook: async (bookId) => {
    const book = get().booksById[bookId] ?? (await get().selectBook(bookId));
    if (!book) return false;
    const flat = flattenBookExercises(book);
    if (flat.length === 0) return false;

    const lastId = get().lastExerciseByBook[bookId];
    if (lastId && flat.some((item) => item.exercise.id === lastId)) {
      return get().openExercise(bookId, lastId);
    }

    // Otherwise open the first non-mastered exercise
    const firstUnmastered = flat.find((item) => {
      const p = get().progress[makeProgressKey(bookId, item.exercise.id)];
      return !p || p.mastery !== 'mastered';
    });
    const target = firstUnmastered ?? flat[0]!;
    return get().openExercise(bookId, target.exercise.id);
  },

  stepExercise: async (direction) => {
    const active = get().activeStudy;
    if (!active) return false;
    const targetId = direction === 'prev' ? active.prevExerciseId : active.nextExerciseId;
    if (!targetId) return false;
    return get().openExercise(active.bookId, targetId);
  },

  clearActiveStudy: () => set({ activeStudy: null }),

  setExerciseMastery: (bookId, exerciseId, mastery) => {
    const key = makeProgressKey(bookId, exerciseId);
    const prev = get().progress[key] ?? DEFAULT_PROGRESS;
    const nextMap: Record<string, ExerciseStudyProgress> = {
      ...get().progress,
      [key]: {
        ...prev,
        mastery,
        lastPracticedAt: Date.now(),
      },
    };
    saveProgressMap(nextMap);
    set({ progress: nextMap });
  },

  recordExerciseBpm: (bookId, exerciseId, bpm) => {
    const cleanBpm = Math.max(20, Math.min(300, Math.round(bpm)));
    const key = makeProgressKey(bookId, exerciseId);
    const prev = get().progress[key] ?? DEFAULT_PROGRESS;
    const nextMap: Record<string, ExerciseStudyProgress> = {
      ...get().progress,
      [key]: {
        ...prev,
        bestBpm: Math.max(prev.bestBpm, cleanBpm),
        lastPracticedAt: Date.now(),
      },
    };
    saveProgressMap(nextMap);
    set({ progress: nextMap });
  },

  logBookPracticeMinutes: (bookId, exerciseId, minutes, bpm) => {
    const book = get().booksById[bookId];
    const ex = book
      ? flattenBookExercises(book).find((item) => item.exercise.id === exerciseId)?.exercise
      : null;
    const durSec = Math.max(60, Math.round(minutes * 60));
    const now = Date.now();
    usePracticeStore.getState().addCompletedSession({
      tabId: `book:${bookId}:${exerciseId}`,
      tabTitle: ex ? `${ex.title} (${book?.title ?? 'Book Study'})` : 'Book Study Exercise',
      artist: book?.title ?? 'OpenTab Book Study',
      startedAt: now - durSec * 1000,
      endedAt: now,
      durationSeconds: durSec,
      startBpm: Math.round(bpm),
      maxBpm: Math.round(bpm),
      practicedSections: ex ? [ex.title] : [],
      notes: 'Logged from Book Study Mode',
    });
    get().recordExerciseBpm(bookId, exerciseId, bpm);
  },

  getExerciseProgress: (bookId, exerciseId) => {
    return get().progress[makeProgressKey(bookId, exerciseId)] ?? DEFAULT_PROGRESS;
  },
}));
