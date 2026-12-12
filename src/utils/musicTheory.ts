import { midiToFrequencyHz } from '@/utils/pitchDetection';

export const CHROMATIC_NOTES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

export const STANDARD_GUITAR_MIDI_LOW_TO_HIGH = [40, 45, 50, 55, 59, 64] as const;

export interface ChordVoicing {
  id: string;
  name: string;
  root: string;
  quality: string;
  /** 6-element array from low E (index 0) to high E (index 5); -1 = muted, 0 = open */
  frets: readonly [number, number, number, number, number, number];
  fingers?: readonly (number | null)[];
  tones: readonly string[];
}

export interface ScaleDefinition {
  id: string;
  name: string;
  category: 'Major & Modes' | 'Minor' | 'Pentatonic & Blues';
  intervals: readonly number[];
  formula: string;
}

export const SCALES: readonly ScaleDefinition[] = [
  { id: 'major', name: 'Major (Ionian)', category: 'Major & Modes', intervals: [0, 2, 4, 5, 7, 9, 11], formula: '1 2 3 4 5 6 7' },
  { id: 'dorian', name: 'Dorian', category: 'Major & Modes', intervals: [0, 2, 3, 5, 7, 9, 10], formula: '1 2 b3 4 5 6 b7' },
  { id: 'phrygian', name: 'Phrygian', category: 'Major & Modes', intervals: [0, 1, 3, 5, 7, 8, 10], formula: '1 b2 b3 4 5 b6 b7' },
  { id: 'lydian', name: 'Lydian', category: 'Major & Modes', intervals: [0, 2, 4, 6, 7, 9, 11], formula: '1 2 3 #4 5 6 7' },
  { id: 'mixolydian', name: 'Mixolydian', category: 'Major & Modes', intervals: [0, 2, 4, 5, 7, 9, 10], formula: '1 2 3 4 5 6 b7' },
  { id: 'minor', name: 'Natural Minor (Aeolian)', category: 'Minor', intervals: [0, 2, 3, 5, 7, 8, 10], formula: '1 2 b3 4 5 b6 b7' },
  { id: 'harmonic-minor', name: 'Harmonic Minor', category: 'Minor', intervals: [0, 2, 3, 5, 7, 8, 11], formula: '1 2 b3 4 5 b6 7' },
  { id: 'locrian', name: 'Locrian', category: 'Minor', intervals: [0, 1, 3, 5, 6, 8, 10], formula: '1 b2 b3 4 b5 b6 b7' },
  { id: 'minor-pentatonic', name: 'Minor Pentatonic', category: 'Pentatonic & Blues', intervals: [0, 3, 5, 7, 10], formula: '1 b3 4 5 b7' },
  { id: 'major-pentatonic', name: 'Major Pentatonic', category: 'Pentatonic & Blues', intervals: [0, 2, 4, 7, 9], formula: '1 2 3 5 6' },
  { id: 'blues', name: 'Blues Scale', category: 'Pentatonic & Blues', intervals: [0, 3, 5, 6, 7, 10], formula: '1 b3 4 b5 5 b7' },
];

export const CHORD_LIBRARY: readonly ChordVoicing[] = [
  // Open & foundational guitar voicings + movable barre shapes
  { id: 'c-maj-open', name: 'C', root: 'C', quality: 'Major', frets: [-1, 3, 2, 0, 1, 0], tones: ['C', 'E', 'G'] },
  { id: 'c-maj7-open', name: 'Cmaj7', root: 'C', quality: 'Major 7', frets: [-1, 3, 2, 0, 0, 0], tones: ['C', 'E', 'G', 'B'] },
  { id: 'c-add9', name: 'Cadd9', root: 'C', quality: 'Add9', frets: [-1, 3, 2, 0, 3, 0], tones: ['C', 'E', 'G', 'D'] },
  { id: 'd-maj-open', name: 'D', root: 'D', quality: 'Major', frets: [-1, -1, 0, 2, 3, 2], tones: ['D', 'F#', 'A'] },
  { id: 'd-min-open', name: 'Dm', root: 'D', quality: 'Minor', frets: [-1, -1, 0, 2, 3, 1], tones: ['D', 'F', 'A'] },
  { id: 'd-7-open', name: 'D7', root: 'D', quality: 'Dominant 7', frets: [-1, -1, 0, 2, 1, 2], tones: ['D', 'F#', 'A', 'C'] },
  { id: 'd-sus2', name: 'Dsus2', root: 'D', quality: 'Sus2', frets: [-1, -1, 0, 2, 3, 0], tones: ['D', 'E', 'A'] },
  { id: 'e-maj-open', name: 'E', root: 'E', quality: 'Major', frets: [0, 2, 2, 1, 0, 0], tones: ['E', 'G#', 'B'] },
  { id: 'e-min-open', name: 'Em', root: 'E', quality: 'Minor', frets: [0, 2, 2, 0, 0, 0], tones: ['E', 'G', 'B'] },
  { id: 'e-min7-open', name: 'Em7', root: 'E', quality: 'Minor 7', frets: [0, 2, 2, 0, 3, 0], tones: ['E', 'G', 'B', 'D'] },
  { id: 'e-7-open', name: 'E7', root: 'E', quality: 'Dominant 7', frets: [0, 2, 0, 1, 0, 0], tones: ['E', 'G#', 'B', 'D'] },
  { id: 'f-maj-barre', name: 'F', root: 'F', quality: 'Major', frets: [1, 3, 3, 2, 1, 1], tones: ['F', 'A', 'C'] },
  { id: 'f-maj7', name: 'Fmaj7', root: 'F', quality: 'Major 7', frets: [-1, -1, 3, 2, 1, 0], tones: ['F', 'A', 'C', 'E'] },
  { id: 'g-maj-open', name: 'G', root: 'G', quality: 'Major', frets: [3, 2, 0, 0, 0, 3], tones: ['G', 'B', 'D'] },
  { id: 'g-maj-rock', name: 'G (Voicing 2)', root: 'G', quality: 'Major', frets: [3, 2, 0, 0, 3, 3], tones: ['G', 'B', 'D'] },
  { id: 'g-7-open', name: 'G7', root: 'G', quality: 'Dominant 7', frets: [3, 2, 0, 0, 0, 1], tones: ['G', 'B', 'D', 'F'] },
  { id: 'a-maj-open', name: 'A', root: 'A', quality: 'Major', frets: [-1, 0, 2, 2, 2, 0], tones: ['A', 'C#', 'E'] },
  { id: 'a-min-open', name: 'Am', root: 'A', quality: 'Minor', frets: [-1, 0, 2, 2, 1, 0], tones: ['A', 'C', 'E'] },
  { id: 'a-min7-open', name: 'Am7', root: 'A', quality: 'Minor 7', frets: [-1, 0, 2, 0, 1, 0], tones: ['A', 'C', 'E', 'G'] },
  { id: 'a-min7-barre', name: 'Am7 (5th Fret)', root: 'A', quality: 'Minor 7', frets: [5, 7, 5, 5, 5, 5], tones: ['A', 'C', 'E', 'G'] },
  { id: 'a-7-open', name: 'A7', root: 'A', quality: 'Dominant 7', frets: [-1, 0, 2, 0, 2, 0], tones: ['A', 'C#', 'E', 'G'] },
  { id: 'b-min-barre', name: 'Bm', root: 'B', quality: 'Minor', frets: [-1, 2, 4, 4, 3, 2], tones: ['B', 'D', 'F#'] },
  { id: 'b-7-open', name: 'B7', root: 'B', quality: 'Dominant 7', frets: [-1, 2, 1, 2, 0, 2], tones: ['B', 'D#', 'F#', 'A'] },
  { id: 'd5-power', name: 'D5 (Power)', root: 'D', quality: 'Power', frets: [-1, 5, 7, 7, -1, -1], tones: ['D', 'A'] },
  { id: 'e5-power', name: 'E5 (Power)', root: 'E', quality: 'Power', frets: [0, 2, 2, -1, -1, -1], tones: ['E', 'B'] },
];

export interface CircleKeyInfo {
  major: string;
  relativeMinor: string;
  rootPc: number;
  sharpsFlats: string;
  diatonicChords: readonly [string, string, string, string, string, string, string];
}

export const CIRCLE_OF_FIFTHS: readonly CircleKeyInfo[] = [
  { major: 'C', relativeMinor: 'Am', rootPc: 0, sharpsFlats: '0', diatonicChords: ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim'] },
  { major: 'G', relativeMinor: 'Em', rootPc: 7, sharpsFlats: '1♯', diatonicChords: ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#dim'] },
  { major: 'D', relativeMinor: 'Bm', rootPc: 2, sharpsFlats: '2♯', diatonicChords: ['D', 'Em', 'F#m', 'G', 'A', 'Bm', 'C#dim'] },
  { major: 'A', relativeMinor: 'F#m', rootPc: 9, sharpsFlats: '3♯', diatonicChords: ['A', 'Bm', 'C#m', 'D', 'E', 'F#m', 'G#dim'] },
  { major: 'E', relativeMinor: 'C#m', rootPc: 4, sharpsFlats: '4♯', diatonicChords: ['E', 'F#m', 'G#m', 'A', 'B', 'C#m', 'D#dim'] },
  { major: 'B', relativeMinor: 'G#m', rootPc: 11, sharpsFlats: '5♯', diatonicChords: ['B', 'C#m', 'D#m', 'E', 'F#', 'G#m', 'A#dim'] },
  { major: 'F#', relativeMinor: 'D#m', rootPc: 6, sharpsFlats: '6♯', diatonicChords: ['F#', 'G#m', 'A#m', 'B', 'C#', 'D#m', 'E#dim'] },
  { major: 'Db', relativeMinor: 'Bbm', rootPc: 1, sharpsFlats: '5♭', diatonicChords: ['Db', 'Ebm', 'Fm', 'Gb', 'Ab', 'Bbm', 'Cdim'] },
  { major: 'Ab', relativeMinor: 'Fm', rootPc: 8, sharpsFlats: '4♭', diatonicChords: ['Ab', 'Bbm', 'Cm', 'Db', 'Eb', 'Fm', 'Gdim'] },
  { major: 'Eb', relativeMinor: 'Cm', rootPc: 3, sharpsFlats: '3♭', diatonicChords: ['Eb', 'Fm', 'Gm', 'Ab', 'Bb', 'Cm', 'Ddim'] },
  { major: 'Bb', relativeMinor: 'Gm', rootPc: 10, sharpsFlats: '2♭', diatonicChords: ['Bb', 'Cm', 'Dm', 'Eb', 'F', 'Gm', 'Adim'] },
  { major: 'F', relativeMinor: 'Dm', rootPc: 5, sharpsFlats: '1♭', diatonicChords: ['F', 'Gm', 'Am', 'Bb', 'C', 'Dm', 'Edim'] },
];

export function getScaleNoteNames(rootPc: number, intervals: readonly number[]): string[] {
  return intervals.map((step) => CHROMATIC_NOTES[(rootPc + step) % 12] ?? 'C');
}

export function voicingToMidiNotes(frets: readonly number[]): number[] {
  const midiNotes: number[] = [];
  for (let i = 0; i < frets.length; i += 1) {
    const fret = frets[i];
    const open = STANDARD_GUITAR_MIDI_LOW_TO_HIGH[i];
    if (typeof fret === 'number' && fret >= 0 && typeof open === 'number') {
      midiNotes.push(open + fret);
    }
  }
  return midiNotes;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Plays a realistic warm plucked tone or strummed guitar chord using Web Audio synthesis.
 */
export function playPluckedMidiNotes(midiNotes: readonly number[], strumMs = 28, referencePitchHz = 440): void {
  const ctx = getAudioCtx();
  if (!ctx || midiNotes.length === 0) return;

  const now = ctx.currentTime;
  midiNotes.forEach((midi, idx) => {
    const start = now + (idx * strumMs) / 1000;
    const freq = midiToFrequencyHz(midi, referencePitchHz);

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(3400, freq * 6), start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), start + 0.9);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.14 / Math.sqrt(midiNotes.length), start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.25, start);

    osc.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc2.start(start);
    osc.stop(start + 1.4);
    osc2.stop(start + 1.4);
  });
}
