import type { LibraryTabSummary as Tab } from '@/types/library';
function levenshteinWithin1(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) return false;
      if (a.length > b.length) i += 1;
      else if (b.length > a.length) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function tokenMatchesField(fieldLower: string, token: string): boolean {
  if (fieldLower.includes(token)) return true;
  if (token.length < 4) return false;
  const words = fieldLower.split(/[^a-z0-9#]+/);
  return words.some((w) => w.length >= 4 && levenshteinWithin1(w, token));
}

export function matchesLibrarySearch(fields: string[], query: string): boolean {
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const normalizedFields = fields.filter(Boolean).map((f) => f.toLowerCase());
  return tokens.every((token) => normalizedFields.some((f) => tokenMatchesField(f, token)));
}

export function matches(tab: Tab, q: string) {
  return matchesLibrarySearch(
    [
      tab.title,
      tab.artist,
      tab.composer || '',
      tab.tuningLabel,
      tab.genre || '',
      tab.musicalKey || '',
      ...(tab.instruments || []),
    ],
    q,
  );
}
export function basicTabs(zh: boolean) {
  return zh ? ['全部', '最近', '收藏', '本地'] : ['All', 'Recent', 'Favorites', 'Local'];
}
export function basicMatch(tab: Tab, index: number) {
  return index === 1
    ? tab.lastPlayedAt != null
    : index === 2
      ? tab.isFavorite
      : index === 3
        ? tab.source === 'local'
        : true;
}
export function newFirst(a: Tab, b: Tab) {
  return (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0);
}
