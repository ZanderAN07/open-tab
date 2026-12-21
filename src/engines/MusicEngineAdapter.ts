import type {
  SyncPoint,
  ActiveBeatSnapshot,
  AudioSourceMode,
  EngineError,
  GuitarToneConfig,
  NotationLayoutMode,
  NotationTheme,
  PlaybackPosition,
  PlaybackRange,
  PlaybackStatus,
  ScoreMetadata,
  StaveDisplayMode,
  TrackNoteTimeline,
  VibratoPresetId,
} from '@/types/music';

export interface MusicEngineEventHandlers {
  onScoreLoaded?: (score: ScoreMetadata, renderedTrackIndices: number[]) => void;
  onRenderStarted?: () => void;
  onRenderFinished?: () => void;
  onSoundFontLoadProgress?: (loaded: number, total: number) => void;
  onSoundFontLoaded?: () => void;
  onPlayerLoading?: () => void;
  onPlayerReady?: () => void;
  onPlayerStateChanged?: (status: PlaybackStatus) => void;
  onSongEnded?: () => void;
  onLoopWrapped?: () => void;
  onPositionChanged?: (position: PlaybackPosition) => void;
  onBeatChanged?: (beat: ActiveBeatSnapshot) => void;
  onPlaybackRangeChanged?: (range: PlaybackRange | null) => void;
  onToneChainStateChanged?: (attached: boolean) => void;
  onError?: (error: EngineError) => void;
}

export interface MusicEngineMountOptions {
  container: HTMLElement;
  scrollElement: HTMLElement;
  theme: NotationTheme;
  zoom: number;
  staveMode: StaveDisplayMode;
  layoutMode: NotationLayoutMode;
  stretchForce: number;
  vibratoPreset?: VibratoPresetId;
  toneConfig?: GuitarToneConfig;
  handlers: MusicEngineEventHandlers;
}

/**
 * Engine-agnostic boundary hiding low-level music notation and synthesis library APIs
 * (currently implemented via @coderline/alphatab) from UI components and Zustand stores.
 */
export interface MusicEngineAdapter {
  mount(options: MusicEngineMountOptions): void;
  loadScore(data: Uint8Array, trackIndices?: number[]): void;
  play(): void;
  pause(): void;
  playPause(): void;
  stop(): void;
  restart(): void;
  seekToTime(timeMs: number): void;
  getTrackTimeline(index: number): TrackNoteTimeline | null;
  seekToTick(tick: number): void;
  setPlaybackSpeed(speed: number): void;
  setMasterVolume(volume: number): void;
  setLooping(enabled: boolean): void;
  setPlaybackRange(range: PlaybackRange | null): void;
  setMetronomeVolume(volume: number): void;
  setCountInVolume(volume: number): void;
  renderTracks(trackIndices: number[]): void;
  setTrackVolume(trackIndex: number, volume: number): void;
  setTrackMute(trackIndex: number, muted: boolean): void;
  setTrackSolo(trackIndex: number, solo: boolean): void;
  setTrackTranspose(trackIndex: number, semitones: number): void;
  setZoom(scale: number): void;
  setTheme(theme: NotationTheme): void;
  setStaveMode(mode: StaveDisplayMode): void;
  setLayoutMode(mode: NotationLayoutMode): void;
  setStretchForce(force: number): void;
  setNotationVisualSync?(enabled: boolean): void;
  loadSoundFont(bytes: Uint8Array, gmArticulations?: boolean): void;
  setVibratoPreset(preset: VibratoPresetId): void;
  setToneConfig(config: GuitarToneConfig, restore?: boolean): void;
  setAudioSourceMode(mode: AudioSourceMode): void;
  setExternalBackingTrack(blobUrl: string | null, durationMs: number): void;
  setSyncOffsetMs(offsetMs: number): void;
  setSyncPoints(points: SyncPoint[]): void;
  getBackingTimeMs(): number | null;
  setAutoLevel(enabled: boolean): void;
  setBackingVolume?(volume: number): void;
  setMixBalance(balance: number): void;
  dispose(): void;
}
