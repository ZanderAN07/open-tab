import type {
  CatalogImportReport,
  LibraryTabSummary,
  TabDifficulty,
  TabFormat,
} from '@/types/library';

const BASE = import.meta.env.BASE_URL ?? '/';

interface RawCatalogScore {
  id: string;
  dataset?: string;
  title: string;
  artist: string;
  composer?: string;
  genre: string;
  musicalKey: string;
  tempo: number;
  durationSeconds: number;
  timeSignature: string;
  difficulty: TabDifficulty;
  instruments: string[];
  tuningLabel: string;
  trackCount: number;
  measureCount: number;
  fileFormat: string;
  fileSize: number;
  fileHash: string;
  scoreUrl: string;
  sourceUrl?: string;
  license?: string;
  licenseSpdx?: string;
  redistributable?: boolean;
  attribution?: string;
  importedAt?: string;
  verificationStatus?: 'verified' | 'pending_review' | 'rejected' | 'research_only';
  visibility?: 'public' | 'private' | 'research_only' | 'unverified';
  fingeringStatus?: 'verified' | 'estimated' | 'none';
  tracksSummary?: string[];
  techniques?: string[];
  tags?: string[];
  estimatedFields?: string[];
}

interface RawCatalogIndex {
  version: number;
  generatedAt: string;
  totalScores: number;
  defaults?: Partial<RawCatalogScore>;
  scores: RawCatalogScore[];
}

// Small bounded in-memory LRU cache so score binaries aren't refetched repeatedly
const MAX_MEM_CACHE = 24;
const scoreMemoryCache = new Map<string, ArrayBuffer>();

function toTabFormat(fmt: string): TabFormat {
  const lower = fmt.toLowerCase();
  if (lower === 'gp3' || lower === 'gp4' || lower === 'gp5' || lower === 'gpx' || lower === 'gp') {
    return lower;
  }
  return 'musicxml';
}

function mapRawScore(
  entry: RawCatalogScore,
  idx: number,
  defaults?: Partial<RawCatalogScore>,
): LibraryTabSummary {
  const raw = defaults ? { ...defaults, ...entry } : entry;
  const fileName = raw.scoreUrl.split('/').pop() || `${raw.id}.${raw.fileFormat}`;
  const parsedTs = Date.parse(raw.importedAt ?? '');
  const addedAt = Number.isFinite(parsedTs) ? parsedTs - idx : 1700000000000 - idx;

  return {
    id: raw.id,
    source: raw.id.startsWith('bundled-') ? 'bundled' : 'catalog',
    dataset: raw.dataset ?? 'OpenTab Catalog',
    fileName,
    format: toTabFormat(raw.fileFormat),
    fileSize: raw.fileSize,
    contentHash: raw.fileHash,
    title: raw.title,
    artist: raw.artist,
    composer: raw.composer ?? raw.artist,
    genre: raw.genre,
    musicalKey: raw.musicalKey,
    durationSeconds: raw.durationSeconds,
    timeSignature: raw.timeSignature,
    difficulty: raw.difficulty,
    instruments: raw.instruments,
    techniques: raw.techniques ?? [],
    tempo: raw.tempo,
    trackCount: raw.trackCount,
    measureCount: raw.measureCount,
    tracksSummary: raw.tracksSummary ?? raw.instruments,
    tuningLabel: raw.tuningLabel,
    license: raw.license ?? '',
    licenseSpdx: raw.licenseSpdx ?? '',
    redistributable: raw.redistributable ?? false,
    attribution: raw.attribution ?? '',
    sourceUrl: raw.sourceUrl ?? '',
    importedAt: raw.importedAt ?? '',
    verificationStatus: raw.verificationStatus ?? 'verified',
    visibility: raw.visibility ?? 'public',
    fingeringStatus: raw.fingeringStatus ?? 'verified',
    estimatedFields: raw.estimatedFields ?? [],
    sampleUrl: `${BASE}${raw.scoreUrl.replace(/^\/+/, '')}`,
    isFavorite: false,
    tags: raw.tags ?? [],
    practiceStatus: 'not_started',
    notes: '',
    addedAt,
    lastPlayedAt: null,
  };
}

export async function loadPublicCatalogIndex(): Promise<LibraryTabSummary[] | null> {
  try {
    const res = await fetch(`${BASE}catalog/index.json`);
    if (!res.ok) return null;
    const payload = (await res.json()) as RawCatalogIndex;
    if (!Array.isArray(payload.scores) || payload.scores.length === 0) return null;
    const defaults = payload.defaults;
    // Allow verified public and local-private collections; exclude research_only / unverified
    return payload.scores
      .filter((entry) => {
        const visibility = entry.visibility ?? defaults?.visibility;
        const verification = entry.verificationStatus ?? defaults?.verificationStatus;
        return (visibility === 'public' || visibility === 'private') && verification === 'verified';
      })
      .map((entry, idx) => mapRawScore(entry, idx, defaults));
  } catch {
    return null;
  }
}

export async function loadCatalogReport(): Promise<CatalogImportReport | null> {
  try {
    const res = await fetch(`${BASE}catalog/report.json`);
    if (!res.ok) return null;
    return (await res.json()) as CatalogImportReport;
  } catch {
    return null;
  }
}

export async function fetchScoreBuffer(tabId: string, url: string): Promise<ArrayBuffer> {
  const cached = scoreMemoryCache.get(tabId);
  if (cached) {
    // Refresh LRU order
    scoreMemoryCache.delete(tabId);
    scoreMemoryCache.set(tabId, cached);
    return cached;
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Could not load score file (HTTP ${res.status}).`);
  }
  const buffer = await res.arrayBuffer();

  if (scoreMemoryCache.size >= MAX_MEM_CACHE) {
    const oldestKey = scoreMemoryCache.keys().next().value;
    if (oldestKey) scoreMemoryCache.delete(oldestKey);
  }
  scoreMemoryCache.set(tabId, buffer);
  return buffer;
}
