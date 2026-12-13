import type {
  BookCatalogEntry,
  BookCatalogPayload,
  BookChapter,
  BookExercise,
  BookLocalizationOverlay,
  BookProgressStats,
  CuratedBook,
  ExerciseStudyProgress,
} from '@/types/books';
import type { AppLanguage } from '@/types/settings';

const BASE = import.meta.env.BASE_URL ?? '/';

const bookDetailCache = new Map<string, CuratedBook>();
const bookLocalizationCache = new Map<string, BookLocalizationOverlay | null>();
const exerciseBytesCache = new Map<string, Uint8Array>();

export function naturalCompare(a: string, b: string): number {
  return a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
}

export function makeProgressKey(bookId: string, exerciseId: string): string {
  return `${bookId}::${exerciseId}`;
}

export function flattenBookExercises(
  book: CuratedBook,
): Array<{ chapter: BookChapter; exercise: BookExercise }> {
  const result: Array<{ chapter: BookChapter; exercise: BookExercise }> = [];
  for (const chapter of book.chapters) {
    for (const exercise of chapter.exercises) {
      result.push({ chapter, exercise });
    }
  }
  return result;
}

export function computeChapterProgress(
  bookId: string,
  chapter: BookChapter,
  progressMap: Record<string, ExerciseStudyProgress>,
): BookProgressStats {
  const total = chapter.exercises.length;
  let mastered = 0;
  let inProgress = 0;

  for (const ex of chapter.exercises) {
    const p = progressMap[makeProgressKey(bookId, ex.id)];
    if (!p || p.mastery === 'not_started') continue;
    if (p.mastery === 'mastered') mastered += 1;
    else inProgress += 1;
  }

  return {
    total,
    mastered,
    inProgress,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

export function computeBookProgress(
  book: CuratedBook,
  progressMap: Record<string, ExerciseStudyProgress>,
): BookProgressStats {
  const all = flattenBookExercises(book);
  const total = all.length;
  let mastered = 0;
  let inProgress = 0;

  for (const { exercise } of all) {
    const p = progressMap[makeProgressKey(book.id, exercise.id)];
    if (!p || p.mastery === 'not_started') continue;
    if (p.mastery === 'mastered') mastered += 1;
    else inProgress += 1;
  }

  return {
    total,
    mastered,
    inProgress,
    percent: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

export function resolveBookAssetUrl(relativePath: string): string {
  return `${BASE}${relativePath.replace(/^\/+/, '')}`;
}

export async function loadBooksCatalog(): Promise<BookCatalogEntry[]> {
  try {
    const res = await fetch(resolveBookAssetUrl('books/catalog.json'));
    if (!res.ok) return [];
    const payload = (await res.json()) as BookCatalogPayload;
    if (!Array.isArray(payload.books)) return [];
    return [...payload.books].sort((a, b) => {
      const ao = a.order ?? Number.MAX_SAFE_INTEGER;
      const bo = b.order ?? Number.MAX_SAFE_INTEGER;
      if (ao !== bo) return ao - bo;
      return naturalCompare(a.title, b.title);
    });
  } catch {
    return [];
  }
}

export async function loadCuratedBook(bookId: string): Promise<CuratedBook | null> {
  const cached = bookDetailCache.get(bookId);
  if (cached) return cached;
  try {
    const res = await fetch(resolveBookAssetUrl(`books/${bookId}/book.json`));
    if (!res.ok) return null;
    const book = (await res.json()) as CuratedBook;
    // Ensure deterministic natural sorting across chapters & exercises
    const normalized: CuratedBook = {
      ...book,
      chapters: [...(book.chapters ?? [])]
        .sort((a, b) => a.number - b.number)
        .map((ch) => ({
          ...ch,
          exercises: [...(ch.exercises ?? [])].sort((a, b) =>
            naturalCompare(a.fileName, b.fileName),
          ),
        })),
    };
    bookDetailCache.set(bookId, normalized);
    return normalized;
  } catch {
    return null;
  }
}

export async function fetchBookExerciseBytes(scoreUrl: string): Promise<Uint8Array> {
  const cached = exerciseBytesCache.get(scoreUrl);
  if (cached) return cached;
  const res = await fetch(resolveBookAssetUrl(scoreUrl));
  if (!res.ok) {
    throw new Error(`Unable to load exercise tablature (HTTP ${res.status}).`);
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  exerciseBytesCache.set(scoreUrl, bytes);
  return bytes;
}

export async function loadBookLocalization(
  bookId: string,
  language: AppLanguage,
): Promise<BookLocalizationOverlay | null> {
  if (language === 'en') return null;
  const cacheKey = `${bookId}:${language}`;
  if (bookLocalizationCache.has(cacheKey)) {
    return bookLocalizationCache.get(cacheKey) ?? null;
  }
  const suffix = language === 'zh-CN' ? 'book.zh.json' : `book.${language}.json`;
  try {
    const res = await fetch(resolveBookAssetUrl(`books/${bookId}/${suffix}`));
    if (!res.ok) {
      bookLocalizationCache.set(cacheKey, null);
      return null;
    }
    const overlay = (await res.json()) as BookLocalizationOverlay;
    bookLocalizationCache.set(cacheKey, overlay);
    return overlay;
  } catch {
    bookLocalizationCache.set(cacheKey, null);
    return null;
  }
}

export function localizeCatalogEntry(
  entry: BookCatalogEntry,
  overlay: BookLocalizationOverlay | null | undefined,
): BookCatalogEntry {
  if (!overlay) return entry;
  return {
    ...entry,
    title: overlay.title || entry.title,
    subtitle: overlay.subtitle || entry.subtitle,
    author: overlay.author || entry.author,
    description: overlay.description || entry.description,
    difficulty: overlay.difficulty || entry.difficulty,
    tags: overlay.tags && overlay.tags.length > 0 ? overlay.tags : entry.tags,
  };
}

export function localizeBook(
  book: CuratedBook,
  overlay: BookLocalizationOverlay | null | undefined,
): CuratedBook {
  if (!overlay) return book;
  return {
    ...book,
    title: overlay.title || book.title,
    subtitle: overlay.subtitle || book.subtitle,
    author: overlay.author || book.author,
    description: overlay.description || book.description,
    difficulty: overlay.difficulty || book.difficulty,
    tags: overlay.tags && overlay.tags.length > 0 ? overlay.tags : book.tags,
    chapters: book.chapters.map((ch) => {
      const chLoc = overlay.chapters?.[ch.id];
      return {
        ...ch,
        title: chLoc?.title || ch.title,
        summary: chLoc?.summary || ch.summary,
        overview: chLoc?.overview || ch.overview,
        keyConcepts:
          chLoc?.keyConcepts && chLoc.keyConcepts.length > 0 ? chLoc.keyConcepts : ch.keyConcepts,
        exercises: ch.exercises.map((ex) => {
          const exLoc = overlay.exercises?.[ex.id];
          if (!exLoc) return ex;
          return {
            ...ex,
            title: exLoc.title || ex.title,
            focus: exLoc.focus || exLoc.summary || ex.focus,
            tips: exLoc.tips && exLoc.tips.length > 0 ? exLoc.tips : ex.tips,
            summary: exLoc.summary || ex.summary,
            theoryExplanation: exLoc.theoryExplanation || ex.theoryExplanation,
            mechanics: exLoc.mechanics ?? ex.mechanics,
            practiceSteps:
              exLoc.practiceSteps && exLoc.practiceSteps.length > 0
                ? exLoc.practiceSteps
                : ex.practiceSteps,
            commonMistakes:
              exLoc.commonMistakes && exLoc.commonMistakes.length > 0
                ? exLoc.commonMistakes
                : ex.commonMistakes,
            checklist:
              exLoc.checklist && exLoc.checklist.length > 0 ? exLoc.checklist : ex.checklist,
            measureNotes:
              exLoc.measureNotes && exLoc.measureNotes.length > 0
                ? exLoc.measureNotes
                : ex.measureNotes,
          };
        }),
      };
    }),
  };
}
