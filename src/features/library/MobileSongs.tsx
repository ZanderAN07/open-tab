import * as Dialog from '@radix-ui/react-dialog';
import { MoreHorizontal, Search, Star, X, Plus, Disc3 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from '@/i18n/useTranslation';
import { useLibraryStore } from '@/stores/libraryStore';
import { useUiStore } from '@/stores/uiStore';
import type { LibraryTabSummary as Tab } from '@/types/library';
import { buildShareUrl, copyTextToClipboard } from '@/utils/deepLink';
import { playFromLibrary } from '@/features/player/playFromLibrary';
import { Vinyl } from './Vinyl';

import './discovery.css';

export function Sheet({
  title,
  close,
  children,
  kind = '',
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  kind?: string;
}) {
  const { t } = useTranslation();
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="discovery-shade" />
        <Dialog.Content
          aria-describedby={undefined}
          className={'discovery discovery-sheet ' + kind}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            const panel = e.target as HTMLElement;
            (
              panel.querySelector<HTMLElement>(
                kind === 'fullscreen-search' ? 'input' : '.sheet-heading button',
              ) ?? panel
            ).focus({ preventScroll: true });
          }}
        >
          <div className="sheet-heading">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close aria-label={t('common.close')}>
              <X size={19} />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function SearchField({
  query,
  change,
  hint,
  id,
}: {
  query: string;
  change: (q: string) => void;
  hint: string;
  id: string;
}) {
  const { isZh } = useTranslation();
  return (
    <div className="song-search">
      <Search size={18} />
      <input
        type="search"
        autoComplete="off"
        data-testid={id}
        value={query}
        onChange={(e) => change(e.target.value)}
        placeholder={hint}
        aria-label={hint}
      />
      {query && (
        <button
          aria-label={isZh ? '清除' : 'Clear'}
          onClick={(e) => {
            change('');
            e.currentTarget.parentElement?.querySelector('input')?.focus();
          }}
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}
export function NewCollection({ created }: { created: (id: string) => void }) {
  const [name, set] = useState('');
  const { isZh } = useTranslation();
  const label = isZh ? '新建曲集' : 'New collection';
  return (
    <form
      className="collection-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) {
          created(useLibraryStore.getState().createCollection(name.trim()));
          set('');
        }
      }}
    >
      <input
        placeholder={label}
        aria-label={label}
        value={name}
        onChange={(e) => set(e.target.value)}
      />
      <button disabled={!name.trim()} aria-label={label}>
        <Plus size={18} />
      </button>
    </form>
  );
}
function Actions({ tab, close }: { tab: Tab; close: () => void }) {
  const { isZh: z } = useTranslation();
  const collections = useLibraryStore((s) => s.collections);
  const lib = useLibraryStore.getState(),
    ui = useUiStore.getState();
  const [adding, setAdding] = useState(false);
  function done(ok: boolean, title: string) {
    ui.pushToast({
      title: ok ? title : z ? '操作失败' : 'Action failed',
      variant: ok ? 'success' : 'error',
    });
    close();
  }
  return (
    <Sheet title={tab.title} close={close} kind="song-actions">
      <div className="sheet-scroll">
        <button
          onClick={() => {
            close();
            lib.setDetailTabId(tab.id);
            ui.setRoute('song');
          }}
        >
          {z ? '曲目详情' : 'Song details'}
        </button>
        <button aria-expanded={adding} onClick={() => setAdding(!adding)}>
          {z ? '添加到曲集' : 'Add to collection'} <Plus size={16} />
        </button>
        {adding && (
          <>
            <NewCollection created={(id) => lib.toggleTabInCollection(id, tab.id)} />
            {collections.map((c) => (
              <button
                key={c.id}
                aria-pressed={c.tabIds.includes(tab.id)}
                onClick={() => lib.toggleTabInCollection(c.id, tab.id)}
              >
                {c.name}
              </button>
            ))}
          </>
        )}
        {tab.source === 'local' ? (
          <button
            style={{ color: 'var(--danger)' }}
            onClick={() => {
              if (confirm(z ? '删除本地曲谱？' : 'Delete this local tab?')) {
                void lib.deleteLocalTab(tab.id);
                close();
              }
            }}
          >
            {z ? '删除' : 'Delete'}
          </button>
        ) : (
          <>
            <button
              disabled={tab.offlineCached}
              onClick={async () =>
                done(await lib.cacheTabOffline(tab.id), z ? '已离线保存' : 'Saved offline')
              }
            >
              {tab.offlineCached
                ? z
                  ? '已离线保存'
                  : 'Saved offline'
                : z
                  ? '离线保存'
                  : 'Save offline'}
            </button>
            <button
              onClick={async () =>
                done(
                  await copyTextToClipboard(
                    buildShareUrl({ origin: location.origin, songId: tab.id }),
                  ),
                  z ? '链接已复制' : 'Link copied',
                )
              }
            >
              {z ? '复制分享链接' : 'Copy share link'}
            </button>
          </>
        )}
      </div>
    </Sheet>
  );
}
export function Songs({
  tabs,
  select,
  compact = false,
}: {
  tabs: Tab[];
  select?: (tab: Tab) => void;
  compact?: boolean;
}) {
  const { isZh: z } = useTranslation();
  const active = useLibraryStore((s) => s.activeTabId);
  const [more, setMore] = useState('');
  const action = tabs.find((t) => t.id === more);
  return (
    <>
      {!tabs.length && (
        <div className="song-empty">
          <Disc3 />
          {z ? '暂无匹配曲谱' : 'No matching tabs'}
        </div>
      )}
      {tabs.map((tab) => (
        <div
          className="song-line"
          key={tab.id}
          data-testid="mobile-song-row"
          data-active={active === tab.id || undefined}
        >
          <button
            className="song-open"
            onClick={() => (select ? select(tab) : playFromLibrary(tab.id))}
          >
            <span className="record">
              <Vinyl artist={tab.artist || tab.title} palette={tab.genre || ''} />
            </span>
            <span className="song-copy">
              <strong>{tab.title}</strong>
              <small>
                <span>{tab.artist || tab.composer}</span>
                {tab.tuningLabel && <span> · {tab.tuningLabel}</span>}
                {tab.tempo > 0 && <span> · {tab.tempo} BPM</span>}
              </small>
            </span>
          </button>
          {!compact && (
            <>
              <button
                aria-pressed={tab.isFavorite}
                aria-label={(z ? '收藏 ' : 'Favorite ') + tab.title}
                onClick={() => void useLibraryStore.getState().toggleFavorite(tab.id)}
              >
                <Star size={18} fill={tab.isFavorite ? 'currentColor' : 'none'} />
              </button>
              <button
                aria-label={(z ? '更多 ' : 'More ') + tab.title}
                onClick={() => setMore(tab.id)}
              >
                <MoreHorizontal size={19} />
              </button>
            </>
          )}
        </div>
      ))}
      {action && <Actions tab={action} close={() => setMore('')} />}
    </>
  );
}
