import type {
  BookCatalogEntry,
  BookCatalogPayload,
  BookChapter,
  BookExercise,
  BookProgressStats,
  CuratedBook,
  ExerciseStudyProgress,
} from '@/types/books';

const BASE = import.meta.env.BASE_URL ?? '/';

const bookDetailCache = new Map<string, CuratedBook>();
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
    return [...payload.books].sort((a, b) => naturalCompare(a.title, b.title));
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
