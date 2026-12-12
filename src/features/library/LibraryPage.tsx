import {
  CheckSquare,
  FolderPlus,
  LayoutGrid,
  List,
  Play,
  Search,
  Square,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useLibraryStore } from '@/stores/libraryStore';
import { PRACTICE_STATUS_LABELS } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import type { PracticeStatus } from '@/types/library';
import { cn } from '@/utils/cn';

interface LibraryPageProps {
  onOpenImportPicker: () => void;
}

type SortKey = 'recent' | 'title' | 'tempo' | 'added';

function fuzzyMatch(haystack: string, query: string): boolean {
  const h = haystack.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return true;
  if (h.includes(q)) return true;
  let qi = 0;
  for (let i = 0; i < h.length && qi < q.length; i += 1) {
    if (h[i] === q[qi]) qi += 1;
  }
  return qi === q.length;
}

export function LibraryPage({ onOpenImportPicker }: LibraryPageProps) {
  const tabs = useLibraryStore((s) => s.tabs);
  const collections = useLibraryStore((s) => s.collections);
  const recentSearches = useLibraryStore((s) => s.recentSearches);
  const selectTab = useLibraryStore((s) => s.selectTab);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const deleteLocalTab = useLibraryStore((s) => s.deleteLocalTab);
  const bulkDeleteLocalTabs = useLibraryStore((s) => s.bulkDeleteLocalTabs);
  const createCollection = useLibraryStore((s) => s.createCollection);
  const deleteCollection = useLibraryStore((s) => s.deleteCollection);
  const toggleTabInCollection = useLibraryStore((s) => s.toggleTabInCollection);
  const recordSearch = useLibraryStore((s) => s.recordSearch);
  const clearRecentSearches = useLibraryStore((s) => s.clearRecentSearches);

  const setRoute = useUiStore((s) => s.setRoute);
  const pushToast = useUiStore((s) => s.pushToast);

  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortKey, setSortKey] = useState<SortKey>('recent');
  const [tuningFilter, setTuningFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PracticeStatus>('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [newCollectionName, setNewCollectionName] = useState('');

  const availableTunings = useMemo(
    () => [...new Set(tabs.map((t) => t.tuningLabel).filter(Boolean))].sort(),
    [tabs],
  );
  const availableFormats = useMemo(
    () => [...new Set(tabs.map((t) => t.format))].sort(),
    [tabs],
  );

  const filteredTabs = useMemo(() => {
    const activeCol = collections.find((c) => c.id === collectionFilter);
    const list = tabs.filter((tab) => {
      if (onlyFavorites && !tab.isFavorite) return false;
      if (tuningFilter !== 'all' && tab.tuningLabel !== tuningFilter) return false;
      if (formatFilter !== 'all' && tab.format !== formatFilter) return false;
      if (statusFilter !== 'all' && tab.practiceStatus !== statusFilter) return false;
      if (activeCol && !activeCol.tabIds.includes(tab.id)) return false;

      if (query.trim()) {
        const searchable = [
          tab.title,
          tab.artist,
          tab.genre ?? '',
          tab.tuningLabel,
          tab.fileName,
          ...tab.tags,
          ...(tab.techniques ?? []),
        ].join(' ');
        return fuzzyMatch(searchable, query);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortKey === 'title') return a.title.localeCompare(b.title);
      if (sortKey === 'tempo') return b.tempo - a.tempo;
      if (sortKey === 'added') return b.addedAt - a.addedAt;
      return (b.lastPlayedAt ?? b.addedAt) - (a.lastPlayedAt ?? a.addedAt);
    });
  }, [
    tabs,
    collections,
    onlyFavorites,
    tuningFilter,
    formatFilter,
    statusFilter,
    collectionFilter,
    query,
    sortKey,
  ]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allSelected =
    filteredTabs.length > 0 && filteredTabs.every((t) => selectedIds.includes(t.id));

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(filteredTabs.map((t) => t.id));
  };

  const openInPlayer = (tabId: string) => {
    void selectTab(tabId);
    setRoute('player');
  };

  const selectedLocalCount = selectedIds.filter(
    (id) => tabs.find((t) => t.id === id)?.source === 'local',
  ).length;

  return (
    <div
      data-testid="library-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-6xl space-y-5 pb-12">
        {/* Clean Editorial Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Library &amp; Search
            </h1>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {tabs.length} tabs stored locally in your browser · Fuzzy search, filters, and collections
            </p>
          </div>
          <Button variant="accent" onClick={onOpenImportPicker}>
            <Upload className="h-3.5 w-3.5" />
            Import Tab Files
          </Button>
        </div>

        {/* Row 1: Search & Dynamic Metadata Filters (uniform h-8) */}
        <div className="space-y-3 border-y border-[var(--border-subtle)] py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') recordSearch(query);
                }}
                placeholder="Search songs, artists, tunings, techniques, tags…"
                data-testid="library-page-search"
                className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by tuning"
              value={tuningFilter}
              onChange={(e) => setTuningFilter(e.target.value)}
              className="h-8 min-w-[120px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
            >
              <option value="all">All Tunings</option>
              {availableTunings.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by format"
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              className="h-8 min-w-[112px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
            >
              <option value="all">All Formats</option>
              {availableFormats.map((f) => (
                <option key={f} value={f}>
                  {f.toUpperCase()}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by practice status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | PracticeStatus)}
              className="h-8 min-w-[132px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
            >
              <option value="all">All Mastery</option>
              {Object.entries(PRACTICE_STATUS_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort library"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="h-8 min-w-[136px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
            >
              <option value="recent">Recently Played</option>
              <option value="title">Title (A–Z)</option>
              <option value="tempo">Tempo (BPM)</option>
              <option value="added">Recently Added</option>
            </select>

            <Button
              variant={onlyFavorites ? 'accent-soft' : 'default'}
              size="md"
              onClick={() => setOnlyFavorites((v) => !v)}
            >
              <Star className="h-3.5 w-3.5" fill={onlyFavorites ? 'currentColor' : 'none'} />
              Favorites
            </Button>

            <div className="flex h-8 items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode('list')}
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded cursor-pointer',
                  viewMode === 'list'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)]',
                )}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded cursor-pointer',
                  viewMode === 'grid'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)]',
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Row 2: Collections Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10.5px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Collections
              </span>
              <button
                type="button"
                onClick={() => setCollectionFilter('all')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer',
                  collectionFilter === 'all'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                All Tabs
              </button>
              {collections.map((col) => (
                <span
                  key={col.id}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium',
                    collectionFilter === col.id
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setCollectionFilter(col.id)}
                    className="cursor-pointer"
                  >
                    {col.name} <span className="font-mono text-[10px] text-[var(--text-muted)]">({col.tabIds.length})</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete collection ${col.name}`}
                    onClick={() => {
                      deleteCollection(col.id);
                      if (collectionFilter === col.id) setCollectionFilter('all');
                    }}
                    className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCollectionName.trim()) return;
                createCollection(newCollectionName);
                pushToast({
                  title: `Collection "${newCollectionName.trim()}" created`,
                  variant: 'success',
                });
                setNewCollectionName('');
              }}
            >
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="New collection…"
                className="h-7 w-40 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
              <Button type="submit" size="sm">
                <FolderPlus className="h-3 w-3" /> Add
              </Button>
            </form>
          </div>

          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--text-muted)]">
              <span>Recent:</span>
              {recentSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {item}
                </button>
              ))}
              <button
                type="button"
                onClick={clearRecentSearches}
                className="ml-1 hover:text-[var(--text-primary)] cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Bulk Action Strip */}
        {selectedIds.length > 0 && (
          <div className="flex items-center justify-between rounded-md bg-[var(--bg-elevated)] px-3.5 py-2 text-xs">
            <span className="font-medium text-[var(--text-primary)]">
              {selectedIds.length} selected
            </span>
            <div className="flex items-center gap-2">
              {selectedLocalCount > 0 && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    void bulkDeleteLocalTabs(selectedIds);
                    setSelectedIds([]);
                    pushToast({
                      title: `Deleted ${selectedLocalCount} local file(s)`,
                      variant: 'info',
                    });
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Local ({selectedLocalCount})
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                Clear
              </Button>
            </div>
          </div>
        )}

        {/* Results */}
        {filteredTabs.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">No tabs match your filters</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Try clearing your search or importing a local Guitar Pro / MusicXML file.
            </p>
          </div>
        ) : viewMode === 'list' ? (
          <div>
            {/* Linear-style Subtle Table Header */}
            <div className="grid grid-cols-[28px_1fr_auto] items-center gap-3 border-b border-[var(--border-subtle)] px-2 py-2 text-[10.5px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              <button
                type="button"
                aria-label="Select all tabs"
                onClick={toggleSelectAll}
                className="flex items-center justify-center hover:text-[var(--text-primary)] cursor-pointer"
              >
                {allSelected ? (
                  <CheckSquare className="h-3.5 w-3.5 text-[var(--accent)]" />
                ) : (
                  <Square className="h-3.5 w-3.5" />
                )}
              </button>
              <span>Title &amp; Artist</span>
              <span className="pr-8">Tuning · Tempo · Format</span>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {filteredTabs.map((tab) => {
                const isChecked = selectedIds.includes(tab.id);
                return (
                  <div
                    key={tab.id}
                    className="group grid grid-cols-[28px_1fr_auto] items-center gap-3 px-2 py-2.5 transition-colors hover:bg-[var(--bg-surface)]/80"
                  >
                    <button
                      type="button"
                      aria-label={`Select ${tab.title}`}
                      onClick={() => toggleSelect(tab.id)}
                      className="flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {isChecked ? (
                        <CheckSquare className="h-3.5 w-3.5 text-[var(--accent)]" />
                      ) : (
                        <Square className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100" />
                      )}
                    </button>

                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openInPlayer(tab.id)}
                        aria-label={`Play ${tab.title}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white cursor-pointer"
                      >
                        <Play className="h-3 w-3 translate-x-[0.5px] fill-current" />
                      </button>

                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openInPlayer(tab.id)}
                          className="truncate text-left text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          {tab.title}
                        </button>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                          <span>{tab.artist}</span>
                          <span>·</span>
                          <span>{PRACTICE_STATUS_LABELS[tab.practiceStatus]}</span>
                          {tab.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="font-mono text-[10px]">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="hidden font-mono text-[11px] text-[var(--text-muted)] md:inline">
                        {tab.tuningLabel}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                        {tab.tempo} BPM
                      </span>
                      <span className="w-12 text-right font-mono text-[10px] uppercase text-[var(--text-muted)]">
                        {tab.format}
                      </span>

                      {collections.length > 0 && (
                        <select
                          aria-label={`Add ${tab.title} to collection`}
                          value=""
                          onChange={(e) => {
                            if (!e.target.value) return;
                            toggleTabInCollection(e.target.value, tab.id);
                            pushToast({ title: 'Updated collection', variant: 'success' });
                          }}
                          className="h-6 min-w-[96px] rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10px] text-[var(--text-secondary)]"
                        >
                          <option value="">+ Collection</option>
                          {collections.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.tabIds.includes(tab.id) ? `✓ ${c.name}` : c.name}
                            </option>
                          ))}
                        </select>
                      )}

                      <button
                        type="button"
                        onClick={() => void toggleFavorite(tab.id)}
                        aria-label={`Favorite ${tab.title}`}
                        className="text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <Star className="h-3.5 w-3.5" fill={tab.isFavorite ? 'currentColor' : 'none'} />
                      </button>

                      {tab.source === 'local' && (
                        <button
                          type="button"
                          onClick={() => void deleteLocalTab(tab.id)}
                          aria-label={`Delete ${tab.title}`}
                          className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTabs.map((tab) => (
              <div
                key={tab.id}
                className="flex flex-col justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openInPlayer(tab.id)}
                      className="text-left text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      {tab.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleFavorite(tab.id)}
                      className="text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      <Star className="h-3.5 w-3.5" fill={tab.isFavorite ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{tab.artist}</p>
                  <p className="mt-2.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
                    {tab.format.toUpperCase()} · {tab.tempo} BPM · {tab.tuningLabel}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {PRACTICE_STATUS_LABELS[tab.practiceStatus]}
                  </span>
                  <Button variant="default" size="sm" onClick={() => openInPlayer(tab.id)}>
                    <Play className="h-3 w-3 fill-current" /> Open
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
