import {
  AlertCircle,
  Clock,
  FolderOpen,
  HardDrive,
  Library,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useState, type DragEvent } from 'react';
import { Button } from '@/components/ui/Button';
import type { MessageKey } from '@/i18n/messages';
import { useTranslation } from '@/i18n/useTranslation';
import { useLibraryStore } from '@/stores/libraryStore';
import type { LibraryFilterView, LibraryTabSummary } from '@/types/library';
import { cn } from '@/utils/cn';

interface LibrarySidebarProps {
  onOpenImportPicker: () => void;
  onSelectComplete?: () => void;
}

const FILTER_ITEMS: ReadonlyArray<{ id: LibraryFilterView; labelKey: MessageKey; icon: typeof Library }> = [
  { id: 'all', labelKey: 'library.sidebar.all', icon: Library },
  { id: 'favorites', labelKey: 'library.sidebar.favorites', icon: Star },
  { id: 'recent', labelKey: 'library.sidebar.recent', icon: Clock },
  { id: 'local', labelKey: 'library.sidebar.local', icon: HardDrive },
];

export function LibrarySidebar({ onOpenImportPicker, onSelectComplete }: LibrarySidebarProps) {
  const { t } = useTranslation();
  const tabs = useLibraryStore((s) => s.tabs);
  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const filterView = useLibraryStore((s) => s.filterView);
  const searchQuery = useLibraryStore((s) => s.searchQuery);
  const isImporting = useLibraryStore((s) => s.isImporting);
  const importError = useLibraryStore((s) => s.importError);

  const selectTab = useLibraryStore((s) => s.selectTab);
  const importFiles = useLibraryStore((s) => s.importFiles);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const deleteLocalTab = useLibraryStore((s) => s.deleteLocalTab);
  const setFilterView = useLibraryStore((s) => s.setFilterView);
  const setSearchQuery = useLibraryStore((s) => s.setSearchQuery);
  const clearImportError = useLibraryStore((s) => s.clearImportError);

  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(40);

  const filteredTabs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let list: LibraryTabSummary[] = tabs;

    if (filterView === 'favorites') {
      list = list.filter((t) => t.isFavorite);
    } else if (filterView === 'recent') {
      list = list
        .filter((t) => t.lastPlayedAt !== null)
        .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0));
    } else if (filterView === 'local') {
      list = list.filter((t) => t.source === 'local');
    }

    if (query) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.artist.toLowerCase().includes(query) ||
          t.tuningLabel.toLowerCase().includes(query) ||
          t.fileName.toLowerCase().includes(query),
      );
    }

    return list;
  }, [tabs, filterView, searchQuery]);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDraggingOver(false);
    if (event.dataTransfer.files?.length) {
      void importFiles(event.dataTransfer.files);
    }
  };

  return (
    <aside
      aria-label="Music library"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={handleDrop}
      className={cn(
        'flex h-full w-60 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors',
        isDraggingOver && 'bg-[var(--accent-soft)]/40',
      )}
    >
      {/* Clean Header + Quiet Import Action */}
      <div className="space-y-2.5 border-b border-[var(--border-subtle)] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="pl-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t('library.sidebar.title')}
          </span>
          <Button
            variant="default"
            size="sm"
            disabled={isImporting}
            onClick={onOpenImportPicker}
            data-testid="import-tab-button"
            className="h-7 px-2.5 text-[11px]"
          >
            <Upload className="h-3 w-3" />
            {isImporting ? '…' : t('library.sidebar.import')}
          </Button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('library.sidebar.searchPlaceholder')}
            aria-label="Search library"
            data-testid="library-search-input"
            className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] pl-8 pr-2.5 text-[11.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
          />
        </div>

        <nav aria-label="Library filters" className="grid grid-cols-4 gap-0.5 rounded-md bg-[var(--bg-app)] p-0.5">
          {FILTER_ITEMS.map(({ id, labelKey }) => {
            const active = filterView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFilterView(id)}
                data-testid={`library-filter-${id}`}
                className={cn(
                  'rounded py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
                )}
              >
                {t(labelKey)}
              </button>
            );
          })}
        </nav>

        {importError && (
          <div
            role="alert"
            data-testid="import-error-banner"
            className="flex items-start gap-2 rounded-md border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-2 text-[11px] leading-snug text-[var(--text-primary)]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--danger)]" />
            <span className="flex-1 text-[var(--danger)]">{importError}</span>
            <button
              type="button"
              onClick={clearImportError}
              aria-label="Dismiss import error"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Crisp Borderless Song Rows */}
      <div className="flex-1 overflow-y-auto p-1.5" data-testid="library-tab-list">
        {filteredTabs.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <FolderOpen className="h-4 w-4 text-[var(--text-muted)]" />
            <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">
              {filterView === 'favorites'
                ? 'No favorite tabs yet'
                : filterView === 'recent'
                  ? 'No recently played tabs'
                  : filterView === 'local'
                    ? 'No local files imported'
                    : 'No matching tabs'}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              {filterView === 'favorites'
                ? 'Star any tab to pin it here for quick practice.'
                : 'Drop a Guitar Pro or MusicXML file anywhere to open it.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-0.5">
            {filteredTabs.slice(0, visibleLimit).map((tab) => {
              const isSelected = tab.id === activeTabId;
              return (
                <li key={tab.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    data-testid={`library-item-${tab.id}`}
                    data-active={isSelected ? 'true' : 'false'}
                    onClick={() => {
                      void selectTab(tab.id);
                      onSelectComplete?.();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        void selectTab(tab.id);
                        onSelectComplete?.();
                      }
                    }}
                    className={cn(
                      'group relative flex items-start justify-between gap-2 rounded-md px-2.5 py-2 text-left transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-[var(--bg-elevated)]'
                        : 'hover:bg-[var(--bg-elevated)]/60',
                    )}
                  >
                    {isSelected && (
                      <span className="absolute left-0 top-2 bottom-2 w-[2px] rounded-r bg-[var(--accent)]" />
                    )}

                    <div className="min-w-0 flex-1">
                      <span
                        className={cn(
                          'block truncate text-xs font-medium',
                          isSelected ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)]/90',
                        )}
                      >
                        {tab.title}
                      </span>
                      <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                        {tab.artist}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                        <span className="shrink-0 uppercase text-[var(--text-secondary)]">
                          {tab.format === 'musicxml' ? 'XML' : tab.format}
                        </span>
                        <span>·</span>
                        <span className="shrink-0 whitespace-nowrap">{tab.tempo} BPM</span>
                        <span>·</span>
                        <span className="truncate">{tab.tuningLabel}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-center gap-1">
                      <button
                        type="button"
                        aria-label={
                          tab.isFavorite
                            ? `Remove ${tab.title} from favorites`
                            : `Add ${tab.title} to favorites`
                        }
                        data-testid={`favorite-toggle-${tab.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleFavorite(tab.id);
                        }}
                        className={cn(
                          'rounded p-1 transition-all cursor-pointer',
                          tab.isFavorite
                            ? 'text-[var(--accent)]'
                            : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-100 hover:text-[var(--text-primary)]',
                        )}
                      >
                        <Star
                          className="h-3 w-3"
                          fill={tab.isFavorite ? 'currentColor' : 'none'}
                        />
                      </button>

                      {tab.source === 'local' && (
                        <button
                          type="button"
                          aria-label={`Delete ${tab.title}`}
                          data-testid={`delete-local-${tab.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            void deleteLocalTab(tab.id);
                          }}
                          className="rounded p-1 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100 hover:text-[var(--danger)] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
            {filteredTabs.length > visibleLimit && (
              <li className="pt-1.5 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((n) => n + 50)}
                  className="w-full rounded-md py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Show more ({filteredTabs.length - visibleLimit} remaining)
                </button>
              </li>
            )}
          </ul>
        )}
      </div>

      {/* Quiet Local-First Footer */}
      <div className="border-t border-[var(--border-subtle)] px-3 py-2 text-[10px] text-[var(--text-muted)]">
        Drop GP / MusicXML anywhere · Stored locally
      </div>
    </aside>
  );
}
