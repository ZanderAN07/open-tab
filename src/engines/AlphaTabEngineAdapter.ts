import * as alphaTab from '@coderline/alphatab';
import type {
  MusicEngineAdapter,
  MusicEngineEventHandlers,
  MusicEngineMountOptions,
} from '@/engines/MusicEngineAdapter';
import type {
  FretboardNoteEvent,
  MeasureInfo,
  NotationLayoutMode,
  NotationTheme,
  PlaybackRange,
  PlaybackStatus,
  ScoreMetadata,
  StaveDisplayMode,
  TrackInfo,
} from '@/types/music';
import {
  clamp,
  clampSpeed,
  clampZoom,
  findMeasureIndexForTick,
  formatTuningLabel,
  midiToNoteName,
} from '@/utils/musicMath';

const THEME_PALETTES: Record<
  NotationTheme,
  {
    mainGlyph: string;
    secondaryGlyph: string;
    staffLine: string;
    barSeparator: string;
    barNumber: string;
    scoreInfo: string;
  }
> = {
  dark: {
    mainGlyph: '#f4f4f5',
    secondaryGlyph: '#a1a1aa',
    staffLine: '#3f3f46',
    barSeparator: '#52525b',
    barNumber: '#34d399',
    scoreInfo: '#e4e4e7',
  },
  light: {
    mainGlyph: '#18181b',
    secondaryGlyph: '#52525b',
    staffLine: '#a1a1aa',
    barSeparator: '#71717a',
    barNumber: '#059669',
    scoreInfo: '#18181b',
  },
  paper: {
    mainGlyph: '#1c1917',
    secondaryGlyph: '#57534e',
    staffLine: '#a8a29e',
    barSeparator: '#78716c',
    barNumber: '#047857',
    scoreInfo: '#1c1917',
  },
};

const FALLBACK_TRACK_COLORS = [
  '#10b981',
  '#38bdf8',
  '#f59e0b',
  '#a78bfa',
  '#fb7185',
  '#2dd4bf',
] as const;

function applyThemeToResources(resources: alphaTab.RenderingResources, theme: NotationTheme): void {
  const palette = THEME_PALETTES[theme];
  const mainGlyph = alphaTab.model.Color.fromJson(palette.mainGlyph);
  const secondaryGlyph = alphaTab.model.Color.fromJson(palette.secondaryGlyph);
  const staffLine = alphaTab.model.Color.fromJson(palette.staffLine);
  const barSeparator = alphaTab.model.Color.fromJson(palette.barSeparator);
  const barNumber = alphaTab.model.Color.fromJson(palette.barNumber);
  const scoreInfo = alphaTab.model.Color.fromJson(palette.scoreInfo);

  if (mainGlyph) resources.mainGlyphColor = mainGlyph;
  if (secondaryGlyph) resources.secondaryGlyphColor = secondaryGlyph;
  if (staffLine) resources.staffLineColor = staffLine;
  if (barSeparator) resources.barSeparatorColor = barSeparator;
  if (barNumber) resources.barNumberColor = barNumber;
  if (scoreInfo) resources.scoreInfoColor = scoreInfo;
}

function mapStaveProfile(mode: StaveDisplayMode): alphaTab.StaveProfile {
  if (mode === 'tab') return alphaTab.StaveProfile.Tab;
  if (mode === 'score') return alphaTab.StaveProfile.Score;
  return alphaTab.StaveProfile.ScoreTab;
}

function mapLayoutMode(mode: NotationLayoutMode): alphaTab.LayoutMode {
  return mode === 'horizontal' ? alphaTab.LayoutMode.Horizontal : alphaTab.LayoutMode.Page;
}

function extractBeatNotes(beat: alphaTab.model.Beat | null): FretboardNoteEvent[] {
  if (!beat || beat.isRest) return [];
  const results: FretboardNoteEvent[] = [];
  for (const note of beat.notes) {
    if (note.isDead || note.fret < 0 || note.string <= 0) continue;
    const midi = note.realValue;
    results.push({
      stringNumber: note.string,
      fret: note.fret,
      midiNote: midi,
      noteName: midiToNoteName(midi),
    });
  }
  return results;
}

function mapAlphaTabScore(score: alphaTab.model.Score): ScoreMetadata {
  const measures: MeasureInfo[] = score.masterBars.map((mb) => {
    const duration = mb.calculateDuration();
    return {
      index: mb.index,
      number: mb.index + 1,
      startTick: mb.start,
      endTick: mb.start + duration,
      timeSignatureNumerator: mb.timeSignatureNumerator,
      timeSignatureDenominator: mb.timeSignatureDenominator,
    };
  });

  const tracks: TrackInfo[] = score.tracks.map((track) => {
    const firstStaff = track.staves[0];
    const isPercussion = Boolean(firstStaff?.isPercussion || track.playbackInfo.primaryChannel === 9);
    const tuningMidi = firstStaff ? [...firstStaff.stringTuning.tunings] : [];
    const capo = firstStaff?.capo ?? 0;
    const fallbackColor = FALLBACK_TRACK_COLORS[track.index % FALLBACK_TRACK_COLORS.length] ?? '#10b981';

    return {
      index: track.index,
      name: track.name?.trim() || `Track ${track.index + 1}`,
      shortName: track.shortName?.trim() || track.name?.trim() || `T${track.index + 1}`,
      isPercussion,
      instrumentProgram: track.playbackInfo.program,
      colorHex: fallbackColor,
      tuningMidi,
      tuningLabel: formatTuningLabel(tuningMidi, isPercussion),
      capo,
      volume: 1.0,
      transposeSemitones: 0,
      isMuted: Boolean(track.playbackInfo.isMute),
      isSolo: Boolean(track.playbackInfo.isSolo),
    };
  });

  return {
    title: score.title?.trim() || 'Untitled Tab',
    subtitle: score.subTitle?.trim() || '',
    artist: score.artist?.trim() || 'Unknown Artist',
    album: score.album?.trim() || '',
    copyright: score.copyright?.trim() || '',
    tempo: score.tempo > 0 ? score.tempo : 120,
    tracks,
    measures,
  };
}

function mapPlayerState(args: alphaTab.synth.PlayerStateChangedEventArgs): PlaybackStatus {
  if (args.state === alphaTab.synth.PlayerState.Playing) {
    return 'playing';
  }
  return args.stopped ? 'stopped' : 'paused';
}

export class AlphaTabEngineAdapter implements MusicEngineAdapter {
  private api: alphaTab.AlphaTabApi | null = null;
  private handlers: MusicEngineEventHandlers = {};
  private measures: MeasureInfo[] = [];
  private unsubscribers: Array<() => void> = [];
  private currentTheme: NotationTheme = 'dark';
  private currentStaveMode: StaveDisplayMode = 'scoreTab';
  private currentLayoutMode: NotationLayoutMode = 'page';
  private currentStretchForce = 1.0;
  private lastBeatIndex = 0;

  mount(options: MusicEngineMountOptions): void {
    this.dispose();
    this.handlers = options.handlers;
    this.currentTheme = options.theme;
    this.currentStaveMode = options.staveMode;
    this.currentLayoutMode = options.layoutMode;
    this.currentStretchForce = options.stretchForce;

    const baseUrl = import.meta.env.BASE_URL ?? '/';
    const settings = new alphaTab.Settings();
    settings.core.engine = 'svg';
    settings.core.fontDirectory = `${baseUrl}font/`;
    settings.core.useWorkers = true;
    settings.core.enableLazyLoading = false;

    settings.display.layoutMode = mapLayoutMode(options.layoutMode);
    settings.display.staveProfile = mapStaveProfile(options.staveMode);
    settings.display.scale = clampZoom(options.zoom);
    settings.display.stretchForce = clamp(options.stretchForce, 0.7, 1.5);
    applyThemeToResources(settings.display.resources, options.theme);

    settings.player.enablePlayer = true;
    settings.player.enableCursor = true;
    settings.player.enableAnimatedBeatCursor = true;
    settings.player.enableElementHighlighting = true;
    settings.player.enableUserInteraction = true;
    settings.player.soundFont = `${baseUrl}soundfont/sonivox.sf2`;
    settings.player.scrollElement = options.scrollElement;
    settings.player.scrollMode = alphaTab.ScrollMode.Continuous;
    settings.player.scrollOffsetY = -28;

    const api = new alphaTab.AlphaTabApi(options.container, settings);
    this.api = api;

    this.unsubscribers.push(
      api.scoreLoaded.on((score) => {
        const mapped = mapAlphaTabScore(score);
        this.measures = mapped.measures;
        this.lastBeatIndex = 0;
        const renderedIndices = api.tracks.map((t) => t.index);
        this.handlers.onScoreLoaded?.(mapped, renderedIndices.length > 0 ? renderedIndices : [0]);
      }),
    );

    this.unsubscribers.push(
      api.renderStarted.on(() => {
        this.handlers.onRenderStarted?.();
      }),
    );

    this.unsubscribers.push(
      api.renderFinished.on(() => {
        this.handlers.onRenderFinished?.();
      }),
    );

    this.unsubscribers.push(
      api.soundFontLoad.on((e) => {
        this.handlers.onSoundFontLoadProgress?.(e.loaded, e.total);
      }),
    );

    this.unsubscribers.push(
      api.soundFontLoaded.on(() => {
        this.handlers.onSoundFontLoaded?.();
      }),
    );

    this.unsubscribers.push(
      api.playerReady.on(() => {
        this.handlers.onPlayerReady?.();
      }),
    );

    this.unsubscribers.push(
      api.playerStateChanged.on((args) => {
        this.handlers.onPlayerStateChanged?.(mapPlayerState(args));
      }),
    );

    this.unsubscribers.push(
      api.playedBeatChanged.on((beat) => {
        this.lastBeatIndex = beat.index;
        const barIndex = beat.voice.bar.index;
        const trackIndex = beat.voice.bar.staff.track.index;
        const activeNotes = extractBeatNotes(beat);
        let next = beat.nextBeat;
        while (next && next.isRest && next.nextBeat) {
          next = next.nextBeat;
        }
        const upcomingNotes = extractBeatNotes(next);
        this.handlers.onBeatChanged?.({
          barIndex,
          beatIndex: beat.index,
          trackIndex,
          activeNotes,
          upcomingNotes,
        });
      }),
    );

    this.unsubscribers.push(
      api.playerPositionChanged.on((args) => {
        const currentBarIndex = findMeasureIndexForTick(this.measures, args.currentTick);
        this.handlers.onPositionChanged?.({
          currentTimeMs: args.currentTime,
          endTimeMs: args.endTime,
          currentTick: args.currentTick,
          endTick: args.endTick,
          originalTempo: args.originalTempo,
          modifiedTempo: args.modifiedTempo,
          currentBarIndex,
          currentBeatIndex: this.lastBeatIndex,
        });
      }),
    );

    this.unsubscribers.push(
      api.playbackRangeChanged.on((args) => {
        if (!args.playbackRange) {
          this.handlers.onPlaybackRangeChanged?.(null);
          return;
        }
        this.handlers.onPlaybackRangeChanged?.({
          startTick: args.playbackRange.startTick,
          endTick: args.playbackRange.endTick,
        });
      }),
    );

    this.unsubscribers.push(
      api.error.on((err) => {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'The tablature file could not be parsed or rendered.';
        this.handlers.onError?.({
          code: 'INVALID_FILE',
          message: 'Unable to parse tablature file.',
          details: message,
        });
      }),
    );
  }

  loadScore(data: Uint8Array, trackIndices?: number[]): void {
    if (!this.api) return;
    try {
      this.api.stop();
    } catch {
      // Ignore if player has not started yet
    }
    const accepted = this.api.load(data, trackIndices ?? [0]);
    if (!accepted) {
      this.handlers.onError?.({
        code: 'LOAD_FAILED',
        message: 'Could not load tablature data into the notation engine.',
      });
    }
  }

  play(): void {
    this.api?.play();
  }

  pause(): void {
    this.api?.pause();
  }

  playPause(): void {
    this.api?.playPause();
  }

  stop(): void {
    this.api?.stop();
  }

  restart(): void {
    if (!this.api) return;
    const range = this.api.playbackRange;
    if (range) {
      this.api.tickPosition = range.startTick;
    } else {
      this.api.timePosition = 0;
    }
  }

  seekToTime(timeMs: number): void {
    if (!this.api) return;
    this.api.timePosition = Math.max(0, Math.round(timeMs));
  }

  seekToTick(tick: number): void {
    if (!this.api) return;
    this.api.tickPosition = Math.max(0, Math.round(tick));
  }

  setPlaybackSpeed(speed: number): void {
    if (!this.api) return;
    this.api.playbackSpeed = clampSpeed(speed);
  }

  setMasterVolume(volume: number): void {
    if (!this.api) return;
    this.api.masterVolume = clamp(volume, 0, 1.5);
  }

  setLooping(enabled: boolean): void {
    if (!this.api) return;
    this.api.isLooping = enabled;
  }

  setPlaybackRange(range: PlaybackRange | null): void {
    if (!this.api) return;
    if (!range) {
      this.api.playbackRange = null;
      return;
    }
    const pbRange = new alphaTab.synth.PlaybackRange();
    pbRange.startTick = Math.max(0, Math.round(range.startTick));
    pbRange.endTick = Math.max(pbRange.startTick + 1, Math.round(range.endTick));
    this.api.playbackRange = pbRange;
  }

  setMetronomeVolume(volume: number): void {
    if (!this.api) return;
    this.api.metronomeVolume = clamp(volume, 0, 1);
  }

  setCountInVolume(volume: number): void {
    if (!this.api) return;
    this.api.countInVolume = clamp(volume, 0, 1);
  }

  renderTracks(trackIndices: number[]): void {
    if (!this.api?.score) return;
    const tracks = trackIndices
      .map((idx) => this.api?.score?.tracks[idx])
      .filter((t): t is alphaTab.model.Track => Boolean(t));
    if (tracks.length === 0) return;
    this.api.renderTracks(tracks);
  }

  setTrackVolume(trackIndex: number, volume: number): void {
    const track = this.api?.score?.tracks[trackIndex];
    if (!this.api || !track) return;
    this.api.changeTrackVolume([track], clamp(volume, 0, 2));
  }

  setTrackMute(trackIndex: number, muted: boolean): void {
    const track = this.api?.score?.tracks[trackIndex];
    if (!this.api || !track) return;
    this.api.changeTrackMute([track], muted);
  }

  setTrackSolo(trackIndex: number, solo: boolean): void {
    const track = this.api?.score?.tracks[trackIndex];
    if (!this.api || !track) return;
    this.api.changeTrackSolo([track], solo);
  }

  setTrackTranspose(trackIndex: number, semitones: number): void {
    const track = this.api?.score?.tracks[trackIndex];
    if (!this.api || !track) return;
    this.api.changeTrackTranspositionPitch([track], Math.round(clamp(semitones, -12, 12)));
  }

  setZoom(scale: number): void {
    if (!this.api) return;
    this.api.settings.display.scale = clampZoom(scale);
    this.api.updateSettings();
    if (this.api.score) {
      this.api.render();
    }
  }

  setTheme(theme: NotationTheme): void {
    if (!this.api || this.currentTheme === theme) return;
    this.currentTheme = theme;
    applyThemeToResources(this.api.settings.display.resources, theme);
    this.api.updateSettings();
    if (this.api.score) {
      this.api.render();
    }
  }

  setStaveMode(mode: StaveDisplayMode): void {
    if (!this.api || this.currentStaveMode === mode) return;
    this.currentStaveMode = mode;
    this.api.settings.display.staveProfile = mapStaveProfile(mode);
    this.api.updateSettings();
    if (this.api.score) {
      this.api.render();
    }
  }

  setLayoutMode(mode: NotationLayoutMode): void {
    if (!this.api || this.currentLayoutMode === mode) return;
    this.currentLayoutMode = mode;
    this.api.settings.display.layoutMode = mapLayoutMode(mode);
    this.api.updateSettings();
    if (this.api.score) {
      this.api.render();
    }
  }

  setStretchForce(force: number): void {
    const clamped = clamp(force, 0.7, 1.5);
    if (!this.api || Math.abs(this.currentStretchForce - clamped) < 0.01) return;
    this.currentStretchForce = clamped;
    this.api.settings.display.stretchForce = clamped;
    this.api.updateSettings();
    if (this.api.score) {
      this.api.render();
    }
  }

  dispose(): void {
    for (const unsub of this.unsubscribers) {
      try {
        unsub();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.unsubscribers = [];

    if (this.api) {
      try {
        this.api.stop();
      } catch {
        // Ignore stop errors during teardown
      }
      try {
        this.api.destroy();
      } catch {
        // Ignore destroy errors during teardown
      }
      this.api = null;
    }
    this.measures = [];
    this.lastBeatIndex = 0;
  }
}
