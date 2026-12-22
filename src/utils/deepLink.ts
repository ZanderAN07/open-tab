export interface DeepLinkTarget {
  songId: string | null;
  bookId: string | null;
  exerciseId: string | null;
}

export function parseDeepLink(search: string): DeepLinkTarget {
  const params = new URLSearchParams(search);
  const songId = params.get('song')?.trim() || null;
  const bookId = params.get('book')?.trim() || null;
  const exerciseId = params.get('ex')?.trim() || null;
  return { songId, bookId, exerciseId };
}

export function buildShareUrl(params: {
  origin: string;
  songId?: string | null;
  bookId?: string | null;
  exerciseId?: string | null;
}): string {
  const base = params.origin.replace(/\/+$/, '');
  if (params.bookId && params.exerciseId) {
    const q = new URLSearchParams({
      book: params.bookId,
      ex: params.exerciseId,
    });
    return `${base}/?${q.toString()}`;
  }
  if (params.songId) {
    const q = new URLSearchParams({ song: params.songId });
    return `${base}/?${q.toString()}`;
  }
  return `${base}/`;
}

export function syncPlayerDeepLinkUrl(params: {
  songId?: string | null;
  bookId?: string | null;
  exerciseId?: string | null;
}): void {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  try {
    const url = new URL(window.location.href);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    if (pathname !== '/' && pathname !== '/player') return;

    url.searchParams.delete('song');
    url.searchParams.delete('book');
    url.searchParams.delete('ex');

    if (params.bookId && params.exerciseId) {
      url.searchParams.set('book', params.bookId);
      url.searchParams.set('ex', params.exerciseId);
    } else if (params.songId) {
      url.searchParams.set('song', params.songId);
    }

    const next = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) {
      window.history.replaceState(null, '', next);
    }
  } catch {
    // Ignore history API errors in restricted environments
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
