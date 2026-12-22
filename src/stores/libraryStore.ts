import { create } from 'zustand';
import { parseTabBytes } from '@/engines/scoreParser';
import {
  fetchScoreBuffer,
  loadCatalogReport,
  loadPublicCatalogIndex,
} from '@/services/catalogService';
import { localLibraryDb } from '@/services/localLibraryDb';
import { BUNDLED_SAMPLES } from '@/services/sampleCatalog';
import type {
  CatalogImportReport,
  LibraryFilterView,
  LibraryTabRecord,
  LibraryTabSummary,
  PracticeStatus,
  TabCollection,
} from '@/types/library';
import { parseDeepLink } from '@/utils/deepLink';
import { validateTabFile } from '@/utils/fileValidation';

const COLLECTIONS_KEY = 'opentab.collections.v1';
const SEARCH_HISTORY_KEY = 'opentab.searchHistory.v1';

interface ActiveTabPayload {
  tabId: string;
  fileName: string;
  bytes: Uint8Array;
  loadNonce: number;
}

export interface ImportSummary {
  importedCount: number;
  duplicateCount: number;
  errors: string[];
}

interface LibraryState {
  tabs: LibraryTabSummary[];
  collections: TabCollection[];
  recentSearches: string[];
  catalogReport: CatalogImportReport | null;
  activeTabId: string | null;
  detailTabId: string | null;
  activePayload: ActiveTabPayload | null;
  filterView: LibraryFilterView;
  searchQuery: string;
  isInitialized: boolean;
  isLoadingTab: boolean;
  isImporting: boolean;
  importError: string | null;
  loadError: string | null;

  initLibrary: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
  selectTab: (tabId: string) => Promise<void>;
  openExternalScoreBuffer: (tabId: string, fileName: string, bytes: Uint8Array) => void;
  setDetailTabId: (tabId: string | null) => void;
  cacheTabOffline: (tabId: string) => Promise<boolean>;
  downloadTabFile: (tabId: string) => Promise<boolean>;
  importFiles: (files: FileList | File[]) => Promise<ImportSummary>;
  saveGeneratedTab: (fileName: string, bytes: Uint8Array) => Promise<string | null>;
  toggleFavorite: (tabId: string) => Promise<void>;
  updateTabMetadata: (
    tabId: string,
    patch: Partial<
      Pick<LibraryTabSummary, 'tags' | 'practiceStatus' | 'notes' | 'genre' | 'difficulty'>
    >,
  ) => Promise<void>;
  deleteLocalTab: (tabId: string) => Promise<void>;
  bulkDeleteLocalTabs: (tabIds: string[]) => Promise<void>;

  createCollection: (name: string, description?: string) => string;
  deleteCollection: (collectionId: string) => void;
  toggleTabInCollection: (collectionId: string, tabId: string) => void;

  setFilterView: (view: LibraryFilterView) => void;
  setSearchQuery: (query: string) => void;
  recordSearch: (query: string) => void;
  clearRecentSearches: () => void;
  clearImportError: () => void;
  clearLoadError: () => void;
}

let loadCounter = 0;

function computeFastHash(bytes: Uint8Array): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i] ?? 0;
    h1 = Math.imul(h1 ^ b, 0x01000193);
    h2 = Math.imul(h2 ^ (b + i), 0x85ebca6b);
  }
  return `${bytes.length}-${(h1 >>> 0).toString(16)}-${(h2 >>> 0).toString(16)}`;
}

function loadCollections(): TabCollection[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COLLECTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TabCollection[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCollections(collections: TabCollection[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections));
  } catch {
    // Ignore storage errors
  }
}

function loadSearchHistory(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

function saveSearchHistory(history: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage errors
  }
}

function normalizeTab(tab: LibraryTabSummary): LibraryTabSummary {
  return {
    ...tab,
    tags: Array.isArray(tab.tags) ? tab.tags : [],
    practiceStatus: (tab.practiceStatus ?? 'not_started') as PracticeStatus,
    notes: typeof tab.notes === 'string' ? tab.notes : '',
    redistributable: tab.redistributable ?? tab.source !== 'local',
    verificationStatus: tab.verificationStatus ?? 'verified',
    visibility: tab.visibility ?? (tab.source === 'local' ? 'private' : 'public'),
  };
}

function mergeCatalogWithPersisted(
  publicCatalog: readonly LibraryTabSummary[],
  persisted: LibraryTabSummary[],
): LibraryTabSummary[] {
  const byId = new Map<string, LibraryTabSummary>();

  for (const item of publicCatalog) {
    byId.set(item.id, normalizeTab({ ...item }));
  }

  for (const record of persisted) {
    const norm = normalizeTab(record);
    const existingPublic = byId.get(norm.id);
    if (existingPublic) {
      byId.set(norm.id, {
        ...existingPublic,
        isFavorite: norm.isFavorite,
        lastPlayedAt: norm.lastPlayedAt,
        offlineCached: Boolean(norm.offlineCached),
        tags: norm.tags.length > 0 ? norm.tags : existingPublic.tags,
        practiceStatus: norm.practiceStatus,
        notes: norm.notes,
      });
    } else if (norm.source === 'local') {
      byId.set(norm.id, norm);
    }
  }

  // Keep user local imports & bundled originals easy to reach at top, followed by open catalog
  const all = [...byId.values()];
  return all.sort((a, b) => {
    const rank = (t: LibraryTabSummary) =>
      t.source === 'local' ? 0 : t.source === 'bundled' ? 1 : 2;
    const diff = rank(a) - rank(b);
    if (diff !== 0) return diff;
    return b.addedAt - a.addedAt;
  });
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  tabs: [...BUNDLED_SAMPLES],
  collections: loadCollections(),
  recentSearches: loadSearchHistory(),
  catalogReport: null,
  activeTabId: null,
  detailTabId: null,
  activePayload: null,
  filterView: 'all',
  searchQuery: '',
  isInitialized: false,
  isLoadingTab: false,
  isImporting: false,
  importError: null,
  loadError: null,

  initLibrary: async () => {
    if (get().isInitialized) return;
    const [persisted, publicIndex, report] = await Promise.all([
      localLibraryDb.listAllRecords(),
      loadPublicCatalogIndex(),
      loadCatalogReport(),
    ]);

    const catalogSource = publicIndex && publicIndex.length > 0 ? publicIndex : BUNDLED_SAMPLES;
    const validCatalogIds = new Set(catalogSource.map((item) => item.id));

    // Prune stale cached/bundled entries from IndexedDB that are no longer in the catalog
    const stalePersisted = persisted.filter(
      (rec) => rec.source !== 'local' && !validCatalogIds.has(rec.id),
    );
    if (stalePersisted.length > 0) {
      await Promise.all(stalePersisted.map((rec) => localLibraryDb.deleteRecord(rec.id)));
    }

    const activePersisted = persisted.filter(
      (rec) => rec.source === 'local' || validCatalogIds.has(rec.id),
    );
    const merged = mergeCatalogWithPersisted(catalogSource, activePersisted);
    set({ tabs: merged, catalogReport: report, isInitialized: true });

    const deepLink =
      typeof window !== 'undefined' ? parseDeepLink(window.location.search) : { songId: null, bookId: null, exerciseId: null };
    if (deepLink.bookId && deepLink.exerciseId) {
      // Book deep-link hydration is handled in App.tsx so we don't race a default song load
      return;
    }

    const deepLinkedTab = deepLink.songId
      ? merged.find((t) => t.id === deepLink.songId && t.source !== 'local')
      : undefined;
    const recent = [...merged]
      .filter((t) => t.lastPlayedAt !== null)
      .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))[0];
    // New catalog batches change import timestamps, but the opening score follows the curated order.
    const initialTab = deepLinkedTab ?? recent ?? catalogSource[0] ?? merged[0];
    if (initialTab) {
      await get().selectTab(initialTab.id);
    }
  },

  refreshCatalog: async () => {
    const [persisted, publicIndex, report] = await Promise.all([
      localLibraryDb.listAllRecords(),
      loadPublicCatalogIndex(),
      loadCatalogReport(),
    ]);
    const catalogSource = publicIndex && publicIndex.length > 0 ? publicIndex : BUNDLED_SAMPLES;
    const merged = mergeCatalogWithPersisted(catalogSource, persisted);
    set({ tabs: merged, catalogReport: report });
  },

  selectTab: async (tabId: string) => {
    const tab = get().tabs.find((t) => t.id === tabId);
    if (!tab) return;

    set({ isLoadingTab: true, loadError: null, activeTabId: tabId });

    try {
      let buffer: ArrayBuffer;
      // Check IndexedDB first (covers local imports AND offline-cached public scores)
      const stored = await localLibraryDb.getRecord(tabId);
      if (stored?.data) {
        buffer = stored.data;
      } else if (tab.sampleUrl) {
        buffer = await fetchScoreBuffer(tabId, tab.sampleUrl);
      } else {
        throw new Error(`Score file data for "${tab.title}" is unavailable.`);
      }

      const now = Date.now();
      const updatedTabs = get().tabs.map((item) =>
        item.id === tabId ? { ...item, lastPlayedAt: now } : item,
      );
      const updatedTab = updatedTabs.find((t) => t.id === tabId);

      if (updatedTab) {
        await localLibraryDb.upsertSummary(updatedTab);
      }

      loadCounter += 1;
      set({
        tabs: updatedTabs,
        activeTabId: tabId,
        activePayload: {
          tabId,
          fileName: tab.fileName,
          bytes: new Uint8Array(buffer),
          loadNonce: loadCounter,
        },
        isLoadingTab: false,
        loadError: null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load tablature file.';
      set({ isLoadingTab: false, loadError: message });
    }
  },

  openExternalScoreBuffer: (tabId, fileName, bytes) => {
    loadCounter += 1;
    set({
      activeTabId: tabId,
      activePayload: {
        tabId,
        fileName,
        bytes,
        loadNonce: loadCounter,
      },
      isLoadingTab: false,
      loadError: null,
    });
  },

  setDetailTabId: (detailTabId) => set({ detailTabId }),

  cacheTabOffline: async (tabId) => {
    const tab = get().tabs.find((t) => t.id === tabId);
    if (!tab || !tab.sampleUrl) return false;
    try {
      const buffer = await fetchScoreBuffer(tabId, tab.sampleUrl);
      const updated: LibraryTabSummary = { ...tab, offlineCached: true };
      await localLibraryDb.putRecord({ ...updated, data: buffer });
      set((state) => ({
        tabs: state.tabs.map((item) => (item.id === tabId ? updated : item)),
      }));
      return true;
    } catch {
      return false;
    }
  },

  downloadTabFile: async (tabId) => {
    const tab = get().tabs.find((t) => t.id === tabId);
    if (!tab || (!tab.redistributable && tab.source !== 'local')) return false;
    try {
      const stored = await localLibraryDb.getRecord(tabId);
      const buffer =
        stored?.data ?? (tab.sampleUrl ? await fetchScoreBuffer(tabId, tab.sampleUrl) : null);
      if (!buffer) return false;
      const blob = new Blob([buffer], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = tab.fileName;
      a.click();
      URL.revokeObjectURL(url);
      return true;
    } catch {
      return false;
    }
  },

  importFiles: async (fileList) => {
    const files = Array.from(fileList);
    if (files.length === 0) return { importedCount: 0, duplicateCount: 0, errors: [] };

    set({ isImporting: true, importError: null });
    const errors: string[] = [];
    let importedCount = 0;
    let duplicateCount = 0;
    let lastImportedId: string | null = null;

    for (const file of files) {
      try {
        const buffer = await file.arrayBuffer();
        const validation = validateTabFile(file.name, buffer);
        if (!validation.ok) {
          errors.push(validation.error);
          continue;
        }

        const bytes = new Uint8Array(buffer);
        const contentHash = computeFastHash(bytes);

        const existingDup = get().tabs.find(
          (t) => t.source === 'local' && t.contentHash === contentHash,
        );
        if (existingDup) {
          duplicateCount += 1;
          lastImportedId = existingDup.id;
          continue;
        }

        let parsed;
        try {
          parsed = parseTabBytes(bytes, file.name);
        } catch (parseErr) {
          const detail =
            parseErr instanceof Error && parseErr.message
              ? parseErr.message
              : 'The file appears corrupted or uses an unsupported variant.';
          errors.push(`Could not parse "${file.name}": ${detail}`);
          continue;
        }

        const id =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? `local-${crypto.randomUUID()}`
            : `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        const now = Date.now();
        const record: LibraryTabRecord = {
          id,
          source: 'local',
          dataset: 'User Upload',
          fileName: file.name,
          format: validation.format,
          fileSize: buffer.byteLength,
          contentHash,
          title: parsed.title,
          artist: parsed.artist,
          composer: parsed.artist,
          album: parsed.album,
          tempo: parsed.tempo,
          trackCount: parsed.trackCount,
          tracksSummary: parsed.tracksSummary,
          instruments: parsed.tracksSummary,
          tuningLabel: parsed.tuningLabel,
          license: parsed.copyright || 'Local File (Private — Not Redistributed)',
          licenseSpdx: 'PRIVATE',
          redistributable: false,
          verificationStatus: 'verified',
          visibility: 'private',
          fingeringStatus: 'verified',
          offlineCached: true,
          isFavorite: false,
          tags: ['local', 'user-upload'],
          practiceStatus: 'not_started',
          notes: '',
          addedAt: now,
          lastPlayedAt: now,
          data: buffer,
        };

        await localLibraryDb.putRecord(record);
        const { data: _data, ...summary } = record;
        void _data;

        set((state) => ({
          tabs: [summary, ...state.tabs],
        }));
        importedCount += 1;
        lastImportedId = id;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unexpected import error.';
        errors.push(`Failed to import "${file.name}": ${msg}`);
      }
    }

    set({
      isImporting: false,
      importError: errors.length > 0 ? errors.join(' ') : null,
    });

    if (lastImportedId) {
      await get().selectTab(lastImportedId);
    }

    return { importedCount, duplicateCount, errors };
  },

  saveGeneratedTab: async (fileName, bytes) => {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const buffer = copy.buffer;
    const parsed = parseTabBytes(copy, fileName);
    const id = `local-editor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = Date.now();
    const record: LibraryTabRecord = {
      id,
      source: 'local',
      dataset: 'Tab Editor',
      fileName,
      format: 'gp',
      fileSize: buffer.byteLength,
      contentHash: computeFastHash(copy),
      title: parsed.title,
      artist: parsed.artist || 'OpenTab Studio',
      composer: parsed.artist || 'OpenTab Studio',
      album: parsed.album,
      tempo: parsed.tempo,
      trackCount: parsed.trackCount,
      tracksSummary: parsed.tracksSummary,
      instruments: parsed.tracksSummary,
      tuningLabel: parsed.tuningLabel,
      license: 'User Original Composition (Local)',
      licenseSpdx: 'PRIVATE',
      redistributable: true,
      verificationStatus: 'verified',
      visibility: 'private',
      fingeringStatus: 'verified',
      offlineCached: true,
      isFavorite: false,
      tags: ['editor', 'original'],
      practiceStatus: 'learning',
      notes: '',
      addedAt: now,
      lastPlayedAt: now,
      data: buffer,
    };

    await localLibraryDb.putRecord(record);
    const { data: _data, ...summary } = record;
    void _data;

    set((state) => ({ tabs: [summary, ...state.tabs] }));
    await get().selectTab(id);
    return id;
  },

  toggleFavorite: async (tabId: string) => {
    const target = get().tabs.find((t) => t.id === tabId);
    if (!target) return;

    const updatedTab: LibraryTabSummary = { ...target, isFavorite: !target.isFavorite };
    set((state) => ({
      tabs: state.tabs.map((item) => (item.id === tabId ? updatedTab : item)),
    }));
    await localLibraryDb.upsertSummary(updatedTab);
  },

  updateTabMetadata: async (tabId, patch) => {
    const target = get().tabs.find((t) => t.id === tabId);
    if (!target) return;
    const updatedTab: LibraryTabSummary = { ...target, ...patch };
    set((state) => ({
      tabs: state.tabs.map((item) => (item.id === tabId ? updatedTab : item)),
    }));
    await localLibraryDb.upsertSummary(updatedTab);
  },

  deleteLocalTab: async (tabId: string) => {
    const target = get().tabs.find((t) => t.id === tabId);
    if (!target || target.source !== 'local') return;

    await localLibraryDb.deleteRecord(tabId);
    const remaining = get().tabs.filter((item) => item.id !== tabId);
    const wasActive = get().activeTabId === tabId;

    const updatedCollections = get().collections.map((c) => ({
      ...c,
      tabIds: c.tabIds.filter((id) => id !== tabId),
    }));
    saveCollections(updatedCollections);

    set({ tabs: remaining, collections: updatedCollections });

    if (wasActive && remaining[0]) {
      await get().selectTab(remaining[0].id);
    }
  },

  bulkDeleteLocalTabs: async (tabIds) => {
    for (const id of tabIds) {
      await get().deleteLocalTab(id);
    }
  },

  createCollection: (name, description = '') => {
    const id = `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const next: TabCollection = {
      id,
      name: name.trim() || 'Untitled Collection',
      description: description.trim(),
      tabIds: [],
      createdAt: Date.now(),
    };
    const updated = [next, ...get().collections];
    saveCollections(updated);
    set({ collections: updated });
    return id;
  },

  deleteCollection: (collectionId) => {
    const updated = get().collections.filter((c) => c.id !== collectionId);
    saveCollections(updated);
    set({ collections: updated });
  },

  toggleTabInCollection: (collectionId, tabId) => {
    const updated = get().collections.map((c) => {
      if (c.id !== collectionId) return c;
      const exists = c.tabIds.includes(tabId);
      return {
        ...c,
        tabIds: exists ? c.tabIds.filter((id) => id !== tabId) : [...c.tabIds, tabId],
      };
    });
    saveCollections(updated);
    set({ collections: updated });
  },

  setFilterView: (view) => set({ filterView: view }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  recordSearch: (query) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const next = [
      trimmed,
      ...get().recentSearches.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
    ].slice(0, 8);
    saveSearchHistory(next);
    set({ recentSearches: next });
  },

  clearRecentSearches: () => {
    saveSearchHistory([]);
    set({ recentSearches: [] });
  },

  clearImportError: () => set({ importError: null }),
  clearLoadError: () => set({ loadError: null }),
}));
