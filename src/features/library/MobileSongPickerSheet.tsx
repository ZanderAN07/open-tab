import { useState } from 'react';
import { Upload } from 'lucide-react';
import { useLibraryStore } from '@/stores/libraryStore';
import { useUiStore } from '@/stores/uiStore';
import { useTranslation } from '@/i18n/useTranslation';
import { Sheet, SearchField, Songs } from './MobileSongs';
import { basicMatch, basicTabs, newFirst, matches } from './search';

export function MobileSongPickerSheet({
  close,
  onImport,
}: {
  close: () => void;
  onImport: () => void;
}) {
  const { isZh: z } = useTranslation();
  const [limit, show] = useState(30);
  const [query, set] = useState(''),
    [filter, pick] = useState(0);
  const tabs = useLibraryStore((s) => s.tabs),
    active = useLibraryStore((s) => s.activeTabId);
  const results = tabs
    .filter((t) => basicMatch(t, filter) && (!query || matches(t, query)))
    .sort(
      (a, b) =>
        Number(b.id === active) - Number(a.id === active) || (filter === 1 ? newFirst(a, b) : 0),
    );
  return (
    <Sheet title={z ? '切换曲目' : 'Switch song'} close={close} kind="song-picker">
      <div className="picker-tools">
        <SearchField
          id="picker-search"
          hint={z ? '搜索歌名或乐队…' : 'Search songs or artists…'}
          query={query}
          change={(v) => {
            show(30);
            set(v);
          }}
        />
        <button
          aria-label={z ? '导入本地谱' : 'Import local tab'}
          onClick={() => {
            close();
            onImport();
          }}
        >
          <Upload size={19} />
        </button>
      </div>
      <div className="song-rail">
        {basicTabs(z).map((v, i) => (
          <button
            key={v}
            aria-pressed={filter === i}
            onClick={() => {
              show(30);
              pick(i);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="sheet-scroll" key={query + filter}>
        <Songs
          compact
          tabs={results.slice(0, limit)}
          select={(tab) => {
            close();
            useUiStore.getState().setMobileBookPane('score');
            const lib = useLibraryStore.getState();
            lib.recordSearch(query);
            if (tab.id !== active) void lib.selectTab(tab.id);
          }}
        />
        {results.length > limit && (
          <button className="song-more" onClick={() => show(limit + 30)}>
            {z ? '加载更多' : 'Load more'}
          </button>
        )}
      </div>
    </Sheet>
  );
}
