export type PlaybackStatus = 'stopped' | 'paused' | 'playing';

export type NotationTheme = 'dark' | 'light' | 'paper';

export type StaveDisplayMode = 'scoreTab' | 'tab' | 'score';

export type NotationLayoutMode = 'page' | 'horizontal';

export interface PlaybackRange {
  startTick: number;
  endTick: number;
}

export interface PlaybackPosition {
  currentTimeMs: number;
  endTimeMs: number;
  currentTick: number;
  endTick: number;
  originalTempo: number;
  modifiedTempo: number;
  currentBarIndex: number;
  currentBeatIndex: number;
}

export interface FretboardNoteEvent {
  /** 1-based string number where 1 = lowest-pitched string (alphaTab convention) */
  stringNumber: number;
  /** 0 = open string */
  fret: number;
  midiNote: number;
  noteName: string;
}

export interface ActiveBeatSnapshot {
  barIndex: number;
  beatIndex: number;
  trackIndex: number;
  activeNotes: FretboardNoteEvent[];
  upcomingNotes: FretboardNoteEvent[];
}

export interface MeasureInfo {
  index: number;
  number: number;
  startTick: number;
  endTick: number;
  timeSignatureNumerator: number;
  timeSignatureDenominator: number;
}

export interface TrackInfo {
  index: number;
  name: string;
  shortName: string;
  isPercussion: boolean;
  instrumentProgram: number;
  colorHex: string;
  tuningMidi: number[];
  tuningLabel: string;
  capo: number;
  volume: number;
  transposeSemitones: number;
  isMuted: boolean;
  isSolo: boolean;
}

export interface ScoreMetadata {
  title: string;
  subtitle: string;
  artist: string;
  album: string;
  copyright: string;
  tempo: number;
  tracks: TrackInfo[];
  measures: MeasureInfo[];
}

export interface EngineError {
  code: 'INVALID_FILE' | 'LOAD_FAILED' | 'AUDIO_INIT_FAILED' | 'ENGINE_ERROR';
  message: string;
  details?: string;
}
