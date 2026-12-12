import { describe, expect, it } from 'vitest';
import {
  formatChordSymbol,
  lookupChordBySymbol,
  positionToAbsoluteFrets,
  type ChordsDbPayload,
} from './chordsDbService';

const MOCK_DB: ChordsDbPayload = {
  source: 'https://github.com/tombatossals/chords-db',
  license: 'MIT',
  attribution: 'tombatossals/chords-db (MIT License)',
  keys: ['C', 'C#', 'A', 'Bb'],
  suffixes: ['major', 'minor', '7'],
  totalChords: 4,
  totalVoicings: 5,
  chords: {
    C: [
      {
        key: 'C',
        suffix: 'major',
        positions: [
          {
            frets: [-1, 3, 2, 0, 1, 0],
            fingers: [0, 3, 2, 0, 1, 0],
            baseFret: 1,
            barres: [],
            capo: false,
            midi: [48, 52, 55, 60, 64],
          },
          {
            frets: [-1, 1, 3, 3, 3, 1],
            fingers: [0, 1, 2, 3, 4, 1],
            baseFret: 3,
            barres: [1],
            capo: true,
            midi: [48, 55, 60, 64, 67],
          },
        ],
      },
    ],
    Csharp: [
      {
        key: 'C#',
        suffix: 'minor',
        positions: [
          {
            frets: [1, 1, 3, 3, 2, 1],
            fingers: [1, 1, 3, 4, 2, 1],
            baseFret: 4,
            barres: [1],
            capo: true,
            midi: [44, 49, 56, 61, 64, 68],
          },
        ],
      },
    ],
    A: [
      {
        key: 'A',
        suffix: 'minor',
        positions: [
          {
            frets: [-1, 0, 2, 2, 1, 0],
            fingers: [0, 0, 2, 3, 1, 0],
            baseFret: 1,
            barres: [],
            capo: false,
            midi: [45, 52, 57, 60, 64],
          },
        ],
      },
    ],
    Bb: [
      {
        key: 'Bb',
        suffix: '7',
        positions: [
          {
            frets: [-1, 1, 3, 1, 3, 1],
            fingers: [0, 1, 3, 1, 4, 1],
            baseFret: 1,
            barres: [1],
            capo: true,
            midi: [46, 53, 56, 62, 65],
          },
        ],
      },
    ],
  },
};

describe('chordsDbService', () => {
  it('formats standard guitar chord symbols cleanly', () => {
    expect(formatChordSymbol('C', 'major')).toBe('C');
    expect(formatChordSymbol('A', 'minor')).toBe('Am');
    expect(formatChordSymbol('Csharp', 'm7')).toBe('C#m7');
    expect(formatChordSymbol('Fsharp', 'major')).toBe('F#');
  });

  it('converts relative chords-db positions into absolute fret numbers', () => {
    const openC = MOCK_DB.chords.C![0]!.positions[0]!;
    expect(positionToAbsoluteFrets(openC)).toEqual([-1, 3, 2, 0, 1, 0]);

    const barreC = MOCK_DB.chords.C![0]!.positions[1]!;
    expect(positionToAbsoluteFrets(barreC)).toEqual([-1, 3, 5, 5, 5, 3]);

    const cSharpMinor = MOCK_DB.chords.Csharp![0]!.positions[0]!;
    expect(positionToAbsoluteFrets(cSharpMinor)).toEqual([4, 4, 6, 6, 5, 4]);
  });

  it('looks up chords by musical symbol including enharmonic sharp/flat aliases', () => {
    expect(lookupChordBySymbol(MOCK_DB, 'C')?.suffix).toBe('major');
    expect(lookupChordBySymbol(MOCK_DB, 'Am')?.key).toBe('A');
    expect(lookupChordBySymbol(MOCK_DB, 'C#m')?.key).toBe('C#');
    expect(lookupChordBySymbol(MOCK_DB, 'Dbm')?.key).toBe('C#');
    expect(lookupChordBySymbol(MOCK_DB, 'A#7')?.key).toBe('Bb');
    expect(lookupChordBySymbol(MOCK_DB, 'Z99')).toBeNull();
    expect(lookupChordBySymbol(null, 'C')).toBeNull();
  });
});
