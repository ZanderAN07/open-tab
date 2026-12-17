import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Database,
  ExternalLink,
  FolderPlus,
  Info,
  LayoutGrid,
  List,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Square,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/i18n/useTranslation';
import { useLibraryStore } from '@/stores/libraryStore';
import { PRACTICE_STATUS_LABELS } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import type { PracticeStatus, TabDifficulty } from '@/types/library';
import { cn } from '@/utils/cn';
import { playFromLibrary as openInPlayer } from '@/features/player/playFromLibrary';
import { formatTimeMs } from '@/utils/musicMath';

function Vinyl({ artist, palette }: { artist: string; palette: string }) {
  const hash = Array.from(artist + palette).reduce(
    (sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0,
    0,
  );
  const color = ['#efb195', '#9dd9c1', '#cac0ef', '#f1cc88', '#9cc6eb', '#efa6ba'][hash % 6];
  return (
    <svg className="vinyl" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="6" fill={color} />
      <circle cx="16" cy="16" r="14" fill="#22221f" />
      {[10, 12].map((r) => (
        <circle
          key={r}
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke={color}
          strokeOpacity=".42"
          strokeDasharray="13 6 4 9"
          transform={`rotate(${hash % 360} 16 16)`}
        />
      ))}
      <circle cx="16" cy="16" r="7.5" fill={color} />
      <text x="16" y="19.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#161613">
        {artist.charAt(0).toUpperCase()}
      </text>
    </svg>
  );
}

interface LibraryPageProps {
  onOpenImportPicker: () => void;
}

type SortKey = 'recent' | 'title' | 'composer' | 'tempo' | 'duration' | 'added';
type DiscoveryCategory =
  'all' | 'beginner' | 'classical' | 'fingerstyle' | 'electric' | 'bass' | 'exercises' | 'uploads';

const PAGE_SIZE = 30;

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

function matchesLibrarySearch(fields: string[], query: string): boolean {
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const normalizedFields = fields.filter(Boolean).map((f) => f.toLowerCase());
  return tokens.every((token) => normalizedFields.some((f) => tokenMatchesField(f, token)));
}

const CATEGORY_TABS: ReadonlyArray<{ id: DiscoveryCategory; label: string }> = [
  { id: 'all', label: 'All Songs' },
  { id: 'beginner', label: 'Beginner-Friendly' },
  { id: 'classical', label: 'Classical Guitar' },
  { id: 'fingerstyle', label: 'Fingerstyle' },
  { id: 'electric', label: 'Electric Guitar' },
  { id: 'bass', label: 'Bass Guitar' },
  { id: 'exercises', label: 'Practice Exercises' },
  { id: 'uploads', label: 'User Uploads' },
];

export function LibraryPage({ onOpenImportPicker }: LibraryPageProps) {
  const { t, isZh } = useTranslation();
  const tabs = useLibraryStore((s) => s.tabs);
  const collections = useLibraryStore((s) => s.collections);
  const recentSearches = useLibraryStore((s) => s.recentSearches);
  const catalogReport = useLibraryStore((s) => s.catalogReport);
  const globalQuery = useLibraryStore((s) => s.searchQuery);
  const setGlobalQuery = useLibraryStore((s) => s.setSearchQuery);

  const setDetailTabId = useLibraryStore((s) => s.setDetailTabId);
  const refreshCatalog = useLibraryStore((s) => s.refreshCatalog);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const deleteLocalTab = useLibraryStore((s) => s.deleteLocalTab);
  const bulkDeleteLocalTabs = useLibraryStore((s) => s.bulkDeleteLocalTabs);
  const createCollection = useLibraryStore((s) => s.createCollection);
  const deleteCollection = useLibraryStore((s) => s.deleteCollection);
  const recordSearch = useLibraryStore((s) => s.recordSearch);
  const clearRecentSearches = useLibraryStore((s) => s.clearRecentSearches);

  const setRoute = useUiStore((s) => s.setRoute);
  const pushToast = useUiStore((s) => s.pushToast);

  const [subView, setSubView] = useState<'catalog' | 'management'>('catalog');
  const [category, setCategory] = useState<DiscoveryCategory>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortKey, setSortKey] = useState<SortKey>('recent');
  const [datasetFilter, setDatasetFilter] = useState('all');
  const [genreFilter, setGenreFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | TabDifficulty>('all');
  const [keyFilter, setKeyFilter] = useState('all');
  const [licenseFilter, setLicenseFilter] = useState('all');
  const [tuningFilter, setTuningFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PracticeStatus>('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [page, setPage] = useState(1);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const query = globalQuery;
  const setQuery = (val: string) => {
    setGlobalQuery(val);
    setPage(1);
  };

  // Dynamic metadata option lists derived strictly from real imported scores
  const availableDatasets = useMemo(
    () => [...new Set(tabs.map((t) => t.dataset).filter((v): v is string => Boolean(v)))].sort(),
    [tabs],
  );
  const availableGenres = useMemo(
    () => [...new Set(tabs.map((t) => t.genre).filter((v): v is string => Boolean(v)))].sort(),
    [tabs],
  );
  const availableKeys = useMemo(
    () => [...new Set(tabs.map((t) => t.musicalKey).filter((v): v is string => Boolean(v)))].sort(),
    [tabs],
  );
  const availableLicenses = useMemo(
    () =>
      [...new Set(tabs.map((t) => t.licenseSpdx).filter((v): v is string => Boolean(v)))].sort(),
    [tabs],
  );
  const availableTunings = useMemo(
    () => [...new Set(tabs.map((t) => t.tuningLabel).filter(Boolean))].sort(),
    [tabs],
  );

  // Instant search suggestions (top matching titles & composers)
  const searchSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: Array<{ label: string; meta: string; tabId?: string }> = [];
    const seenComposers = new Set<string>();
    for (const t of tabs) {
      const comp = t.composer || t.artist;
      if (comp && comp.toLowerCase().includes(q) && !seenComposers.has(comp)) {
        seenComposers.add(comp);
        results.push({ label: comp, meta: 'Composer / Artist' });
      }
      if (t.title.toLowerCase().includes(q)) {
        results.push({ label: t.title, meta: `${comp} · ${t.tempo} BPM`, tabId: t.id });
      }
      if (results.length >= 6) break;
    }
    return results;
  }, [tabs, query]);

  const filteredTabs = useMemo(() => {
    const activeCol = collections.find((c) => c.id === collectionFilter);
    const list = tabs.filter((tab) => {
      if (onlyFavorites && !tab.isFavorite) return false;
      if (datasetFilter !== 'all' && tab.dataset !== datasetFilter) return false;
      if (genreFilter !== 'all' && tab.genre !== genreFilter) return false;
      if (difficultyFilter !== 'all' && tab.difficulty !== difficultyFilter) return false;
      if (keyFilter !== 'all' && tab.musicalKey !== keyFilter) return false;
      if (licenseFilter !== 'all' && tab.licenseSpdx !== licenseFilter) return false;
      if (tuningFilter !== 'all' && tab.tuningLabel !== tuningFilter) return false;
      if (statusFilter !== 'all' && tab.practiceStatus !== statusFilter) return false;
      if (activeCol && !activeCol.tabIds.includes(tab.id)) return false;

      if (category === 'beginner' && tab.difficulty !== 'Beginner') return false;
      if (
        category === 'classical' &&
        !(
          tab.dataset === 'Mutopia Project' ||
          tab.genre?.toLowerCase().includes('classical') ||
          tab.instruments?.some((i) => i.toLowerCase().includes('classical'))
        )
      ) {
        return false;
      }
      if (
        category === 'fingerstyle' &&
        !(
          tab.tags.includes('fingerstyle') ||
          tab.techniques?.some((x) => x.toLowerCase().includes('fingerstyle'))
        )
      ) {
        return false;
      }
      if (
        category === 'electric' &&
        !tab.instruments?.some((i) => i.toLowerCase().includes('electric'))
      ) {
        return false;
      }
      if (category === 'bass' && !tab.instruments?.some((i) => i.toLowerCase().includes('bass'))) {
        return false;
      }
      if (
        category === 'exercises' &&
        !(
          tab.title.toLowerCase().includes('study') ||
          tab.title.toLowerCase().includes('etude') ||
          tab.title.toLowerCase().includes('exercise') ||
          tab.dataset === 'GuitarSet'
        )
      ) {
        return false;
      }
      if (category === 'uploads' && tab.source !== 'local') return false;

      if (query.trim()) {
        const searchableFields = [
          tab.title,
          tab.artist,
          tab.composer ?? '',
          tab.dataset ?? '',
          tab.genre ?? '',
          tab.musicalKey ?? '',
          tab.tuningLabel,
          tab.licenseSpdx ?? '',
          tab.fileName,
          ...tab.tags,
          ...(tab.instruments ?? []),
          ...(tab.techniques ?? []),
        ];
        return matchesLibrarySearch(searchableFields, query);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortKey === 'title') return a.title.localeCompare(b.title);
      if (sortKey === 'composer') {
        return (a.composer || a.artist).localeCompare(b.composer || b.artist);
      }
      if (sortKey === 'tempo') return b.tempo - a.tempo;
      if (sortKey === 'duration') return (b.durationSeconds ?? 0) - (a.durationSeconds ?? 0);
      if (sortKey === 'added') return b.addedAt - a.addedAt;
      return (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0) || b.addedAt - a.addedAt;
    });
  }, [
    tabs,
    collections,
    onlyFavorites,
    datasetFilter,
    genreFilter,
    difficultyFilter,
    keyFilter,
    licenseFilter,
    tuningFilter,
    statusFilter,
    collectionFilter,
    category,
    query,
    sortKey,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredTabs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageTabs = useMemo(
    () => filteredTabs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredTabs, safePage],
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allSelectedOnPage =
    pageTabs.length > 0 && pageTabs.every((t) => selectedIds.includes(t.id));

  const toggleSelectAllPage = () => {
    if (allSelectedOnPage) {
      setSelectedIds((prev) => prev.filter((id) => !pageTabs.some((t) => t.id === id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...pageTabs.map((t) => t.id)])]);
    }
  };

  const openSongDetail = (tabId: string) => {
    setDetailTabId(tabId);
    setRoute('song');
  };

  const selectedLocalCount = selectedIds.filter(
    (id) => tabs.find((t) => t.id === id)?.source === 'local',
  ).length;

  const hasActiveFilters =
    category !== 'all' ||
    datasetFilter !== 'all' ||
    genreFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    keyFilter !== 'all' ||
    licenseFilter !== 'all' ||
    tuningFilter !== 'all' ||
    statusFilter !== 'all' ||
    collectionFilter !== 'all' ||
    onlyFavorites ||
    query.trim().length > 0;

  const resetFilters = () => {
    setCategory('all');
    setDatasetFilter('all');
    setGenreFilter('all');
    setDifficultyFilter('all');
    setKeyFilter('all');
    setLicenseFilter('all');
    setTuningFilter('all');
    setStatusFilter('all');
    setCollectionFilter('all');
    setOnlyFavorites(false);
    setQuery('');
    setPage(1);
  };

  return (
    <div
      data-testid="library-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-6xl space-y-5 pb-12">
        {/* Header & Catalog/Management Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              {t('library.title')}
            </h1>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {isZh
                ? `共 ${tabs.length} 首曲谱 · 匹配 ${filteredTabs.length} 首`
                : `${tabs.length} scores · ${filteredTabs.length} matching`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setSubView('catalog')}
                data-testid="library-subview-catalog"
                className={cn(
                  'rounded px-2.5 py-1 text-xs font-medium cursor-pointer',
                  subView === 'catalog'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                {t('library.tabCatalog')} ({tabs.length})
              </button>
              <button
                type="button"
                onClick={() => setSubView('management')}
                data-testid="library-subview-management"
                className={cn(
                  'inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium cursor-pointer',
                  subView === 'management'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                <Database className="h-3 w-3" />
                {t('library.tabManagement')}
              </button>
            </div>

            <Button variant="accent" size="sm" onClick={onOpenImportPicker}>
              <Upload className="h-3.5 w-3.5" />
              {t('library.importFiles')}
            </Button>
          </div>
        </div>

        {/* ==================== VIEW 1: CATALOG & DISCOVERY ==================== */}
        {subView === 'catalog' && (
          <>
            {/* Curated Category Strip */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    setPage(1);
                  }}
                  aria-pressed={category === cat.id}
                  data-testid={`library-cat-${cat.id}`}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                    category === cat.id
                      ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {isZh
                    ? {
                        all: '全部',
                        beginner: '适合新手',
                        classical: '古典吉他',
                        fingerstyle: '指弹',
                        electric: '电吉他',
                        bass: '贝斯',
                        exercises: '练习曲',
                        uploads: '本地导入',
                      }[cat.id]
                    : cat.label}
                </button>
              ))}
            </div>

            {/* Search + Dynamic Metadata Filters */}
            <div className="space-y-3 border-y border-[var(--border-subtle)] py-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[240px] flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="search"
                    value={query}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => window.setTimeout(() => setShowSuggestions(false), 160)}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        recordSearch(query);
                        setShowSuggestions(false);
                      }
                    }}
                    placeholder={
                      isZh ? '搜索曲名、音乐人、调性、风格或技巧…' : 'Search songs, artists, keys…'
                    }
                    data-testid="library-page-search"
                    className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                  />

                  {/* Instant Search Suggestions Dropdown */}
                  {showSuggestions && searchSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-9 z-30 overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1 shadow-lg">
                      {searchSuggestions.map((sug, idx) => (
                        <button
                          key={`${sug.label}-${idx}`}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            if (sug.tabId) {
                              openSongDetail(sug.tabId);
                            } else {
                              setQuery(sug.label);
                              recordSearch(sug.label);
                            }
                            setShowSuggestions(false);
                          }}
                          className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs hover:bg-[var(--bg-elevated)] cursor-pointer"
                        >
                          <span className="truncate font-medium text-[var(--text-primary)]">
                            {sug.label}
                          </span>
                          <span className="ml-2 shrink-0 text-[10.5px] text-[var(--text-muted)]">
                            {sug.meta}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <select
                  aria-label="Filter by dataset"
                  value={datasetFilter}
                  onChange={(e) => {
                    setDatasetFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-8 min-w-[132px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                >
                  <option value="all">{isZh ? '全部曲库' : 'All Datasets'}</option>
                  {availableDatasets.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by genre"
                  value={genreFilter}
                  onChange={(e) => {
                    setGenreFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-8 min-w-[120px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                >
                  <option value="all">{isZh ? '全部风格' : 'All Genres'}</option>
                  {availableGenres.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by difficulty"
                  value={difficultyFilter}
                  onChange={(e) => {
                    setDifficultyFilter(e.target.value as 'all' | TabDifficulty);
                    setPage(1);
                  }}
                  className="h-8 min-w-[120px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                >
                  <option value="all">{isZh ? '全部难度' : 'All Levels'}</option>
                  <option value="Beginner">{isZh ? '初级' : 'Beginner'}</option>
                  <option value="Intermediate">{isZh ? '中级' : 'Intermediate'}</option>
                  <option value="Advanced">{isZh ? '高级' : 'Advanced'}</option>
                </select>

                <select
                  aria-label="Filter by musical key"
                  value={keyFilter}
                  onChange={(e) => {
                    setKeyFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-8 min-w-[106px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                >
                  <option value="all">{isZh ? '全部调性' : 'All Keys'}</option>
                  {availableKeys.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by license"
                  value={licenseFilter}
                  onChange={(e) => {
                    setLicenseFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-8 min-w-[120px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                >
                  <option value="all">{isZh ? '全部许可' : 'All Licenses'}</option>
                  {availableLicenses.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by tuning"
                  value={tuningFilter}
                  onChange={(e) => {
                    setTuningFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-8 min-w-[116px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                >
                  <option value="all">{isZh ? '全部调弦' : 'All Tunings'}</option>
                  {availableTunings.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort library"
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as SortKey)}
                  className="h-8 min-w-[136px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                >
                  <option value="recent">{isZh ? '排序 · 精选' : 'Sort: Featured'}</option>
                  <option value="title">{isZh ? '曲名 (A–Z)' : 'Title (A–Z)'}</option>
                  <option value="composer">{isZh ? '作曲家 (A–Z)' : 'Composer (A–Z)'}</option>
                  <option value="tempo">{isZh ? '速度 (BPM)' : 'Tempo (BPM)'}</option>
                  <option value="duration">{isZh ? '时长' : 'Duration'}</option>
                  <option value="added">{isZh ? '最近添加' : 'Recently Added'}</option>
                </select>

                <Button
                  variant={onlyFavorites ? 'accent-soft' : 'default'}
                  size="md"
                  onClick={() => {
                    setOnlyFavorites((v) => !v);
                    setPage(1);
                  }}
                >
                  <Star className="h-3.5 w-3.5" fill={onlyFavorites ? 'currentColor' : 'none'} />
                  {isZh ? '收藏' : 'Favorites'}
                </Button>

                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={resetFilters}>
                    Reset
                  </Button>
                )}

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

              {/* Collections Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[10.5px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    {isZh ? '曲集' : 'Collections'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCollectionFilter('all');
                      setPage(1);
                    }}
                    className={cn(
                      'rounded-md px-2.5 py-1 font-medium cursor-pointer',
                      collectionFilter === 'all'
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    {isZh ? '全部' : 'All'}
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
                        onClick={() => {
                          setCollectionFilter(col.id);
                          setPage(1);
                        }}
                        className="cursor-pointer"
                      >
                        {col.name}{' '}
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          ({col.tabIds.length})
                        </span>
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
                    placeholder={isZh ? '新建曲集…' : 'New collection…'}
                    className="h-7 w-36 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] text-[var(--text-primary)]"
                  />
                  <Button type="submit" size="sm">
                    <FolderPlus className="h-3 w-3" /> {isZh ? '添加' : 'Add'}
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

            {/* Paginated High-Performance Song List / Grid */}
            {pageTabs.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  No scores match your current filters
                </p>
                <Button variant="default" size="sm" className="mt-3" onClick={resetFilters}>
                  Reset Filters
                </Button>
              </div>
            ) : viewMode === 'list' ? (
              <div>
                <div className="library-row border-b border-[var(--border-subtle)] px-2 py-2 text-[10.5px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  <button
                    type="button"
                    aria-label="Select all on page"
                    onClick={toggleSelectAllPage}
                    className="flex items-center justify-center hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {allSelectedOnPage ? (
                      <CheckSquare className="h-3.5 w-3.5 text-[var(--accent)]" />
                    ) : (
                      <Square className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <span>{isZh ? '曲名 / 音乐人' : 'Title / Artist'}</span>
                  <span className="row-tuning">{isZh ? '调弦' : 'Tuning'}</span>
                  <span>BPM</span>
                  <span className="row-duration">{isZh ? '时长' : 'Time'}</span>
                  <span className="row-level">{isZh ? '难度' : 'Difficulty'}</span>
                  <span className="row-format">{isZh ? '格式' : 'Format'}</span>
                  <span>{isZh ? '操作' : 'Actions'}</span>
                </div>

                <div className="divide-y divide-[var(--border-subtle)]">
                  {pageTabs.map((tab) => {
                    const isChecked = selectedIds.includes(tab.id);
                    return (
                      <div
                        key={tab.id}
                        className="group library-row px-2 py-2.5 transition-colors hover:bg-[var(--bg-surface)]/80"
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
                            className="record-play"
                          >
                            <Vinyl
                              artist={tab.artist || tab.composer || tab.title}
                              palette={(tab.genre ?? '') + tab.tuningLabel}
                            />
                            <Play size={15} className="fill-current" />
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openSongDetail(tab.id)}
                              className="block max-w-full truncate text-left text-[13px] font-semibold hover:text-[var(--accent)] cursor-pointer"
                              title={tab.title}
                            >
                              {tab.title}
                            </button>
                            <div
                              className="truncate text-[11px] text-[var(--text-muted)]"
                              title={[
                                tab.composer || tab.artist,
                                tab.genre,
                                tab.dataset,
                                tab.musicalKey,
                                tab.licenseSpdx,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            >
                              {[tab.composer || tab.artist, tab.genre, tab.dataset]
                                .filter(Boolean)
                                .join(' · ')}
                            </div>
                          </div>
                        </div>
                        <span className="row-tuning truncate" title={tab.tuningLabel}>
                          {tab.tuningLabel || '—'}
                        </span>
                        <span>{tab.tempo || '—'}</span>
                        <span className="row-duration">
                          {tab.durationSeconds ? formatTimeMs(tab.durationSeconds * 1000) : '—'}
                        </span>
                        <span className="row-level">
                          {isZh && tab.difficulty
                            ? ((
                                {
                                  Beginner: '初级',
                                  Intermediate: '中级',
                                  Advanced: '高级',
                                } as Record<string, string>
                              )[tab.difficulty] ?? tab.difficulty)
                            : (tab.difficulty ?? '—')}
                        </span>
                        <span className="row-format" title={tab.licenseSpdx ?? ''}>
                          {tab.format.toUpperCase()}
                        </span>
                        <div className="row-actions">
                          <button
                            type="button"
                            onClick={() => openSongDetail(tab.id)}
                            data-testid={`song-detail-btn-${tab.id}`}
                            aria-label={`Details for ${tab.title}`}
                            title="Song Details & Licensing"
                            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Info className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void toggleFavorite(tab.id)}
                            aria-pressed={tab.isFavorite}
                            aria-label={`Favorite ${tab.title}`}
                            className="text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              fill={tab.isFavorite ? 'currentColor' : 'none'}
                            />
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
                {pageTabs.map((tab) => (
                  <div
                    key={tab.id}
                    className="flex flex-col justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openSongDetail(tab.id)}
                          className="text-left text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          {tab.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleFavorite(tab.id)}
                          className="text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            fill={tab.isFavorite ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {tab.composer || tab.artist} · {tab.dataset ?? 'Local'}
                      </p>
                      <p className="mt-2 font-mono text-[10.5px] text-[var(--text-secondary)]">
                        {tab.tempo} BPM · {tab.musicalKey || tab.tuningLabel} ·{' '}
                        {tab.licenseSpdx ?? tab.format.toUpperCase()}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {tab.difficulty ?? PRACTICE_STATUS_LABELS[tab.practiceStatus]}
                      </span>
                      <div className="flex gap-1.5">
                        <Button variant="ghost" size="sm" onClick={() => openSongDetail(tab.id)}>
                          Details
                        </Button>
                        <Button variant="default" size="sm" onClick={() => openInPlayer(tab.id)}>
                          <Play className="h-3 w-3 fill-current" /> Play
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination Footer */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  Showing {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(safePage * PAGE_SIZE, filteredTabs.length)} of {filteredTabs.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="default"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </Button>
                  <span className="px-2 font-mono text-[11px] text-[var(--text-secondary)]">
                    {safePage} / {totalPages}
                  </span>
                  <Button
                    variant="default"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== VIEW 2: DATASET & LIBRARY MANAGEMENT ==================== */}
        {subView === 'management' && (
          <div
            data-testid="library-management-panel"
            className="space-y-6 border-t border-[var(--border-subtle)] pt-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Open Dataset Pipeline &amp; Verification Status
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {catalogReport
                    ? `Last pipeline build: ${new Date(catalogReport.generatedAt).toLocaleString()} · ${catalogReport.alphaTabVerifiedCount ?? catalogReport.totalPublicScores} scores verified playable by alphaTab`
                    : 'Run `npm run catalog:import && npm run catalog:verify` to refresh datasets.'}
                </p>
              </div>
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  void refreshCatalog();
                  pushToast({ title: 'Reloaded catalog index & report', variant: 'info' });
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" /> Reload Catalog
              </Button>
            </div>

            {/* Dataset Status Table */}
            {catalogReport && (
              <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {catalogReport.datasets.map((ds) => (
                  <div
                    key={ds.dataset}
                    className="flex flex-wrap items-start justify-between gap-4 py-3.5 text-xs"
                  >
                    <div className="max-w-xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {ds.dataset}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] uppercase',
                            ds.visibility === 'public'
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'bg-[var(--warning-soft)] text-[var(--warning)]',
                          )}
                        >
                          {ds.visibility === 'public' ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : (
                            <ShieldAlert className="h-3 w-3" />
                          )}
                          {(ds.visibility ?? 'private').replace('_', ' ')}
                        </span>
                        {ds.sourceUrl?.startsWith('http') && (
                          <a
                            href={ds.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-[11px] text-[var(--accent)] hover:underline"
                          >
                            Source <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                        License Policy: {ds.licensePolicy}
                      </p>
                      {ds.notes && (
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                          {ds.notes}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-4 gap-4 font-mono text-[11px] tabular-nums">
                      <div>
                        <span className="block text-[10px] text-[var(--text-muted)]">Imported</span>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {ds.imported}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[var(--text-muted)]">Dups</span>
                        <span className="text-[var(--text-secondary)]">{ds.duplicates}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[var(--text-muted)]">
                          Conflicts
                        </span>
                        <span
                          className={
                            ds.licenseConflicts > 0
                              ? 'font-semibold text-[var(--warning)]'
                              : 'text-[var(--text-secondary)]'
                          }
                        >
                          {ds.licenseConflicts}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[var(--text-muted)]">Failed</span>
                        <span className="text-[var(--text-secondary)]">{ds.failed}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reusable Incremental CLI Commands */}
            <div className="space-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
              <h3 className="font-semibold text-[var(--text-primary)]">
                Incremental Import CLI Commands
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                Run locally in the repository to expand or resume dataset ingestion without blocking
                app startup:
              </p>
              <pre className="overflow-x-auto rounded bg-[var(--bg-app)] p-3 font-mono text-[11px] text-[var(--text-secondary)]">
                {`# Incremental import of Mutopia + GuitarSet + chords-db (resumable)
python3 -m pipeline.cli import --dataset mutopia,guitarset,chords-db --limit 150 --resume

# Dry-run PDMX no_license_conflict subset from local Zenodo download
python3 -m pipeline.cli import --dataset pdmx --pdmx-dir /path/to/pdmx --limit 200 --dry-run

# Local research-only DadaGP compatibility audit (never published publicly)
python3 -m pipeline.cli import --dataset dadagp --dadagp-dir /path/to/DadaGP --limit 50

# Re-verify every catalog score through alphaTab ScoreLoader
npm run catalog:verify`}
              </pre>
            </div>

            {/* Quarantined / Review Queue & Pipeline Errors */}
            {catalogReport && catalogReport.recentErrors.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Quarantined Items &amp; Import Diagnostics ({catalogReport.errorCount})
                </h3>
                <div className="max-h-56 divide-y divide-[var(--border-subtle)] overflow-y-auto rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px]">
                  {catalogReport.recentErrors.map((err, i) => (
                    <div key={i} className="flex items-center justify-between gap-4 px-3 py-2">
                      <span className="font-mono text-[var(--text-primary)]">
                        [{err.dataset ?? 'Pipeline'}] {err.item ?? err.title ?? err.id}
                      </span>
                      <span className="truncate text-[var(--text-muted)]">{err.error}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
