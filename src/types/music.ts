export type PlaybackStatus = 'stopped' | 'paused' | 'playing';

export type NotationTheme = 'dark' | 'light' | 'paper';

export type StaveDisplayMode = 'scoreTab' | 'tab' | 'score';

export type NotationLayoutMode = 'page' | 'horizontal';

export type AudioSourceMode = 'synth' | 'original' | 'mix';

export type VibratoPresetId = 'off' | 'subtle' | 'natural' | 'expressive';

export interface VibratoSettingsConfig {
  noteSlightLength: number;
  noteSlightAmplitude: number;
  noteWideLength: number;
  noteWideAmplitude: number;
  beatSlightLength: number;
  beatSlightAmplitude: number;
  beatWideLength: number;
  beatWideAmplitude: number;
}

export type TonePresetId =
  'bypass' | 'studio-clean' | 'warm-tube' | 'rock-cabinet' | 'lead' | 'acoustic-room';

export type CabinetIrProfile = 'none' | '1x12-clean' | '2x12-warm' | '4x12-rock' | 'acoustic-body';

export interface GuitarToneConfig {
  presetId: TonePresetId;
  /** 0..100% tube soft-clipping drive */
  drive: number;
  /** -6..+6 dB low-shelf EQ */
  bassDb: number;
  /** -6..+6 dB mid peaking EQ */
  midDb: number;
  /** -6..+6 dB high-shelf EQ */
  trebleDb: number;
  presenceDb?: number;
  cabEnabled: boolean;
  cabProfile: CabinetIrProfile;
  /** 0..100% stereo studio room reverb wet mix */
  reverbMix: number;
  delayMix?: number;
  delayMs?: number;
  /** Overrides affect only the selected track's electric guitar programs. */
  guitarPrograms?: Record<number, number>;
}

export type SoundFontPresetId = 'sonivox-lite' | 'musescore-hq' | (string & {});

export interface SoundFontProfile {
  id: SoundFontPresetId;
  name: string;
  shortName: string;
  description: string;
  license: string;
  sizeBytes: number;
  source: 'preset' | 'custom';
  url?: string;
  cached?: boolean;
  addedAt?: number;
}

export interface SyncPoint {
  barIndex: number;
  /** Recording time before the global offset is applied, in milliseconds. */
  audioTimeMs: number;
}

export interface BoundBackingTrackMeta {
  tabId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  durationMs: number;
  syncOffsetMs: number;
  syncPoints?: SyncPoint[];
  source: 'local' | 'embedded' | 'demo';
  addedAt: number;
}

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
  hasEmbeddedBackingTrack: boolean;
  tracks: TrackInfo[];
  measures: MeasureInfo[];
}

export interface EngineError {
  code: 'INVALID_FILE' | 'LOAD_FAILED' | 'AUDIO_INIT_FAILED' | 'ENGINE_ERROR';
  message: string;
  details?: string;
}

export type PitchPoint = Readonly<{ offset: number; value: number }>;

export type TimelineNoteEvent = Readonly<
  FretboardNoteEvent & {
    id: string;
    startTick: number;
    endTick: number;
    startMs: number;
    endMs: number;
    barIndex: number;
    beatIndex: number;
    sectionLabel: string;
    vibrato: boolean;
    bendPoints: readonly PitchPoint[];
    whammyPoints: readonly PitchPoint[];
    bendType: number;
    whammyType: number;
    noteVibrato: number;
    beatVibrato: number;
    articulationEnd: number;
    soundingEnd: number;
    vibratoStart: number;
    slideFrom: number | null;
    slideTo: number | null;
    slideIn: number;
    slideOut: number;
    legatoFrom: number | null;
    legatoTo: number | null;
    harmonicType: number;
    dead: boolean;
    tapping: boolean;
    letRing: boolean;
    tremoloTicks: number;
    tieFrom: number | null;
    tieTo: number | null;
    heldBend: number;
    bendSemitones: number;
    slideType: 'up' | 'down' | null;
    hammerPull: 'H' | 'P' | null;
    palmMute: boolean;
    harmonic: boolean;
  }
>;

export interface TrackNoteTimeline {
  readonly notes: readonly TimelineNoteEvent[];
  readonly measureTicks: readonly number[];
  readonly sectionMarkers: readonly Readonly<{ tick: number; label: string }>[];
  readonly maxDuration: number;
  readonly timeAt: (tick: number) => number;
  readonly tickAt: (ms: number) => number;
}
