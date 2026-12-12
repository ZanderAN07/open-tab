import { create } from 'zustand';
import type { MusicEngineAdapter } from '@/engines/MusicEngineAdapter';
import type {
  ActiveBeatSnapshot,
  EngineError,
  NotationLayoutMode,
  PlaybackPosition,
  PlaybackRange,
  PlaybackStatus,
  ScoreMetadata,
  StaveDisplayMode,
} from '@/types/music';
import type { ProgressiveTrainerConfig } from '@/types/practice';
import { bpmToSpeed, clamp, clampSpeed, measuresToPlaybackRange } from '@/utils/musicMath';

const MIXER_PREFS_KEY = 'opentab.mixerPrefs.v1';

interface SavedTrackMix {
  volume: number;
  isMuted: boolean;
  isSolo: boolean;
  transposeSemitones: number;
}

function loadSongMix(songKey: string): Record<number, SavedTrackMix> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MIXER_PREFS_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw) as Record<string, Record<number, SavedTrackMix>>;
    return all[songKey] ?? null;
  } catch {
    return null;
  }
}

function saveSongMix(songKey: string, tracks: ScoreMetadata['tracks']): void {
  if (typeof window === 'undefined' || !songKey) return;
  try {
    const raw = window.localStorage.getItem(MIXER_PREFS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, Record<number, SavedTrackMix>>) : {};
    const entry: Record<number, SavedTrackMix> = {};
    for (const t of tracks) {
      entry[t.index] = {
        volume: t.volume,
        isMuted: t.isMuted,
        isSolo: t.isSolo,
        transposeSemitones: t.transposeSemitones,
      };
    }
    all[songKey] = entry;
    window.localStorage.setItem(MIXER_PREFS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage errors
  }
}

const INITIAL_POSITION: PlaybackPosition = {
  currentTimeMs: 0,
  endTimeMs: 0,
  currentTick: 0,
  endTick: 0,
  originalTempo: 120,
  modifiedTempo: 120,
  currentBarIndex: 0,
  currentBeatIndex: 0,
};

const INITIAL_TRAINER: ProgressiveTrainerConfig = {
  enabled: false,
  startBpm: 80,
  targetBpm: 120,
  stepBpm: 5,
  repsPerLevel: 2,
  restSeconds: 0,
  currentBpm: 80,
  currentRep: 0,
  completedLevels: 0,
  isResting: false,
};

interface PlayerState {
  engine: MusicEngineAdapter | null;
  activeSongKey: string;
  status: PlaybackStatus;
  isPlayerReady: boolean;
  isSoundFontLoaded: boolean;
  soundFontProgress: number;
  isRendering: boolean;
  score: ScoreMetadata | null;
  renderedTrackIndices: number[];
  position: PlaybackPosition;
  activeBeat: ActiveBeatSnapshot | null;
  playbackSpeed: number;
  masterVolume: number;
  isLooping: boolean;
  playbackRange: PlaybackRange | null;
  pendingLoopA: number | null;
  metronomeEnabled: boolean;
  metronomeVolume: number;
  countInEnabled: boolean;
  staveMode: StaveDisplayMode;
  layoutMode: NotationLayoutMode;
  stretchForce: number;
  trainer: ProgressiveTrainerConfig;
  engineError: EngineError | null;

  // Engine lifecycle
  attachEngine: (engine: MusicEngineAdapter) => void;
  detachEngine: () => void;

  // Authoritative engine callbacks
  handleScoreLoaded: (score: ScoreMetadata, renderedTrackIndices: number[], songKey?: string) => void;
  handleRenderStarted: () => void;
  handleRenderFinished: () => void;
  handleSoundFontProgress: (loaded: number, total: number) => void;
  handleSoundFontLoaded: () => void;
  handlePlayerReady: () => void;
  handlePlayerStateChanged: (status: PlaybackStatus) => void;
  handlePositionChanged: (position: PlaybackPosition) => void;
  handleBeatChanged: (beat: ActiveBeatSnapshot) => void;
  handlePlaybackRangeChanged: (range: PlaybackRange | null) => void;
  handleEngineError: (error: EngineError) => void;
  clearEngineError: () => void;

  // Transport & practice actions
  playPause: () => void;
  stop: () => void;
  restart: () => void;
  prevMeasure: () => void;
  nextMeasure: () => void;
  seekToTime: (ms: number) => void;
  seekToTick: (tick: number) => void;
  seekByDeltaMs: (deltaMs: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  setTargetBpm: (bpm: number) => void;
  setMasterVolume: (volume: number) => void;
  toggleLoop: () => void;
  setLooping: (enabled: boolean) => void;
  setLoopMeasures: (startBar: number, endBar: number) => void;
  setLoopRangeTicks: (range: PlaybackRange) => void;
  markLoopPointA: () => void;
  markLoopPointB: () => void;
  clearLoopRange: () => void;
  toggleMetronome: () => void;
  setMetronomeVolume: (volume: number) => void;
  toggleCountIn: () => void;

  // Notation display modes
  setStaveMode: (mode: StaveDisplayMode) => void;
  setLayoutMode: (mode: NotationLayoutMode) => void;
  setStretchForce: (force: number) => void;

  // Progressive speed trainer
  configureTrainer: (patch: Partial<Pick<ProgressiveTrainerConfig, 'startBpm' | 'targetBpm' | 'stepBpm' | 'repsPerLevel' | 'restSeconds'>>) => void;
  startTrainer: () => void;
  stopTrainer: () => void;

  // Track controls
  selectTrack: (trackIndex: number) => void;
  toggleTrackRendered: (trackIndex: number) => void;
  setTrackVolume: (trackIndex: number, volume: number) => void;
  toggleTrackMute: (trackIndex: number) => void;
  toggleTrackSolo: (trackIndex: number) => void;
  setTrackTranspose: (trackIndex: number, semitones: number) => void;
}

let trainerRestTimer: number | null = null;

function clearTrainerTimer(): void {
  if (trainerRestTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(trainerRestTimer);
    trainerRestTimer = null;
  }
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  engine: null,
  activeSongKey: '',
  status: 'stopped',
  isPlayerReady: false,
  isSoundFontLoaded: false,
  soundFontProgress: 0,
  isRendering: false,
  score: null,
  renderedTrackIndices: [0],
  position: INITIAL_POSITION,
  activeBeat: null,
  playbackSpeed: 1.0,
  masterVolume: 1.0,
  isLooping: false,
  playbackRange: null,
  pendingLoopA: null,
  metronomeEnabled: false,
  metronomeVolume: 0.7,
  countInEnabled: false,
  staveMode: 'scoreTab',
  layoutMode: 'page',
  stretchForce: 1.0,
  trainer: INITIAL_TRAINER,
  engineError: null,

  attachEngine: (engine) => {
    set({ engine });
    const state = get();
    engine.setPlaybackSpeed(state.playbackSpeed);
    engine.setMasterVolume(state.masterVolume);
    engine.setLooping(state.isLooping);
    engine.setMetronomeVolume(state.metronomeEnabled ? state.metronomeVolume : 0);
    engine.setCountInVolume(state.countInEnabled ? 0.8 : 0);
    engine.setStaveMode(state.staveMode);
    engine.setLayoutMode(state.layoutMode);
    engine.setStretchForce(state.stretchForce);
  },

  detachEngine: () => {
    clearTrainerTimer();
    set({
      engine: null,
      status: 'stopped',
      isPlayerReady: false,
      isRendering: false,
      activeBeat: null,
    });
  },

  handleScoreLoaded: (score, renderedTrackIndices, songKey = '') => {
    clearTrainerTimer();
    const engine = get().engine;
    const key = songKey || `${score.title}::${score.artist}`;
    const savedMix = loadSongMix(key);

    const hydratedTracks = score.tracks.map((track) => {
      const saved = savedMix?.[track.index];
      if (!saved) return track;
      engine?.setTrackVolume(track.index, saved.volume);
      engine?.setTrackMute(track.index, saved.isMuted);
      engine?.setTrackSolo(track.index, saved.isSolo);
      if (saved.transposeSemitones !== 0) {
        engine?.setTrackTranspose(track.index, saved.transposeSemitones);
      }
      return {
        ...track,
        volume: saved.volume,
        isMuted: saved.isMuted,
        isSolo: saved.isSolo,
        transposeSemitones: saved.transposeSemitones,
      };
    });

    const hydratedScore: ScoreMetadata = { ...score, tracks: hydratedTracks };

    engine?.setPlaybackRange(null);
    engine?.setPlaybackSpeed(1.0);

    const defaultStartBpm = Math.max(40, Math.round(score.tempo * 0.7));
    set({
      activeSongKey: key,
      score: hydratedScore,
      renderedTrackIndices,
      status: 'stopped',
      activeBeat: null,
      position: {
        ...INITIAL_POSITION,
        originalTempo: score.tempo,
        modifiedTempo: score.tempo,
      },
      playbackSpeed: 1.0,
      playbackRange: null,
      pendingLoopA: null,
      trainer: {
        ...INITIAL_TRAINER,
        startBpm: defaultStartBpm,
        targetBpm: score.tempo,
        currentBpm: defaultStartBpm,
      },
      engineError: null,
    });
  },

  handleRenderStarted: () => set({ isRendering: true }),
  handleRenderFinished: () => set({ isRendering: false }),
  handleSoundFontProgress: (loaded, total) => {
    if (total <= 0) return;
    set({ soundFontProgress: Math.min(100, Math.round((loaded / total) * 100)) });
  },
  handleSoundFontLoaded: () => set({ isSoundFontLoaded: true, soundFontProgress: 100 }),
  handlePlayerReady: () => {
    const state = get();
    state.engine?.setPlaybackSpeed(state.playbackSpeed);
    state.engine?.setMasterVolume(state.masterVolume);
    state.engine?.setLooping(state.isLooping);
    state.engine?.setMetronomeVolume(state.metronomeEnabled ? state.metronomeVolume : 0);
    state.engine?.setCountInVolume(state.countInEnabled ? 0.8 : 0);
    set({ isPlayerReady: true });
  },
  handlePlayerStateChanged: (status) => set({ status }),

  handlePositionChanged: (position) => {
    const prev = get().position;
    const { trainer, playbackRange, status, engine } = get();

    // Detect authoritative loop wrap-around for Progressive Speed Trainer
    if (trainer.enabled && !trainer.isResting && status === 'playing') {
      const rangeStart = playbackRange?.startTick ?? 0;
      const rangeEnd = playbackRange?.endTick ?? position.endTick;
      const span = Math.max(1, rangeEnd - rangeStart);
      const wasNearEnd = prev.currentTick >= rangeStart + span * 0.65;
      const wrappedToStart = position.currentTick <= rangeStart + span * 0.35;

      if (wasNearEnd && wrappedToStart && prev.currentTick > position.currentTick) {
        const nextRep = trainer.currentRep + 1;
        if (nextRep >= trainer.repsPerLevel) {
          const nextBpm = Math.min(trainer.targetBpm, trainer.currentBpm + trainer.stepBpm);
          const reachedTarget = trainer.currentBpm >= trainer.targetBpm;

          if (reachedTarget) {
            set({
              position,
              trainer: {
                ...trainer,
                currentRep: trainer.repsPerLevel,
                completedLevels: trainer.completedLevels + 1,
                enabled: false,
              },
            });
            return;
          }

          if (trainer.restSeconds > 0 && typeof window !== 'undefined') {
            engine?.pause();
            set({
              position,
              trainer: {
                ...trainer,
                currentRep: 0,
                currentBpm: nextBpm,
                completedLevels: trainer.completedLevels + 1,
                isResting: true,
              },
            });
            clearTrainerTimer();
            trainerRestTimer = window.setTimeout(() => {
              const latest = get();
              if (!latest.trainer.enabled) return;
              latest.setTargetBpm(latest.trainer.currentBpm);
              set((s) => ({ trainer: { ...s.trainer, isResting: false } }));
              latest.engine?.play();
            }, trainer.restSeconds * 1000);
            return;
          }

          // Immediate step up without rest
          get().setTargetBpm(nextBpm);
          set({
            position,
            trainer: {
              ...trainer,
              currentRep: 0,
              currentBpm: nextBpm,
              completedLevels: trainer.completedLevels + 1,
            },
          });
          return;
        }

        set({
          position,
          trainer: { ...trainer, currentRep: nextRep },
        });
        return;
      }
    }

    set({ position });
  },

  handleBeatChanged: (activeBeat) => set({ activeBeat }),

  handlePlaybackRangeChanged: (range) => {
    if (range && !get().isLooping) {
      get().engine?.setLooping(true);
      set({ playbackRange: range, isLooping: true, pendingLoopA: null });
      return;
    }
    set({ playbackRange: range, pendingLoopA: null });
  },

  handleEngineError: (error) => set({ engineError: error, isRendering: false }),
  clearEngineError: () => set({ engineError: null }),

  playPause: () => {
    const { engine, isPlayerReady } = get();
    if (!engine || !isPlayerReady) return;
    engine.playPause();
  },

  stop: () => {
    clearTrainerTimer();
    get().engine?.stop();
    set((s) => ({
      activeBeat: null,
      trainer: s.trainer.isResting ? { ...s.trainer, isResting: false } : s.trainer,
    }));
  },

  restart: () => {
    get().engine?.restart();
  },

  prevMeasure: () => {
    const { score, position, engine } = get();
    if (!score || !engine || score.measures.length === 0) return;
    const prevIdx = Math.max(0, position.currentBarIndex - 1);
    const target = score.measures[prevIdx];
    if (target) {
      engine.seekToTick(target.startTick);
    }
  },

  nextMeasure: () => {
    const { score, position, engine } = get();
    if (!score || !engine || score.measures.length === 0) return;
    const nextIdx = Math.min(score.measures.length - 1, position.currentBarIndex + 1);
    const target = score.measures[nextIdx];
    if (target) {
      engine.seekToTick(target.startTick);
    }
  },

  seekToTime: (ms) => {
    const { engine, position } = get();
    if (!engine) return;
    const clamped = clamp(ms, 0, Math.max(0, position.endTimeMs));
    engine.seekToTime(clamped);
  },

  seekToTick: (tick) => {
    get().engine?.seekToTick(Math.max(0, tick));
  },

  seekByDeltaMs: (deltaMs) => {
    const { position } = get();
    get().seekToTime(position.currentTimeMs + deltaMs);
  },

  setPlaybackSpeed: (speed) => {
    const clamped = clampSpeed(speed);
    get().engine?.setPlaybackSpeed(clamped);
    set((state) => ({
      playbackSpeed: clamped,
      position: {
        ...state.position,
        modifiedTempo: Math.round((state.score?.tempo ?? state.position.originalTempo) * clamped),
      },
    }));
  },

  setTargetBpm: (bpm) => {
    const baseTempo = get().score?.tempo ?? get().position.originalTempo ?? 120;
    const speed = bpmToSpeed(bpm, baseTempo);
    get().setPlaybackSpeed(speed);
  },

  setMasterVolume: (volume) => {
    const clamped = clamp(volume, 0, 1.5);
    get().engine?.setMasterVolume(clamped);
    set({ masterVolume: clamped });
  },

  toggleLoop: () => {
    get().setLooping(!get().isLooping);
  },

  setLooping: (enabled) => {
    get().engine?.setLooping(enabled);
    set({ isLooping: enabled });
  },

  setLoopMeasures: (startBar, endBar) => {
    const { score, engine } = get();
    if (!score || !engine) return;
    const range = measuresToPlaybackRange(score.measures, startBar, endBar);
    if (!range) return;
    engine.setPlaybackRange(range);
    engine.setLooping(true);
    set({ playbackRange: range, isLooping: true, pendingLoopA: null });
  },

  setLoopRangeTicks: (range) => {
    const { engine } = get();
    if (!engine) return;
    engine.setPlaybackRange(range);
    engine.setLooping(true);
    engine.seekToTick(range.startTick);
    set({ playbackRange: range, isLooping: true, pendingLoopA: null });
  },

  markLoopPointA: () => {
    const { position, score } = get();
    const tick =
      position.currentTick > 0
        ? position.currentTick
        : (score?.measures[0]?.startTick ?? 0);
    set({ pendingLoopA: tick });
  },

  markLoopPointB: () => {
    const { engine, pendingLoopA, position, score } = get();
    if (!engine) return;
    const startTick = pendingLoopA ?? 0;
    const fallbackEnd = score?.measures[score.measures.length - 1]?.endTick ?? position.endTick;
    const rawEnd = position.currentTick > startTick ? position.currentTick : fallbackEnd;
    if (rawEnd <= startTick) return;

    const range: PlaybackRange = { startTick, endTick: rawEnd };
    engine.setPlaybackRange(range);
    engine.setLooping(true);
    set({ playbackRange: range, isLooping: true, pendingLoopA: null });
  },

  clearLoopRange: () => {
    get().engine?.setPlaybackRange(null);
    get().engine?.setLooping(false);
    set({ playbackRange: null, pendingLoopA: null, isLooping: false });
  },

  toggleMetronome: () => {
    const next = !get().metronomeEnabled;
    const vol = get().metronomeVolume;
    get().engine?.setMetronomeVolume(next ? vol : 0);
    set({ metronomeEnabled: next });
  },

  setMetronomeVolume: (volume) => {
    const clamped = clamp(volume, 0, 1);
    const enabled = clamped > 0;
    get().engine?.setMetronomeVolume(clamped);
    set({
      metronomeVolume: clamped > 0 ? clamped : get().metronomeVolume,
      metronomeEnabled: enabled,
    });
  },

  toggleCountIn: () => {
    const next = !get().countInEnabled;
    get().engine?.setCountInVolume(next ? 0.8 : 0);
    set({ countInEnabled: next });
  },

  setStaveMode: (staveMode) => {
    get().engine?.setStaveMode(staveMode);
    set({ staveMode });
  },

  setLayoutMode: (layoutMode) => {
    get().engine?.setLayoutMode(layoutMode);
    set({ layoutMode });
  },

  setStretchForce: (force) => {
    const clamped = Math.round(clamp(force, 0.7, 1.5) * 100) / 100;
    get().engine?.setStretchForce(clamped);
    set({ stretchForce: clamped });
  },

  configureTrainer: (patch) => {
    set((s) => {
      const next = { ...s.trainer, ...patch };
      next.startBpm = Math.max(30, Math.min(260, Math.round(next.startBpm)));
      next.targetBpm = Math.max(next.startBpm, Math.min(300, Math.round(next.targetBpm)));
      next.stepBpm = Math.max(1, Math.min(30, Math.round(next.stepBpm)));
      next.repsPerLevel = Math.max(1, Math.min(16, Math.round(next.repsPerLevel)));
      next.restSeconds = Math.max(0, Math.min(15, Math.round(next.restSeconds)));
      if (!next.enabled) {
        next.currentBpm = next.startBpm;
      }
      return { trainer: next };
    });
  },

  startTrainer: () => {
    clearTrainerTimer();
    const { trainer, engine, isPlayerReady, score, playbackRange } = get();
    if (!engine || !isPlayerReady) return;

    // Ensure looping is enabled for progressive repetitions
    if (!playbackRange && score && score.measures.length > 0) {
      const fullRange = measuresToPlaybackRange(score.measures, 1, score.measures.length);
      if (fullRange) {
        engine.setPlaybackRange(fullRange);
        set({ playbackRange: fullRange });
      }
    }
    engine.setLooping(true);
    get().setTargetBpm(trainer.startBpm);
    engine.restart();
    engine.play();

    set({
      isLooping: true,
      trainer: {
        ...trainer,
        enabled: true,
        currentBpm: trainer.startBpm,
        currentRep: 0,
        completedLevels: 0,
        isResting: false,
      },
    });
  },

  stopTrainer: () => {
    clearTrainerTimer();
    set((s) => ({
      trainer: { ...s.trainer, enabled: false, isResting: false },
    }));
  },

  selectTrack: (trackIndex) => {
    const { score, engine } = get();
    if (!score || !engine) return;
    if (trackIndex < 0 || trackIndex >= score.tracks.length) return;
    engine.renderTracks([trackIndex]);
    set({ renderedTrackIndices: [trackIndex] });
  },

  toggleTrackRendered: (trackIndex) => {
    const { score, engine, renderedTrackIndices } = get();
    if (!score || !engine) return;
    const exists = renderedTrackIndices.includes(trackIndex);
    let next: number[];
    if (exists) {
      if (renderedTrackIndices.length <= 1) return;
      next = renderedTrackIndices.filter((i) => i !== trackIndex);
    } else {
      next = [...renderedTrackIndices, trackIndex].sort((a, b) => a - b);
    }
    engine.renderTracks(next);
    set({ renderedTrackIndices: next });
  },

  setTrackVolume: (trackIndex, volume) => {
    const clamped = clamp(volume, 0, 2);
    get().engine?.setTrackVolume(trackIndex, clamped);
    set((state) => {
      if (!state.score) return state;
      const tracks = state.score.tracks.map((t) =>
        t.index === trackIndex ? { ...t, volume: clamped } : t,
      );
      saveSongMix(state.activeSongKey, tracks);
      return { score: { ...state.score, tracks } };
    });
  },

  toggleTrackMute: (trackIndex) => {
    const currentTrack = get().score?.tracks.find((t) => t.index === trackIndex);
    if (!currentTrack) return;
    const nextMuted = !currentTrack.isMuted;
    get().engine?.setTrackMute(trackIndex, nextMuted);
    set((state) => {
      if (!state.score) return state;
      const tracks = state.score.tracks.map((t) =>
        t.index === trackIndex ? { ...t, isMuted: nextMuted } : t,
      );
      saveSongMix(state.activeSongKey, tracks);
      return { score: { ...state.score, tracks } };
    });
  },

  toggleTrackSolo: (trackIndex) => {
    const currentTrack = get().score?.tracks.find((t) => t.index === trackIndex);
    if (!currentTrack) return;
    const nextSolo = !currentTrack.isSolo;
    get().engine?.setTrackSolo(trackIndex, nextSolo);
    set((state) => {
      if (!state.score) return state;
      const tracks = state.score.tracks.map((t) =>
        t.index === trackIndex ? { ...t, isSolo: nextSolo } : t,
      );
      saveSongMix(state.activeSongKey, tracks);
      return { score: { ...state.score, tracks } };
    });
  },

  setTrackTranspose: (trackIndex, semitones) => {
    const clamped = Math.round(clamp(semitones, -12, 12));
    get().engine?.setTrackTranspose(trackIndex, clamped);
    set((state) => {
      if (!state.score) return state;
      const tracks = state.score.tracks.map((t) =>
        t.index === trackIndex ? { ...t, transposeSemitones: clamped } : t,
      );
      saveSongMix(state.activeSongKey, tracks);
      return { score: { ...state.score, tracks } };
    });
  },
}));
