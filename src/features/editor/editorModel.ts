export type BeatDuration = 1 | 2 | 4 | 8 | 16;

export interface EditorBeat {
  id: string;
  duration: BeatDuration;
  /** Map of 1-based guitar string number (1 = high E, 6 = low E) to fret number (0..24) */
  notes: Record<number, number>;
}

export interface EditorMeasure {
  id: string;
  beats: EditorBeat[];
}

export interface EditorTrack {
  id: string;
  name: string;
  instrumentProgram: number;
  tuningPresetId: 'e-standard' | 'drop-d' | 'd-standard' | 'bass-4';
  measures: EditorMeasure[];
}

export interface EditorScoreDocument {
  title: string;
  artist: string;
  tempo: number;
  timeSigNum: number;
  timeSigDen: number;
  tracks: EditorTrack[];
}

export const EDITOR_TUNINGS: Record<
  EditorTrack['tuningPresetId'],
  { label: string; alphaTex: string; stringLabelsHighToLow: string[] }
> = {
  'e-standard': {
    label: 'E Standard (6-String)',
    alphaTex: '(e4 b3 g3 d3 a2 e2)',
    stringLabelsHighToLow: ['e', 'B', 'G', 'D', 'A', 'E'],
  },
  'drop-d': {
    label: 'Drop D (6-String)',
    alphaTex: '(e4 b3 g3 d3 a2 d2)',
    stringLabelsHighToLow: ['e', 'B', 'G', 'D', 'A', 'D'],
  },
  'd-standard': {
    label: 'D Standard (6-String)',
    alphaTex: '(d4 a3 f3 c3 g2 d2)',
    stringLabelsHighToLow: ['d', 'A', 'F', 'C', 'G', 'D'],
  },
  'bass-4': {
    label: '4-String Bass (E Standard)',
    alphaTex: '(g2 d2 a1 e1)',
    stringLabelsHighToLow: ['G', 'D', 'A', 'E'],
  },
};

export function createEmptyMeasure(beatCount = 4, duration: BeatDuration = 4): EditorMeasure {
  const base = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: `m-${base}`,
    beats: Array.from({ length: beatCount }, (_, i) => ({
      id: `b-${base}-${i}`,
      duration,
      notes: {},
    })),
  };
}

export function createDefaultEditorScore(): EditorScoreDocument {
  return {
    title: 'Untitled Riff Idea',
    artist: 'OpenTab Studio',
    tempo: 112,
    timeSigNum: 4,
    timeSigDen: 4,
    tracks: [
      {
        id: 'tr-1',
        name: 'Electric Guitar',
        instrumentProgram: 27,
        tuningPresetId: 'e-standard',
        measures: [
          {
            id: 'm-init-1',
            beats: [
              { id: 'b1', duration: 8, notes: { 6: 0, 5: 2 } },
              { id: 'b2', duration: 8, notes: { 6: 0 } },
              { id: 'b3', duration: 8, notes: { 5: 3 } },
              { id: 'b4', duration: 8, notes: { 5: 5 } },
              { id: 'b5', duration: 8, notes: { 4: 2 } },
              { id: 'b6', duration: 8, notes: { 4: 5 } },
              { id: 'b7', duration: 4, notes: { 3: 4 } },
            ],
          },
          {
            id: 'm-init-2',
            beats: [
              { id: 'b8', duration: 8, notes: { 5: 3, 4: 5 } },
              { id: 'b9', duration: 8, notes: { 5: 3 } },
              { id: 'b10', duration: 8, notes: { 4: 5 } },
              { id: 'b11', duration: 8, notes: { 3: 4 } },
              { id: 'b12', duration: 2, notes: { 6: 0, 5: 2, 4: 2 } },
            ],
          },
        ],
      },
    ],
  };
}

function escapeAlphaTexString(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Serializes a structured EditorScoreDocument into valid alphaTex v1.9 notation
 * suitable for compilation to real Guitar Pro (.gp) binary files via Gp7Exporter.
 */
export function editorScoreToAlphaTex(doc: EditorScoreDocument): string {
  const lines: string[] = [
    `\\title "${escapeAlphaTexString(doc.title.trim() || 'Untitled Tab')}"`,
    `\\artist "${escapeAlphaTexString(doc.artist.trim() || 'OpenTab Studio')}"`,
    `\\copyright "Created in OpenTab Studio"`,
    `\\tempo ${Math.max(30, Math.min(300, Math.round(doc.tempo || 120)))}`,
  ];

  for (const track of doc.tracks) {
    const tuning = EDITOR_TUNINGS[track.tuningPresetId] ?? EDITOR_TUNINGS['e-standard'];
    const maxStrings = tuning.stringLabelsHighToLow.length;

    lines.push(`\\track "${escapeAlphaTexString(track.name.trim() || 'Track')}"`);
    lines.push(`  \\staff {score tabs}`);
    lines.push(`  \\instrument ${track.instrumentProgram}`);
    lines.push(`  \\tuning ${tuning.alphaTex}`);
    lines.push(`  \\ts (${doc.timeSigNum} ${doc.timeSigDen})`);

    const measureTokens: string[] = [];
    for (const measure of track.measures) {
      const beatTokens: string[] = [];
      let lastDur: BeatDuration | null = null;

      for (const beat of measure.beats) {
        const durPrefix = beat.duration !== lastDur ? `:${beat.duration} ` : '';
        lastDur = beat.duration;

        const validEntries = Object.entries(beat.notes)
          .map(([strKey, fret]) => [Number(strKey), fret] as const)
          .filter(([strNum, fret]) => strNum >= 1 && strNum <= maxStrings && fret >= 0 && fret <= 24)
          .sort((a, b) => b[0] - a[0]);

        if (validEntries.length === 0) {
          beatTokens.push(`${durPrefix}r`);
        } else if (validEntries.length === 1) {
          const entry = validEntries[0]!;
          beatTokens.push(`${durPrefix}${entry[1]}.${entry[0]}`);
        } else {
          const chord = validEntries.map(([s, f]) => `${f}.${s}`).join(' ');
          beatTokens.push(`${durPrefix}(${chord})`);
        }
      }

      measureTokens.push(`  ${beatTokens.join(' ')} |`);
    }

    lines.push(...measureTokens);
  }

  return lines.join('\n');
}
