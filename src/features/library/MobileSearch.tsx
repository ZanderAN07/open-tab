import { useState, useEffect } from 'react';
import { useLibraryStore } from '@/stores/libraryStore';
import { useUiStore } from '@/stores/uiStore';
import { useBookStore } from '@/stores/bookStore';
import { useTranslation } from '@/i18n/useTranslation';
import {
  loadBooksCatalog,
  loadCuratedBook,
  flattenBookExercises,
  loadBookLocalization,
  localizeBook,
} from '@/services/bookService';
import { playFromLibrary } from '@/features/player/playFromLibrary';
import { Sheet, SearchField, Songs } from './MobileSongs';
import { matches } from './search';

async function lessons(lang: 'en' | 'zh-CN') {
  const catalog = await loadBooksCatalog();
  return (
    await Promise.all(
      catalog.map(async (entry) => {
        const book = await loadCuratedBook(entry.id);
        if (!book) return [];
        const localized = localizeBook(book, await loadBookLocalization(entry.id, lang));
        return flattenBookExercises(localized).map(({ chapter, exercise: e }) => ({
          book: entry.id,
          id: e.id,
          title: e.title,
          subtitle: chapter.title,
          keywords: [chapter.title, e.title, e.focus, e.techniques, localized.title]
            .join(' ')
            .toLowerCase(),
        }));
      }),
    )
  ).flat();
}
export function MobileSearch({ onImport }: { onImport: () => void }) {
  const { isZh: z, language, t } = useTranslation();
  const [query, set] = useState('');
  const [index, load] = useState<Awaited<ReturnType<typeof lessons>>>([]);
  useEffect(() => {
    let live = true;
    void lessons(language)
      .then((items) => {
        if (live) load(items);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [language]);
  const tabs = useLibraryStore((s) => s.tabs),
    recent = useLibraryStore((s) => s.recentSearches);
  const ui = useUiStore.getState();
  function close() {
    ui.setCommandPaletteOpen(false);
  }
  function run(action: () => void) {
    useLibraryStore.getState().recordSearch(query);
    close();
    action();
  }
  const q = query.trim().toLowerCase();
  const songs = q ? tabs.filter((t) => matches(t, q)) : [];
  const books = index.filter((e) => e.keywords.includes(q)).slice(0, 6);
  const counts = new Map<string, number>();
  for (const tab of tabs) if (tab.artist) counts.set(tab.artist, (counts.get(tab.artist) ?? 0) + 1);
  const artists = [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name]) => name);
  const actions = [
    [t('cmd.importFile'), onImport],
    [t('tools.tabTuner'), () => useUiStore.setState({ route: 'tools', toolTab: 'tuner' })],
    [t('tools.tabMetronome'), () => useUiStore.setState({ route: 'tools', toolTab: 'metronome' })],
    [t('nav.books'), () => ui.setRoute('books')],
  ] as const;
  return (
    <Sheet kind="fullscreen-search" title={t('topbar.quickSearch')} close={close}>
      <div className="picker-tools">
        <SearchField
          query={query}
          change={set}
          hint={z ? '歌曲、音乐人、练习…' : 'Songs, artists, lessons…'}
          id="command-palette-input"
        />
        <button onClick={close}>{z ? '取消' : 'Cancel'}</button>
      </div>
      <div className="sheet-scroll" key={q}>
        {!q &&
          [recent, artists].map(
            (items, i) =>
              items.length > 0 && (
                <section key={i}>
                  <h3>
                    {i
                      ? z
                        ? '热门音乐人'
                        : 'Popular artists'
                      : z
                        ? '最近搜索'
                        : 'Recent searches'}
                  </h3>
                  <div className="search-chips">
                    {items.map((v) => (
                      <button key={v} onClick={() => set(v)}>
                        {v}
                      </button>
                    ))}
                  </div>
                </section>
              ),
          )}
        {q && (
          <>
            <h3>
              {z ? '歌曲' : 'Songs'} · {songs.length}
            </h3>
            {songs.length > 0 && (
              <Songs
                tabs={songs.slice(0, 6)}
                compact
                select={(tab) => run(() => playFromLibrary(tab.id))}
              />
            )}
            {songs.length > 6 && (
              <button
                className="song-more"
                onClick={() =>
                  run(() => {
                    useLibraryStore.getState().setSearchQuery(query);
                    ui.setRoute('library');
                  })
                }
              >
                {z ? '查看全部' : 'View all'} →
              </button>
            )}
            <h3>{z ? '书籍练习' : 'Workbook lessons'}</h3>
            {books.length ? (
              books.map((e) => (
                <button
                  className="lesson-hit"
                  key={e.book + e.id}
                  onClick={() => run(() => void useBookStore.getState().openExercise(e.book, e.id))}
                >
                  {e.title}
                  <small>{e.subtitle}</small>
                </button>
              ))
            ) : (
              <p>{z ? '暂无匹配练习' : 'No matching lessons'}</p>
            )}
          </>
        )}
        <h3>{z ? '快捷操作' : 'Quick actions'}</h3>
        <div className="search-chips">
          {actions.map(([label, action]) => (
            <button key={label} onClick={() => run(action)}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
