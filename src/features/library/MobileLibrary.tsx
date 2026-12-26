import { useUiStore } from '@/stores/uiStore';
import { SlidersHorizontal, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLibraryStore } from '@/stores/libraryStore';
import { useTranslation } from '@/i18n/useTranslation';
import { Songs, Sheet, SearchField, NewCollection } from './MobileSongs';
import { matches, basicMatch, basicTabs, newFirst } from './search';

const defaults = {
  sort: '',
  difficulty: '',
  tuningLabel: '',
  genre: '',
  musicalKey: '',
  collection: '',
  dataset: '',
  licenseSpdx: '',
};
type Field = keyof typeof defaults;
export function MobileLibrary({ onOpenImportPicker }: { onOpenImportPicker: () => void }) {
  const { isZh: z } = useTranslation();
  const tabs = useLibraryStore((s) => s.tabs),
    collections = useLibraryStore((s) => s.collections),
    query = useLibraryStore((s) => s.searchQuery);
  const { setSearchQuery, recordSearch } = useLibraryStore.getState();
  const [filters, set] = useState(defaults),
    [quick, pick] = useState(0),
    [limit, show] = useState(30),
    [open, toggle] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const all = z ? '全部' : 'All';
  const sorts = z
    ? ['推荐', '最近', '曲名', '音乐人', 'BPM']
    : ['Featured', 'Recent', 'Title', 'Artist', 'BPM'];
  const levels = z ? [all, '新手', '中级', '高级'] : [all, 'Beginner', 'Intermediate', 'Advanced'];
  const rail = [
    ...basicTabs(z),
    ...(z
      ? ['新手', '电吉他', '贝斯', '指弹', '古典']
      : ['Beginner', 'Electric', 'Bass', 'Fingerstyle', 'Classical']),
  ];
  const col = collections.find((c) => c.id === filters.collection);
  const style = [/electric/i, /bass/i, /fingerstyle/i, /classical/i][quick - 5];
  const results = tabs.filter((t) => {
    if (!basicMatch(t, quick) || (col && !col.tabIds.includes(t.id))) return false;
    const fields = [
      'difficulty',
      'tuningLabel',
      'genre',
      'musicalKey',
      'dataset',
      'licenseSpdx',
    ] as const;
    if (fields.some((k) => filters[k] && filters[k] !== t[k])) return false;
    if (quick === 4 && t.difficulty !== 'Beginner') return false;
    if (
      style &&
      !style.test([t.genre, t.instruments, t.techniques, t.tags, t.tracksSummary].join(' '))
    )
      return false;
    return !query || matches(t, query);
  });
  if (filters.sort === 'recent' || (!filters.sort && quick === 1)) results.sort(newFirst);
  if (filters.sort === 'title') results.sort((a, b) => a.title.localeCompare(b.title));
  if (filters.sort === 'artist') results.sort((a, b) => a.artist.localeCompare(b.artist));
  if (filters.sort === 'tempo') results.sort((a, b) => b.tempo - a.tempo);
  function resetList() {
    show(30);
    list.current?.scrollTo(0, 0);
  }
  function update(k: Field, v: string) {
    set({ ...filters, [k]: v });
    resetList();
  }
  function clear() {
    set(defaults);
    pick(0);
    resetList();
  }
  const active = (Object.keys(filters) as Field[]).filter((k) => filters[k]);
  const count = active.length + Number(quick !== 0);
  const values = (k: 'genre' | 'musicalKey' | 'dataset' | 'licenseSpdx' | 'tuningLabel') =>
    [...new Set(tabs.map((t) => t[k]).filter((v): v is string => !!v))].sort();
  const tuningOrder = ['E Standard', 'Eb Standard', 'Drop D', 'D Standard'];
  const tunings = values('tuningLabel').sort(
    (a, b) => (tuningOrder.indexOf(a) + 1 || 99) - (tuningOrder.indexOf(b) + 1 || 99),
  );
  const sortValues = ['', 'recent', 'title', 'artist', 'tempo'];
  const difficulty = ['', 'Beginner', 'Intermediate', 'Advanced'];
  function pills(field: Field, label: string, items: string[], names: string[]) {
    return (
      <section>
        <h3>{label}</h3>
        <div className="song-rail">
          {items.map((v, i) => (
            <button key={v} aria-pressed={filters[field] === v} onClick={() => update(field, v)}>
              {names[i]}
            </button>
          ))}
        </div>
      </section>
    );
  }
  const selects = {
    genre: z ? '风格' : 'Genre',
    musicalKey: z ? '调性' : 'Key',
    dataset: z ? '曲库' : 'Dataset',
    licenseSpdx: z ? '许可' : 'License',
  };
  return (
    <div className="discovery phone-library" data-testid="library-page">
      <header>
        <div className="discovery-heading">
          <h1>
            {z ? '吉他曲库' : 'Library'} <small>{tabs.length}</small>
          </h1>
          <button onClick={onOpenImportPicker}>
            <Upload size={16} />
            {z ? '导入' : 'Import'}
          </button>
          <button data-testid="mobile-filter" onClick={() => toggle(true)}>
            <SlidersHorizontal size={16} />
            {z ? '筛选' : 'Filter'}
            {!!count && <b>{count}</b>}
          </button>
        </div>
        <SearchField
          query={query}
          id="library-page-search"
          change={(q) => {
            setSearchQuery(q);
            resetList();
          }}
          hint={z ? '搜索歌名、乐队、调弦…' : 'Search songs, artists, tuning…'}
        />
        <div className="song-rail">
          {!!count && (
            <button className="clear-choice" onClick={clear}>
              {z ? '清除' : 'Clear'}
            </button>
          )}
          {active.map((k) => (
            <button key={k} aria-pressed onClick={() => update(k, '')}>
              {k === 'collection'
                ? col?.name
                : k === 'sort'
                  ? sorts[sortValues.indexOf(filters.sort)]
                  : k === 'difficulty'
                    ? levels[difficulty.indexOf(filters.difficulty)]
                    : filters[k]}
              <X size={13} />
            </button>
          ))}
          {rail.map((v, i) => (
            <button
              key={v}
              aria-pressed={quick === i}
              onClick={() => {
                pick(quick === i ? 0 : i);
                resetList();
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </header>
      <div ref={list} className="song-list">
        <Songs
          tabs={results.slice(0, limit)}
          select={(tab) => {
            recordSearch(query);
            void useLibraryStore.getState().selectTab(tab.id);
            useUiStore.getState().setMobileBookPane('score');
            useUiStore.getState().setRoute('player');
          }}
        />
        {results.length > limit && (
          <button className="song-more" onClick={() => show(limit + 30)}>
            {z ? '加载更多' : 'Load more'} ·{' '}
            {z
              ? '已显示 ' + limit + ' / ' + results.length
              : 'Showing ' + limit + ' of ' + results.length}
          </button>
        )}
      </div>
      {open && (
        <Sheet
          title={z ? '筛选与排序' : 'Filter & sort'}
          kind="filter-sheet"
          close={() => toggle(false)}
        >
          <div className="sheet-scroll">
            {pills('sort', z ? '排序' : 'Sort by', sortValues, sorts)}
            {pills('difficulty', z ? '难度' : 'Difficulty', difficulty, levels)}
            {pills('tuningLabel', z ? '调弦' : 'Tuning', ['', ...tunings], [all, ...tunings])}
            {(Object.keys(selects) as (keyof typeof selects)[]).map((k) => (
              <label key={k}>
                {selects[k]}
                <select
                  aria-label={selects[k]}
                  value={filters[k]}
                  onChange={(e) => update(k, e.target.value)}
                >
                  <option value="">{all}</option>
                  {values(k).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
            {pills(
              'collection',
              z ? '我的曲集' : 'My collections',
              ['', ...collections.map((c) => c.id)],
              [all, ...collections.map((c) => c.name)],
            )}
            <NewCollection created={(id) => update('collection', id)} />
          </div>
          <footer>
            <button onClick={clear}>{z ? '重置' : 'Reset'}</button>
            <button className="song-primary" onClick={() => toggle(false)}>
              {z ? '查看 ' + results.length + ' 首曲谱' : 'Show ' + results.length + ' tabs'}
            </button>
          </footer>
        </Sheet>
      )}
    </div>
  );
}
