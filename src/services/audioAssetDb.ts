import { orderedPoints } from '@/utils/syncMap';
import type { SyncPoint } from '@/types/music';
import type { BoundBackingTrackMeta, SoundFontProfile } from '@/types/music';
import { clampSyncOffsetMs } from '@/utils/audioValidation';

const BASE = import.meta.env.BASE_URL ?? '/';

export const BUILTIN_SOUNDFONT_PRESETS: readonly SoundFontProfile[] = [
  {
    id: 'practice',
    name: 'OpenTab Practice',
    shortName: 'Practice',
    description: 'Velocity-layered electric guitars with the lightweight GM ensemble',
    license: 'MIT + Apache-2.0',
    sizeBytes: 2_038_524,
    source: 'preset',
    url: `${BASE}audio/practice.sf3`,
  },
  {
    id: 'sonivox-lite',
    name: 'Sonivox General MIDI (Lite)',
    shortName: 'Sonivox Lite',
    description: 'Ultra-fast startup (1.3 MB) — lightweight fallback bank',
    license: 'Apache-2.0',
    sizeBytes: 1_344_882,
    source: 'preset',
    url: `${BASE}soundfont/sonivox.sf2`,
  },
  {
    id: 'musescore-hq',
    name: 'Studio HQ · MuseScore General (SF3)',
    shortName: 'Studio HQ (SF3)',
    description: 'Rich guitars, full bass & studio drums (edge-cached & stored locally)',
    license: 'MIT',
    sizeBytes: 39_900_972,
    source: 'preset',
    url: `${BASE}soundfont/MuseScore_General.sf3`,
  },
];

interface SoundFontManifestPayload {
  version: number;
  soundfonts: Array<{
    id: string;
    name: string;
    shortName: string;
    description: string;
    license: string;
    sizeBytes: number;
    storage?: 'static-assets' | 'edge-mirror' | 'r2';
    url: string;
  }>;
}

let manifestCache: SoundFontProfile[] | null = null;

export async function loadSoundFontManifest(): Promise<readonly SoundFontProfile[]> {
  if (manifestCache) return manifestCache;
  if (typeof fetch === 'undefined') return BUILTIN_SOUNDFONT_PRESETS;
  try {
    const res = await fetch(`${BASE}soundfont/manifest.json`);
    if (!res.ok) return BUILTIN_SOUNDFONT_PRESETS;
    const payload = (await res.json()) as SoundFontManifestPayload;
    if (!Array.isArray(payload.soundfonts) || payload.soundfonts.length === 0) {
      return BUILTIN_SOUNDFONT_PRESETS;
    }
    manifestCache = payload.soundfonts.map((entry) => ({
      id: entry.id,
      name: entry.name,
      shortName: entry.shortName,
      description: entry.description,
      license: entry.license,
      sizeBytes: entry.sizeBytes,
      source: 'preset',
      url: entry.url.startsWith('http') ? entry.url : `${BASE}${entry.url.replace(/^\/+/, '')}`,
    }));
    if (!manifestCache.some((p) => p.id === 'practice'))
      manifestCache.unshift(BUILTIN_SOUNDFONT_PRESETS[0]!);
    return manifestCache;
  } catch {
    return BUILTIN_SOUNDFONT_PRESETS;
  }
}

export interface StoredSoundFontRecord {
  id: string;
  name: string;
  fileName: string;
  sizeBytes: number;
  source: 'preset' | 'custom';
  addedAt: number;
  data: ArrayBuffer;
}

export interface StoredBackingTrackRecord extends BoundBackingTrackMeta {
  data: ArrayBuffer;
}

const DB_NAME = 'opentab_audio_assets_v1';
const DB_VERSION = 1;
const STORE_SOUNDFONTS = 'soundfonts';
const STORE_BACKING_TRACKS = 'backing_tracks';

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined';
}

export class AudioAssetDb {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private sfFallback = new Map<string, StoredSoundFontRecord>();
  private btFallback = new Map<string, StoredBackingTrackRecord>();

  private open(): Promise<IDBDatabase> {
    if (!hasIndexedDb()) {
      return Promise.reject(new Error('IndexedDB is unavailable.'));
    }
    if (!this.dbPromise) {
      this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_SOUNDFONTS)) {
            db.createObjectStore(STORE_SOUNDFONTS, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(STORE_BACKING_TRACKS)) {
            db.createObjectStore(STORE_BACKING_TRACKS, { keyPath: 'tabId' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          this.dbPromise = null;
          reject(req.error ?? new Error('Failed to open audio assets database.'));
        };
      });
    }
    return this.dbPromise;
  }

  private async runTx<T>(
    storeName: string,
    mode: IDBTransactionMode,
    executor: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    const db = await this.open();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const req = executor(store);
      let result: T;
      req.onsuccess = () => {
        result = req.result;
        if (mode === 'readonly') resolve(result);
      };
      req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed.'));
      if (mode === 'readwrite') {
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed.'));
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted.'));
      }
    });
  }

  // ==================== SOUNDFONTS ====================

  async listSoundFontMeta(): Promise<Array<Omit<StoredSoundFontRecord, 'data'>>> {
    if (!hasIndexedDb()) {
      return [...this.sfFallback.values()].map(({ data: _d, ...meta }) => {
        void _d;
        return meta;
      });
    }
    try {
      const all = await this.runTx<StoredSoundFontRecord[]>(STORE_SOUNDFONTS, 'readonly', (s) =>
        s.getAll(),
      );
      return all.map(({ data: _d, ...meta }) => {
        void _d;
        return meta;
      });
    } catch {
      return [...this.sfFallback.values()].map(({ data: _d, ...meta }) => {
        void _d;
        return meta;
      });
    }
  }

  async getSoundFont(id: string): Promise<StoredSoundFontRecord | null> {
    if (!hasIndexedDb()) {
      return this.sfFallback.get(id) ?? null;
    }
    try {
      const rec = await this.runTx<StoredSoundFontRecord | undefined>(
        STORE_SOUNDFONTS,
        'readonly',
        (s) => s.get(id),
      );
      return rec ?? this.sfFallback.get(id) ?? null;
    } catch {
      return this.sfFallback.get(id) ?? null;
    }
  }

  async putSoundFont(record: StoredSoundFontRecord): Promise<void> {
    this.sfFallback.set(record.id, record);
    if (!hasIndexedDb()) return;
    try {
      await this.runTx(STORE_SOUNDFONTS, 'readwrite', (s) => s.put(record));
    } catch {
      // Keep memory fallback if storage quota exceeded
    }
  }

  async deleteSoundFont(id: string): Promise<void> {
    this.sfFallback.delete(id);
    if (!hasIndexedDb()) return;
    try {
      await this.runTx(STORE_SOUNDFONTS, 'readwrite', (s) => s.delete(id));
    } catch {
      // Ignore
    }
  }

  // ==================== BACKING TRACKS ====================

  async getBackingTrack(tabId: string) {
    const record = await this.readBackingTrack(tabId);
    return record ? { ...record, syncPoints: orderedPoints(record.syncPoints) } : null;
  }
  private async readBackingTrack(tabId: string): Promise<StoredBackingTrackRecord | null> {
    if (!hasIndexedDb()) {
      return this.btFallback.get(tabId) ?? null;
    }
    try {
      const rec = await this.runTx<StoredBackingTrackRecord | undefined>(
        STORE_BACKING_TRACKS,
        'readonly',
        (s) => s.get(tabId),
      );
      return rec ?? this.btFallback.get(tabId) ?? null;
    } catch {
      return this.btFallback.get(tabId) ?? null;
    }
  }

  async listBackingTrackMeta(): Promise<BoundBackingTrackMeta[]> {
    if (!hasIndexedDb()) {
      return [...this.btFallback.values()].map(({ data: _d, ...meta }) => {
        void _d;
        return meta;
      });
    }
    try {
      const all = await this.runTx<StoredBackingTrackRecord[]>(
        STORE_BACKING_TRACKS,
        'readonly',
        (s) => s.getAll(),
      );
      return all.map(({ data: _d, ...meta }) => {
        void _d;
        return meta;
      });
    } catch {
      return [...this.btFallback.values()].map(({ data: _d, ...meta }) => {
        void _d;
        return meta;
      });
    }
  }

  async putBackingTrack(record: StoredBackingTrackRecord): Promise<void> {
    const clean: StoredBackingTrackRecord = {
      ...record,
      syncOffsetMs: clampSyncOffsetMs(record.syncOffsetMs),
    };
    this.btFallback.set(clean.tabId, clean);
    if (!hasIndexedDb()) return;
    try {
      await this.runTx(STORE_BACKING_TRACKS, 'readwrite', (s) => s.put(clean));
    } catch {
      // Keep memory fallback
    }
  }

  async updateSyncOffset(tabId: string, syncOffsetMs: number): Promise<void> {
    await this.patchSync(tabId, { syncOffsetMs: clampSyncOffsetMs(syncOffsetMs) });
  }
  async updateSyncPoints(tabId: string, points: SyncPoint[]) {
    return this.patchSync(tabId, { syncPoints: orderedPoints(points) });
  }
  private async patchSync(
    tabId: string,
    patch: Partial<Pick<BoundBackingTrackMeta, 'syncPoints' | 'syncOffsetMs'>>,
  ) {
    const existingMem = this.btFallback.get(tabId);
    if (existingMem) {
      this.btFallback.set(tabId, { ...existingMem, ...patch });
    }
    if (!hasIndexedDb()) return false;
    try {
      const db = await this.open();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_BACKING_TRACKS, 'readwrite');
        const store = tx.objectStore(STORE_BACKING_TRACKS);
        const getReq = store.get(tabId) as IDBRequest<StoredBackingTrackRecord | undefined>;
        getReq.onsuccess = () => {
          const existing = getReq.result;
          if (existing) {
            store.put({ ...existing, ...patch });
          } else tx.abort();
        };
        getReq.onerror = () => reject(getReq.error ?? new Error('Failed to read backing track.'));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('Failed to update sync offset.'));
        tx.onabort = () => reject(tx.error ?? new Error('Sync offset update aborted.'));
      });
      return true;
    } catch {
      return false;
    }
  }

  async deleteBackingTrack(tabId: string): Promise<void> {
    this.btFallback.delete(tabId);
    if (!hasIndexedDb()) return;
    try {
      await this.runTx(STORE_BACKING_TRACKS, 'readwrite', (s) => s.delete(tabId));
    } catch {
      // Ignore
    }
  }

  close(): void {
    if (this.dbPromise) {
      void this.dbPromise.then((db) => db.close()).catch(() => undefined);
      this.dbPromise = null;
    }
  }
}

export const audioAssetDb = new AudioAssetDb();

const SOUNDFONT_CACHE_NAME = 'opentab-soundfonts-v1';

/**
 * Fetches a preset SoundFont with real streaming byte progress and caches it locally in both
 * the browser Cache API and IndexedDB so subsequent sessions never re-download large R2 soundbanks.
 */
export async function fetchAndCacheSoundFontPreset(
  preset: SoundFontProfile,
  onProgress?: (loaded: number, total: number) => void,
): Promise<Uint8Array> {
  const cached = await audioAssetDb.getSoundFont(preset.id);
  if (cached && cached.data.byteLength > 1024) {
    onProgress?.(cached.data.byteLength, cached.data.byteLength);
    return new Uint8Array(cached.data);
  }

  if (!preset.url) {
    throw new Error(`SoundFont "${preset.name}" is missing a valid source URL.`);
  }

  // Check browser Cache API before hitting the network (ideal for immutable R2-hosted SF3 files)
  const canUseCacheApi = typeof caches !== 'undefined' && typeof caches.open === 'function';
  let res: Response | undefined;
  if (canUseCacheApi) {
    try {
      const cache = await caches.open(SOUNDFONT_CACHE_NAME);
      const hit = await cache.match(preset.url);
      if (hit && hit.ok) {
        res = hit;
      }
    } catch {
      // Ignore Cache API restriction (e.g. insecure/private contexts)
    }
  }

  let fetchedFromNetwork = false;
  if (!res) {
    res = await fetch(preset.url);
    if (!res.ok) {
      throw new Error(`Failed to fetch SoundFont "${preset.name}" (HTTP ${res.status}).`);
    }
    fetchedFromNetwork = true;
  }

  const contentLength = Number(res.headers.get('content-length') ?? '0') || preset.sizeBytes;
  let bytes: Uint8Array;

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        onProgress?.(received, Math.max(contentLength, received));
      }
    }

    bytes = new Uint8Array(received);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
  } else {
    const buf = await res.arrayBuffer();
    bytes = new Uint8Array(buf);
    onProgress?.(bytes.byteLength, bytes.byteLength);
  }

  const bufferCopy = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;

  // Store in Cache API for instant offline/refresh hits
  if (fetchedFromNetwork && canUseCacheApi) {
    try {
      const cache = await caches.open(SOUNDFONT_CACHE_NAME);
      await cache.put(
        preset.url,
        new Response(bufferCopy, {
          status: 200,
          headers: {
            'Content-Type': 'application/octet-stream',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        }),
      );
    } catch {
      // Ignore Cache API quota errors
    }
  }

  // Persist into IndexedDB cache as well
  await audioAssetDb.putSoundFont({
    id: preset.id,
    name: preset.name,
    fileName: preset.url.split('/').pop() || `${preset.id}.sf3`,
    sizeBytes: bytes.byteLength,
    source: 'preset',
    addedAt: Date.now(),
    data: bufferCopy as ArrayBuffer,
  });

  return bytes;
}
