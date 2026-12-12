/**
 * Lazy loader & query helpers for the MIT-licensed Guitar Chord Database
 * (tombatossals/chords-db: 828 chords, 3,283 real guitar voicings).
 */
export interface ChordsDbPosition {
  frets: number[];
  fingers: number[];
  baseFret: number;
  barres: number[];
  capo: boolean;
  midi: number[];
}

export interface ChordsDbEntry {
  key: string;
  suffix: string;
  positions: ChordsDbPosition[];
}

export interface ChordsDbPayload {
  source: string;
  license: string;
  attribution: string;
  keys: string[];
  suffixes: string[];
  totalChords: number;
  totalVoicings: number;
  chords: Record<string, ChordsDbEntry[]>;
}

const BASE = import.meta.env.BASE_URL ?? '/';
let cachedPromise: Promise<ChordsDbPayload | null> | null = null;

export function formatChordSymbol(key: string, suffix: string): string {
  const cleanKey = key.replace('sharp', '#');
  if (suffix === 'major') return cleanKey;
  if (suffix === 'minor') return `${cleanKey}m`;
  return `${cleanKey}${suffix}`;
}

export function loadChordsDb(): Promise<ChordsDbPayload | null> {
  if (!cachedPromise) {
    cachedPromise = fetch(`${BASE}data/chords-db.json`)
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as ChordsDbPayload;
      })
      .catch(() => null);
  }
  return cachedPromise;
}

/**
 * Converts a chords-db position (frets relative to baseFret) into absolute
 * 0-based fret numbers per string from low E (index 0) to high E (index 5).
 */
export function positionToAbsoluteFrets(pos: ChordsDbPosition): number[] {
  const base = pos.baseFret > 1 ? pos.baseFret : 1;
  return pos.frets.map((f) => {
    if (f <= 0) return f; // -1 muted, 0 open
    return base > 1 ? f + base - 1 : f;
  });
}

/**
 * Finds the best matching chord entry in chords-db for a musical chord symbol
 * such as "C", "Am", "G7", "F#m", "Bb", "Bdim", etc.
 */
export function lookupChordBySymbol(
  db: ChordsDbPayload | null,
  symbol: string,
): ChordsDbEntry | null {
  if (!db) return null;
  const trimmed = symbol.trim();
  const match = /^([A-G][#b]?)(.*)$/.exec(trimmed);
  if (!match) return null;

  const rawRoot = match[1] ?? 'C';
  const rawSuffix = match[2] ?? '';

  const keyAliases: Record<string, string[]> = {
    C: ['C'],
    'C#': ['Csharp', 'Db'],
    Db: ['Csharp', 'Db'],
    D: ['D'],
    'D#': ['Eb', 'Dsharp'],
    Eb: ['Eb'],
    E: ['E'],
    F: ['F'],
    'F#': ['Fsharp', 'Gb'],
    Gb: ['Fsharp', 'Gb'],
    G: ['G'],
    'G#': ['Ab', 'Gsharp'],
    Ab: ['Ab'],
    A: ['A'],
    'A#': ['Bb', 'Asharp'],
    Bb: ['Bb'],
    B: ['B'],
  };

  const targetSuffix =
    rawSuffix === '' ? 'major' : rawSuffix === 'm' ? 'minor' : rawSuffix;

  for (const candidateKey of keyAliases[rawRoot] ?? [rawRoot]) {
    const list = db.chords[candidateKey];
    if (!list) continue;
    const exact = list.find((e) => e.suffix === targetSuffix);
    if (exact) return exact;
  }
  return null;
}
