import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MusicEngineAdapter } from '@/engines/MusicEngineAdapter';
import { usePlayerStore } from '@/stores/playerStore';
import type { ScoreMetadata } from '@/types/music';

function createMockEngine(): MusicEngineAdapter {
  return {
    mount: vi.fn(),
    loadScore: vi.fn(),
    play: vi.fn(),
    pause: vi.fn(),
    playPause: vi.fn(),
    stop: vi.fn(),
    restart: vi.fn(),
    seekToTime: vi.fn(),
    getTrackTimeline: vi.fn(),
    seekToTick: vi.fn(),
    setPlaybackSpeed: vi.fn(),
    setMasterVolume: vi.fn(),
    setLooping: vi.fn(),
    setPlaybackRange: vi.fn(),
    setMetronomeVolume: vi.fn(),
    setCountInVolume: vi.fn(),
    renderTracks: vi.fn(),
    setTrackVolume: vi.fn(),
    setTrackMute: vi.fn(),
    setTrackSolo: vi.fn(),
    setTrackTranspose: vi.fn(),
    setZoom: vi.fn(),
    setTheme: vi.fn(),
    setStaveMode: vi.fn(),
    setLayoutMode: vi.fn(),
    setStretchForce: vi.fn(),
    dispose: vi.fn(),
  };
}

const MOCK_SCORE: ScoreMetadata = {
  title: 'Test Riff',
  subtitle: '',
  artist: 'Tester',
  album: '',
  copyright: 'CC0',
  tempo: 120,
  tracks: [
    {
      index: 0,
      name: 'Lead Guitar',
      shortName: 'Lead',
      isPercussion: false,
      instrumentProgram: 30,
      colorHex: '#10b981',
      tuningMidi: [64, 59, 55, 50, 45, 40],
      tuningLabel: 'E Standard',
      capo: 0,
      volume: 1,
      transposeSemitones: 0,
      isMuted: false,
      isSolo: false,
    },
    {
      index: 1,
      name: 'Bass',
      shortName: 'Bass',
      isPercussion: false,
      instrumentProgram: 33,
      colorHex: '#38bdf8',
      tuningMidi: [43, 38, 33, 28],
      tuningLabel: '4-String Bass (E Standard)',
      capo: 0,
      volume: 1,
      transposeSemitones: 0,
      isMuted: false,
      isSolo: false,
    },
  ],
  measures: [
    { index: 0, number: 1, startTick: 0, endTick: 3840, timeSignatureNumerator: 4, timeSignatureDenominator: 4 },
    { index: 1, number: 2, startTick: 3840, endTick: 7680, timeSignatureNumerator: 4, timeSignatureDenominator: 4 },
    { index: 2, number: 3, startTick: 7680, endTick: 11520, timeSignatureNumerator: 4, timeSignatureDenominator: 4 },
    { index: 3, number: 4, startTick: 11520, endTick: 15360, timeSignatureNumerator: 4, timeSignatureDenominator: 4 },
  ],
};

describe('playerStore + MusicEngineAdapter delegation', () => {
  let engine: MusicEngineAdapter;

  beforeEach(() => {
    engine = createMockEngine();
    const store = usePlayerStore.getState();
    store.detachEngine();
    store.attachEngine(engine);
    store.handleScoreLoaded(MOCK_SCORE, [0]);
    store.handlePlayerReady();
  });

  it('delegates playPause, speed, BPM, and metronome/count-in commands to the adapter', () => {
    const store = usePlayerStore.getState();

    store.playPause();
    expect(engine.playPause).toHaveBeenCalledTimes(1);

    store.setPlaybackSpeed(0.75);
    expect(engine.setPlaybackSpeed).toHaveBeenCalledWith(0.75);
    expect(usePlayerStore.getState().playbackSpeed).toBe(0.75);

    store.setTargetBpm(60);
    expect(engine.setPlaybackSpeed).toHaveBeenLastCalledWith(0.5);
    expect(usePlayerStore.getState().playbackSpeed).toBe(0.5);

    store.toggleMetronome();
    expect(engine.setMetronomeVolume).toHaveBeenLastCalledWith(0.7);
    expect(usePlayerStore.getState().metronomeEnabled).toBe(true);

    store.toggleCountIn();
    expect(engine.setCountInVolume).toHaveBeenLastCalledWith(0.8);
    expect(usePlayerStore.getState().countInEnabled).toBe(true);
  });

  it('configures measure-based loop ranges and clears loops accurately', () => {
    const store = usePlayerStore.getState();

    store.setLoopMeasures(2, 3);
    expect(engine.setPlaybackRange).toHaveBeenLastCalledWith({ startTick: 3840, endTick: 11520 });
    expect(engine.setLooping).toHaveBeenLastCalledWith(true);
    expect(usePlayerStore.getState().isLooping).toBe(true);

    store.clearLoopRange();
    expect(engine.setPlaybackRange).toHaveBeenLastCalledWith(null);
    expect(engine.setLooping).toHaveBeenLastCalledWith(false);
    expect(usePlayerStore.getState().playbackRange).toBeNull();
  });

  it('counts engine wraps only, including at trainer rest boundaries', () => {
    vi.useFakeTimers();
    try {
      const store = usePlayerStore.getState();
      store.setLoopRangeTicks({ startTick: 1920, endTick: 3840 });
      store.configureTrainer({
        startBpm: 90, targetBpm: 120, stepBpm: 30, repsPerLevel: 2, restSeconds: 1,
      });
      store.startTrainer();
      store.handlePlayerStateChanged('playing');
      store.handlePositionChanged({ ...store.position, currentTick: 3800 });
      store.handlePositionChanged({ ...store.position, currentTick: 1920 });
      expect(usePlayerStore.getState().trainer.currentRep).toBe(0);
      store.handleLoopWrapped();
      expect(usePlayerStore.getState().trainer.currentRep).toBe(1);
      store.handleLoopWrapped();
      expect(engine.pause).toHaveBeenCalledTimes(1);
      store.handlePlayerStateChanged('paused');
      expect(engine.restart).toHaveBeenCalledTimes(2);
      expect(usePlayerStore.getState().trainer.isResting).toBe(true);
      vi.advanceTimersByTime(1000);
      expect(engine.setPlaybackSpeed).toHaveBeenLastCalledWith(1);
      expect(engine.play).toHaveBeenCalledTimes(2);
      store.handlePlayerStateChanged('playing');
      store.handleLoopWrapped();
      store.handleLoopWrapped();
      expect(usePlayerStore.getState().trainer).toMatchObject({
        completedLevels: 2, enabled: false, isResting: false,
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('switches rendered tracks and toggles solo, mute, and volume', () => {
    const store = usePlayerStore.getState();

    store.selectTrack(1);
    expect(engine.renderTracks).toHaveBeenLastCalledWith([1]);
    expect(usePlayerStore.getState().renderedTrackIndices).toEqual([1]);

    store.toggleTrackMute(0);
    expect(engine.setTrackMute).toHaveBeenLastCalledWith(0, true);
    expect(usePlayerStore.getState().score?.tracks[0]?.isMuted).toBe(true);

    store.toggleTrackSolo(1);
    expect(engine.setTrackSolo).toHaveBeenLastCalledWith(1, true);
    expect(usePlayerStore.getState().score?.tracks[1]?.isSolo).toBe(true);

    store.setTrackVolume(1, 1.25);
    expect(engine.setTrackVolume).toHaveBeenLastCalledWith(1, 1.25);
    expect(usePlayerStore.getState().score?.tracks[1]?.volume).toBe(1.25);
  });
});
