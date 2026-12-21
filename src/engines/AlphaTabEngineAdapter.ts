import { syncMap } from '@/utils/syncMap';
import { analyzeScoreTrim } from './songSound';
import type { SyncPoint } from '@/types/music';
import { shapeGuitarMidi } from './guitarMidi';
import { extractTimeline } from './timeline';
import * as alphaTab from '@coderline/alphatab';
import { GuitarToneChain, getTonePreset } from '@/engines/guitarToneChain';
import type {
  MusicEngineAdapter,
  MusicEngineEventHandlers,
  MusicEngineMountOptions,
} from '@/engines/MusicEngineAdapter';
import { applyVibratoPresetToSettings, getVibratoPreset } from '@/engines/vibratoPresets';
import type {
  AudioSourceMode,
  FretboardNoteEvent,
  GuitarToneConfig,
  MeasureInfo,
  NotationLayoutMode,
  NotationTheme,
  PlaybackRange,
  PlaybackStatus,
  ScoreMetadata,
  StaveDisplayMode,
  TrackInfo,
  VibratoPresetId,
} from '@/types/music';
import { clampSyncOffsetMs } from '@/utils/audioValidation';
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
    const isPercussion = Boolean(
      firstStaff?.isPercussion || track.playbackInfo.primaryChannel === 9,
    );
    const tuningMidi = firstStaff ? [...firstStaff.stringTuning.tunings] : [];
    const capo = firstStaff?.capo ?? 0;
    const fallbackColor =
      FALLBACK_TRACK_COLORS[track.index % FALLBACK_TRACK_COLORS.length] ?? '#10b981';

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

  const hasEmbeddedBackingTrack = Boolean(
    score.backingTrack?.rawAudioFile && score.backingTrack.rawAudioFile.length > 0,
  );

  return {
    title: score.title?.trim() || 'Untitled Tab',
    subtitle: score.subTitle?.trim() || '',
    artist: score.artist?.trim() || 'Unknown Artist',
    album: score.album?.trim() || '',
    copyright: score.copyright?.trim() || '',
    tempo: score.tempo > 0 ? score.tempo : 120,
    hasEmbeddedBackingTrack,
    tracks,
    measures,
  };
}

interface PreservesPitchAudioElement extends HTMLAudioElement {
  mozPreservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
}

function setAudioPreservesPitch(audio: HTMLAudioElement): void {
  const ext = audio as PreservesPitchAudioElement;
  if ('preservesPitch' in ext) ext.preservesPitch = true;
  if ('mozPreservesPitch' in ext) ext.mozPreservesPitch = true;
  if ('webkitPreservesPitch' in ext) ext.webkitPreservesPitch = true;
}

function getDefaultStudioTrackGain(track: alphaTab.model.Track): number {
  const firstStaff = track.staves[0];
  const isPercussion = Boolean(firstStaff?.isPercussion || track.playbackInfo.primaryChannel === 9);
  const program = track.playbackInfo.program;
  // CC7, pan and velocities are already in the score MIDI. Apply a
  // supporting trim only to flat, full-volume arrangements.
  if (track.score.tracks.some((t) => t.playbackInfo.volume !== 15)) return 1;
  if (isPercussion) return 0.85;
  if (program >= 24 && program <= 31) return /rhythm|伴奏|节奏/i.test(track.name) ? 0.62 : 1;
  if (program >= 32 && program <= 39) return 0.88; // Bass: tight low end
  return 0.82; // Keys / strings / synth pads
}

function computeMixGains(
  masterVolume: number,
  mixBalance: number,
): { synth: number; original: number } {
  const b = clamp(mixBalance, 0, 1);
  const synthFactor = b === 1 ? 0 : Math.cos((b * Math.PI) / 2);
  const origFactor = Math.sin((b * Math.PI) / 2);
  return {
    synth: clamp(masterVolume * synthFactor, 0, 1.5),
    original: clamp(masterVolume * origFactor, 0, 1),
  };
}

function mapPlayerState(args: alphaTab.synth.PlayerStateChangedEventArgs): PlaybackStatus {
  if (args.state === alphaTab.synth.PlayerState.Playing) {
    return 'playing';
  }
  return args.stopped ? 'stopped' : 'paused';
}

const NOOP_SCROLL_HANDLER: alphaTab.IScrollHandler = {
  forceScrollTo() {},
  onBeatCursorUpdating() {},
};

export class AlphaTabEngineAdapter implements MusicEngineAdapter {
  private api: alphaTab.AlphaTabApi | null = null;
  private handlers: MusicEngineEventHandlers = {};
  private measures: MeasureInfo[] = [];
  private unsubscribers: Array<() => void> = [];
  private currentTheme: NotationTheme = 'dark';
  private currentStaveMode: StaveDisplayMode = 'scoreTab';
  private currentLayoutMode: NotationLayoutMode = 'page';
  private currentStretchForce = 1.0;
  private notationVisualSync = true;
  private lastBeatIndex = 0;

  // Audio Engine Upgrade State (SoundFont hot-swap + Vibrato + Tone Chain + Original Audio Sync)
  private gmArticulations = true;
  private activeSoundFontBytes: Uint8Array | null = null;
  private vibratoPreset: VibratoPresetId = 'natural';
  private toneConfig: GuitarToneConfig = { ...getTonePreset('studio-clean').config };
  private toneChain: GuitarToneChain | null = null;
  private hookedSynthOutputs = new WeakSet<object>();
  private audioSourceMode: AudioSourceMode = 'synth';
  private hasEmbeddedBackingTrack = false;
  private externalAudioUrl: string | null = null;
  private externalAudioDurationMs = 0;
  private externalAudioEl: HTMLAudioElement | null = null;
  private externalRafId: number | null = null;
  private syncOffsetMs = 0;
  private points: SyncPoint[] = [];
  private mapping = syncMap([], []);
  private trimDb = 0;
  private autoLevel = true;

  setAutoLevel(enabled: boolean) {
    this.autoLevel = enabled;
    this.toneChain?.setTrim(enabled ? this.trimDb : 0);
  }
  getBackingTimeMs() {
    const audio = this.externalAudioEl;
    return audio && !audio.seeking && this.audioSourceMode !== 'synth'
      ? Math.round(audio.currentTime * 1000)
      : null;
  }
  setSyncPoints(points: SyncPoint[]) {
    this.points = points;
    this.setSyncOffsetMs(this.syncOffsetMs);
  }
  private rebuildMap() {
    const timeline = this.points.length ? this.getTrackTimeline(0) : null;
    this.mapping = syncMap(
      this.points,
      timeline ? this.measures.map((m) => timeline.timeAt(m.startTick)) : [],
      this.syncOffsetMs,
    );
  }
  private mediaRate(audio: HTMLAudioElement, ms = this.lastScoreTimeMs) {
    const rate = clamp(this.playbackSpeed * this.mapping.rateAt(ms), 0.0625, 16);
    if (Math.abs(audio.playbackRate - rate) > 1e-6) audio.playbackRate = rate;
  }
  private mediaSeconds(ms: number) {
    return this.mapping.toAudio(ms) / 1000;
  }
  private resumeAfterSourceChange = false;
  private backingVolume = 1;
  private startMixOnAudio = false;
  private mixBalance = 0.5;
  private masterVolume = 1.0;
  private playbackSpeed = 1.0;
  private lastScoreTimeMs = 0;
  private lastEndTimeMs = 0;
  private hasSyncPoints = false;

  // alphaTab uses speed-adjusted elapsed milliseconds. With authored sync
  // points it performs the conversion to native media time itself.
  private get externalTimeScale(): number {
    return this.hasSyncPoints ? 1 : (this.api?.playbackSpeed ?? this.playbackSpeed);
  }

  private lastKnownTick = 0;
  private pendingRestoreTick: number | null = null;
  private userTrackGainOverrides = new Map<number, number>();

  private stopExternalRaf(): void {
    if (this.externalRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.externalRafId);
      this.externalRafId = null;
    }
  }

  private destroyExternalAudioElement(): void {
    this.stopExternalRaf();
    if (this.externalAudioEl) {
      try {
        this.externalAudioEl.pause();
        this.externalAudioEl.removeAttribute('src');
        this.externalAudioEl.load();
      } catch {
        // Ignore teardown errors
      }
      this.externalAudioEl = null;
    }
  }

  private ensureExternalAudioElement(): HTMLAudioElement | null {
    if (!this.externalAudioUrl || typeof Audio === 'undefined') return null;
    if (!this.externalAudioEl) {
      const audio = new Audio();
      audio.preload = 'auto';
      setAudioPreservesPitch(audio);
      audio.src = this.externalAudioUrl;
      audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          this.externalAudioDurationMs = Math.round(audio.duration * 1000);
        }
      });
      audio.addEventListener('ended', () => {
        if (audio !== this.externalAudioEl || this.audioSourceMode !== 'original') return;
        this.stopExternalRaf();
        // The media element can end between animation frames. Deliver its final
        // position so alphaTab can emit playerFinished and count the last rep.
        const finalMs = this.mapping.toScore(audio.currentTime * 1000);
        this.getExternalMediaOutput()?.updatePosition(finalMs / this.externalTimeScale);
        if (this.api?.isLooping) {
          if (audio.ended) this.restart();
          void audio.play().catch(() => undefined);
          this.startExternalPositionPump();
        } else if (audio.ended) {
          this.api?.pause();
        }
      });
      this.externalAudioEl = audio;
    } else if (this.externalAudioEl.src !== this.externalAudioUrl) {
      this.externalAudioEl.pause();
      this.externalAudioEl.src = this.externalAudioUrl;
      setAudioPreservesPitch(this.externalAudioEl);
      this.externalAudioEl.load();
    }
    return this.externalAudioEl;
  }

  private getExternalMediaOutput(): alphaTab.synth.IExternalMediaSynthOutput | null {
    const out = this.api?.player?.output;
    if (out && 'updatePosition' in out && 'handler' in out) {
      return out as alphaTab.synth.IExternalMediaSynthOutput;
    }
    return null;
  }

  private startExternalPositionPump(): void {
    this.stopExternalRaf();
    const tick = () => {
      const audio = this.externalAudioEl;
      const extOut = this.getExternalMediaOutput();
      if (!audio || !extOut || audio.paused || this.audioSourceMode !== 'original') {
        this.externalRafId = null;
        return;
      }
      const scoreTimeMs = this.mapping.toScore(audio.currentTime * 1000);
      this.mediaRate(audio, scoreTimeMs);
      // A loop wrap may synchronously pause for a trainer rest.
      this.externalRafId = window.requestAnimationFrame(tick);
      extOut.updatePosition(scoreTimeMs / this.externalTimeScale);
    };
    if (typeof window !== 'undefined') {
      this.externalRafId = window.requestAnimationFrame(tick);
    }
  }

  private attachExternalMediaHandler(): void {
    const extOut = this.getExternalMediaOutput();
    if (!extOut) return;

    const handler = {} as alphaTab.synth.IExternalMediaHandler;
    Object.defineProperties(handler, {
      backingTrackDuration: {
        get: () => {
          const audioDur =
            this.externalAudioEl && Number.isFinite(this.externalAudioEl.duration)
              ? this.externalAudioEl.duration * 1000
              : this.externalAudioDurationMs;
          return Math.max(this.mapping.toScore(audioDur), this.lastEndTimeMs, 1000);
        },
      },
      playbackRate: {
        get: () => this.playbackSpeed,
        set: (value: number) => {
          const rate = clampSpeed(value);
          this.playbackSpeed = rate;
          const audio = this.ensureExternalAudioElement();
          if (audio) {
            setAudioPreservesPitch(audio);
            this.mediaRate(audio);
          }
        },
      },
      masterVolume: {
        get: () => this.masterVolume,
        set: (value: number) => {
          this.masterVolume = clamp(value, 0, 1.5);
          if (this.externalAudioEl) {
            this.externalAudioEl.volume = clamp(this.masterVolume * this.backingVolume, 0, 1);
          }
        },
      },
    });
    let seekVersion = 0;
    handler.seekTo = (timeMs: number) => {
      const audio = this.ensureExternalAudioElement();
      if (!audio) return;
      const targetSec = this.mediaSeconds(timeMs * this.externalTimeScale);
      // A trainer rest can issue a wrap, cursor snap and restart in the
      // same turn. Only send the final seek to the media decoder.
      const version = ++seekVersion;
      queueMicrotask(() => {
        if (version !== seekVersion || audio !== this.externalAudioEl || extOut.handler !== handler)
          return;
        this.mediaRate(audio, this.mapping.toScore(targetSec * 1000));
        if (Math.abs(audio.currentTime - targetSec) > 0.002) audio.currentTime = targetSec;
      });
    };
    handler.play = () => {
      const audio = this.ensureExternalAudioElement();
      if (!audio) return;
      setAudioPreservesPitch(audio);
      this.mediaRate(audio);
      audio.volume = clamp(this.masterVolume * this.backingVolume, 0, 1);
      void audio.play().catch(() => undefined);
      this.startExternalPositionPump();
    };
    handler.pause = () => {
      if (this.audioSourceMode !== 'original') return;
      this.stopExternalRaf();
      this.externalAudioEl?.pause();
    };

    extOut.handler = handler;
  }

  private applyEffectiveVolumes(): void {
    if (!this.api) return;
    if (this.audioSourceMode === 'mix' && this.externalAudioUrl) {
      const gains = computeMixGains(this.masterVolume, this.mixBalance);
      this.api.masterVolume = gains.synth;
      if (this.externalAudioEl) {
        this.externalAudioEl.volume = gains.original * this.backingVolume;
      }
      return;
    }

    if (this.audioSourceMode === 'original' && this.externalAudioUrl) {
      if (this.externalAudioEl) {
        this.externalAudioEl.volume = clamp(this.masterVolume * this.backingVolume, 0, 1);
      }
      this.api.masterVolume = clamp(this.masterVolume, 0, 1);
      return;
    }

    this.api.masterVolume = clamp(this.masterVolume, 0, 1.5);
  }

  private applyStudioTrackBalance(): void {
    if (!this.api?.score) return;
    if (this.api.actualPlayerMode !== alphaTab.PlayerMode.EnabledSynthesizer) return;
    for (const track of this.api.score.tracks) {
      const base = getDefaultStudioTrackGain(track);
      const userScale = this.userTrackGainOverrides.get(track.index) ?? 1.0;
      this.api.changeTrackVolume([track], clamp(base * userScale, 0, 2));
    }
  }

  private get ensemble() {
    return (
      this.api?.score?.tracks.some(
        (t) =>
          t.staves[0]?.isPercussion || t.playbackInfo.program < 24 || t.playbackInfo.program > 31,
      ) ?? false
    );
  }

  private routeNodeThroughToneChain(ctx: AudioContext, sourceNode: AudioNode): void {
    try {
      if (!this.toneChain || this.toneChain.context !== ctx) {
        this.toneChain?.dispose();
        this.toneChain = new GuitarToneChain(ctx, this.toneConfig);
      }
      this.toneChain.applyConfig(this.toneConfig, this.ensemble);
      this.setAutoLevel(this.autoLevel);
      sourceNode.disconnect();
      sourceNode.connect(this.toneChain.inputNode);
      this.handlers.onToneChainStateChanged?.(true);
    } catch {
      // Safe fallback: ensure audio continues directly to destination if routing fails
      try {
        sourceNode.connect(ctx.destination);
      } catch {
        // Ignore
      }
      this.handlers.onToneChainStateChanged?.(false);
    }
  }

  private attachToneChainToSynthOutput(): void {
    const out = this.api?.player?.output as
      | (alphaTab.synth.ISynthOutput & {
          context?: AudioContext | null;
          _worklet?: AudioNode | null;
          _audioNode?: AudioNode | null;
          _start?: (ctx: AudioContext, pendingEvents: unknown[]) => Promise<void>;
          play?: () => void;
        })
      | undefined;

    if (!out || typeof out !== 'object') return;
    if (this.api?.actualPlayerMode !== alphaTab.PlayerMode.EnabledSynthesizer) return;

    if (!this.hookedSynthOutputs.has(out)) {
      this.hookedSynthOutputs.add(out);

      // Modern AudioWorklet path
      if (typeof out._start === 'function') {
        const origStart = out._start.bind(out);
        out._start = async (ctx: AudioContext, pendingEvents: unknown[]) => {
          await origStart(ctx, pendingEvents);
          if (out._worklet && ctx) {
            this.routeNodeThroughToneChain(ctx, out._worklet);
          }
        };
      } else if (typeof out.play === 'function') {
        // Legacy ScriptProcessor fallback path
        const origPlay = out.play.bind(out);
        out.play = () => {
          origPlay();
          if (out._audioNode && out.context) {
            this.routeNodeThroughToneChain(out.context, out._audioNode);
          }
        };
      }
    }

    // If an active audio node is already running, route it immediately
    if (out._worklet && out.context) {
      this.routeNodeThroughToneChain(out.context, out._worklet);
    } else if (out._audioNode && out.context) {
      this.routeNodeThroughToneChain(out.context, out._audioNode);
    }
  }

  private syncPlayerMode(): void {
    if (!this.api) return;

    const wantsExternal = this.audioSourceMode === 'original' && Boolean(this.externalAudioUrl);
    const wantsEmbedded =
      this.audioSourceMode === 'original' && !this.externalAudioUrl && this.hasEmbeddedBackingTrack;

    const targetMode = wantsExternal
      ? alphaTab.PlayerMode.EnabledExternalMedia
      : wantsEmbedded
        ? alphaTab.PlayerMode.EnabledBackingTrack
        : alphaTab.PlayerMode.EnabledSynthesizer;

    const wasPlaying = this.api.playerState === alphaTab.synth.PlayerState.Playing;
    const savedTick = this.lastKnownTick;

    const changingMode = this.api.settings.player.playerMode !== targetMode;
    if (changingMode) {
      this.handlers.onPlayerLoading?.();
      this.resumeAfterSourceChange = wasPlaying || this.resumeAfterSourceChange;
      this.stopExternalRaf();
      this.externalAudioEl?.pause();
      try {
        this.api.pause();
      } catch {
        // Ignore if not playing
      }
      this.pendingRestoreTick = savedTick;
      this.api.settings.player.playerMode = targetMode;
      this.api.updateSettings();
    }

    if (targetMode === alphaTab.PlayerMode.EnabledExternalMedia) {
      const audio = this.ensureExternalAudioElement();
      if (audio) {
        setAudioPreservesPitch(audio);
        this.mediaRate(audio);
        audio.volume = clamp(this.masterVolume * this.backingVolume, 0, 1);
      }
      this.attachExternalMediaHandler();
    } else if (targetMode === alphaTab.PlayerMode.EnabledSynthesizer) {
      if (this.audioSourceMode !== 'mix') {
        this.externalAudioEl?.pause();
      } else {
        this.ensureExternalAudioElement();
      }
      // If user had hot-swapped a custom/HQ SoundFont, re-apply it to the freshly created worker synth
      if (changingMode && this.activeSoundFontBytes) {
        this.api.loadSoundFont(this.activeSoundFontBytes, false);
      }
    }

    this.applyEffectiveVolumes();
    this.api.playbackSpeed = clampSpeed(this.playbackSpeed);

    if (
      !changingMode &&
      wasPlaying &&
      targetMode === alphaTab.PlayerMode.EnabledSynthesizer &&
      this.audioSourceMode === 'mix'
    ) {
      const audio = this.ensureExternalAudioElement();
      if (audio) {
        audio.currentTime = this.mediaSeconds(this.lastScoreTimeMs);
        this.mediaRate(audio);
        void audio.play().catch(() => undefined);
      }
    }
  }

  mount(options: MusicEngineMountOptions): void {
    this.dispose();
    this.handlers = options.handlers;
    this.currentTheme = options.theme;
    this.currentStaveMode = options.staveMode;
    this.currentLayoutMode = options.layoutMode;
    this.currentStretchForce = options.stretchForce;
    this.vibratoPreset = options.vibratoPreset ?? 'natural';
    this.toneConfig = options.toneConfig
      ? { ...options.toneConfig }
      : { ...getTonePreset('studio-clean').config };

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

    settings.player.playerMode = alphaTab.PlayerMode.EnabledSynthesizer;
    settings.player.enableCursor = true;
    settings.player.enableAnimatedBeatCursor = true;
    settings.player.enableElementHighlighting = true;
    settings.player.enableUserInteraction = true;
    settings.player.soundFont = `${baseUrl}audio/practice.sf3`;
    settings.player.scrollElement = options.scrollElement;
    settings.player.scrollMode = alphaTab.ScrollMode.Continuous;
    settings.player.scrollOffsetY = -28;
    // Calibrate realistic guitarist vibrato instead of alphaTab's aggressive organ-like defaults
    applyVibratoPresetToSettings(settings.player.vibrato, this.vibratoPreset);

    const api = new alphaTab.AlphaTabApi(options.container, settings);
    this.api = api;

    let wrapping = false;
    this.unsubscribers.push(
      api.midiLoad.on((file) => {
        const guitars = new Map<number, ReturnType<typeof extractTimeline>>();
        for (const track of api.score?.tracks ?? []) {
          const { program, primaryChannel } = track.playbackInfo;
          if (primaryChannel === 9 || track.staves[0]?.isPercussion || program < 24 || program > 31)
            continue;
          const timeline = this.getTrackTimeline(track.index);
          if (timeline) guitars.set(track.index, timeline);
        }
        shapeGuitarMidi(
          file,
          guitars,
          this.toneConfig.guitarPrograms,
          getVibratoPreset(this.vibratoPreset).settings,
          this.gmArticulations,
        );
      }),
      api.playerFinished.on(() => {
        wrapping = api.isLooping;
        if (!wrapping) this.handlers.onSongEnded?.();
      }),
      api.scoreLoaded.on((score) => {
        wrapping = false;
        this.timelines.clear();
        this.resumeAfterSourceChange = false;
        this.pendingRestoreTick = null;
        this.hasSyncPoints = score.masterBars.some((bar) => Boolean(bar.syncPoints?.length));
        const mapped = mapAlphaTabScore(score);
        this.measures = mapped.measures;
        this.points = [];
        this.mapping = syncMap([], []);
        this.trimDb = analyzeScoreTrim(score);
        this.setAutoLevel(this.autoLevel);
        this.hasEmbeddedBackingTrack = mapped.hasEmbeddedBackingTrack;
        this.lastBeatIndex = 0;
        this.lastScoreTimeMs = 0;
        this.lastKnownTick = 0;
        this.userTrackGainOverrides.clear();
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
        this.rebuildMap();
        if (api.actualPlayerMode === alphaTab.PlayerMode.EnabledExternalMedia) {
          this.attachExternalMediaHandler();
        } else if (api.actualPlayerMode === alphaTab.PlayerMode.EnabledSynthesizer) {
          this.applyStudioTrackBalance();
          this.attachToneChainToSynthOutput();
        }
        this.applyEffectiveVolumes();
        api.playbackSpeed = clampSpeed(this.playbackSpeed);
        const restore = this.pendingRestoreTick;
        this.pendingRestoreTick = null;
        this.handlers.onPlayerReady?.();
        if (restore !== null && restore > 0) {
          try {
            api.tickPosition = restore;
          } catch {
            // Ignore restore tick errors if score changed
          }
        }
        if (this.resumeAfterSourceChange) {
          this.resumeAfterSourceChange = false;
          api.play();
        }
      }),
    );

    this.unsubscribers.push(
      api.playerStateChanged.on((args) => {
        const status = mapPlayerState(args);
        this.startMixOnAudio = false;
        if (this.audioSourceMode === 'mix' && this.externalAudioUrl) {
          const audio = this.ensureExternalAudioElement();
          if (audio) {
            if (status === 'playing') {
              setAudioPreservesPitch(audio);
              this.mediaRate(audio);
              this.applyEffectiveVolumes();
              audio.currentTime = this.mediaSeconds(this.lastScoreTimeMs);
              // The worker can report Playing before its first audio quantum.
              // Starting the backing here produces a double attack on cold starts.
              this.startMixOnAudio = true;
            } else {
              audio.pause();
              if (status === 'stopped') {
                audio.currentTime = this.mediaSeconds(0);
              }
            }
          }
        } else if (this.audioSourceMode === 'original' && status !== 'playing') {
          this.stopExternalRaf();
          this.externalAudioEl?.pause();
        }
        this.handlers.onPlayerStateChanged?.(status);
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
        const wrapped = wrapping && args.isSeek;
        if (wrapped) wrapping = false;
        const speed = api.playbackSpeed;
        this.lastScoreTimeMs = args.currentTime * speed;
        this.lastEndTimeMs = args.endTime * speed;
        this.lastKnownTick = args.currentTick;

        const audio = this.externalAudioEl;
        if (this.audioSourceMode === 'mix' && audio) {
          this.mediaRate(audio);
          const target = this.mediaSeconds(this.lastScoreTimeMs);
          const starting =
            this.startMixOnAudio &&
            !args.isSeek &&
            api.playerState === alphaTab.synth.PlayerState.Playing;
          const drift = Math.abs(audio.currentTime - target);
          if (
            (args.isSeek && drift > 0.002) ||
            (!audio.seeking && (starting || !audio.paused) && drift > 0.055 * speed)
          ) {
            audio.currentTime = target;
          }
          if (
            starting ||
            (wrapped && audio.paused && api.playerState === alphaTab.synth.PlayerState.Playing)
          ) {
            this.startMixOnAudio = false;
            void audio.play().catch(() => undefined);
          }
        }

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
        // Let alphaTab finish the seek to A before changing tempo or pausing.
        if (wrapped) {
          queueMicrotask(() => {
            if (this.api === api) this.handlers.onLoopWrapped?.();
          });
        }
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
    this.stopExternalRaf();
    if (this.externalAudioEl) {
      this.externalAudioEl.pause();
      try {
        this.externalAudioEl.currentTime = this.mediaSeconds(0);
      } catch {
        // Ignore before metadata loads
      }
    }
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

  private readonly timelines = new Map<number, ReturnType<typeof extractTimeline>>();
  private timelineCache: alphaTab.AlphaTabApi['tickCache'] = null;

  getTrackTimeline(index: number) {
    const api = this.api;
    if (!api?.score) return null;
    if (this.timelineCache !== api.tickCache) {
      this.timelines.clear();
      this.timelineCache = api.tickCache;
    }
    const cached = this.timelines.get(index);
    if (cached) return cached;
    const timeline = extractTimeline(api.score, index, api.tickCache);
    this.timelines.set(index, timeline);
    return timeline;
  }

  seekToTick(tick: number): void {
    if (!this.api) return;
    this.api.tickPosition = Math.max(0, Math.round(tick));
  }

  setPlaybackSpeed(speed: number): void {
    const rate = clampSpeed(speed);
    this.playbackSpeed = rate;
    if (this.api) {
      this.api.playbackSpeed = rate;
    }
    if (this.externalAudioEl) {
      setAudioPreservesPitch(this.externalAudioEl);
      this.mediaRate(this.externalAudioEl);
    }
  }

  setMasterVolume(volume: number): void {
    this.masterVolume = clamp(volume, 0, 1.5);
    this.applyEffectiveVolumes();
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
    const userScale = clamp(volume, 0, 2);
    this.userTrackGainOverrides.set(trackIndex, userScale);
    const base = getDefaultStudioTrackGain(track);
    this.api.changeTrackVolume([track], clamp(base * userScale, 0, 2));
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

  setNotationVisualSync(enabled: boolean): void {
    if (this.notationVisualSync === enabled) return;
    this.notationVisualSync = enabled;
    if (!this.api) return;
    // Skip hidden SVG highlight mutations and auto-scroll while Stage Canvas
    // is covering the viewport without touching the audio worker or playback.
    this.api.settings.player.enableElementHighlighting = enabled;
    this.api.customScrollHandler = enabled ? undefined : NOOP_SCROLL_HANDLER;
    if (enabled && this.api.score) {
      try {
        this.api.scrollToCursor();
      } catch {
        // Ignore if bounds lookup is not ready yet
      }
    }
  }

  loadSoundFont(bytes: Uint8Array, gmArticulations = false): void {
    const regenerate = this.gmArticulations !== gmArticulations;
    this.gmArticulations = gmArticulations;
    this.activeSoundFontBytes = bytes;
    if (!this.api) return;
    if (this.api.actualPlayerMode !== alphaTab.PlayerMode.EnabledSynthesizer) {
      // Stored in activeSoundFontBytes; will apply automatically when returning to Synth/Mix
      return;
    }
    this.refreshPlayback(() => {
      if (regenerate && this.api?.score) {
        // A partial custom bank may lack GM mute and harmonic programs.
        // Clear first to prevent the old bank reporting a premature ready.
        this.api.resetSoundFonts();
        this.api.loadMidiForScore();
      }
      this.api?.loadSoundFont(bytes, false);
    });
  }

  // The worker will restore the loop and position when its new MIDI or
  // samples are actually ready, regardless of bank size or device speed.
  private refreshPlayback(load: () => void) {
    const api = this.api;
    if (!api) return;
    if (api.score) {
      this.pendingRestoreTick ??= this.lastKnownTick;
      if (api.playerState === alphaTab.synth.PlayerState.Playing) {
        this.resumeAfterSourceChange = true;
        api.pause();
      }
    }
    load();
  }

  setVibratoPreset(preset: VibratoPresetId): void {
    this.vibratoPreset = preset;
    if (!this.api) return;
    applyVibratoPresetToSettings(this.api.settings.player.vibrato, preset);
    this.api.updateSettings();

    if (this.api.score && this.api.actualPlayerMode === alphaTab.PlayerMode.EnabledSynthesizer)
      this.refreshPlayback(() => this.api?.loadMidiForScore());
  }

  setToneConfig(config: GuitarToneConfig, restore = false): void {
    const changed = this.toneConfig.guitarPrograms !== config.guitarPrograms;
    this.toneConfig = { ...config };
    this.toneChain?.applyConfig(this.toneConfig, this.ensemble);
    if (
      changed &&
      !restore &&
      this.api?.score &&
      this.api.actualPlayerMode === alphaTab.PlayerMode.EnabledSynthesizer
    )
      this.refreshPlayback(() => this.api?.loadMidiForScore());
  }

  setAudioSourceMode(mode: AudioSourceMode): void {
    this.startMixOnAudio = false;
    this.audioSourceMode = mode;
    this.syncPlayerMode();
  }

  setExternalBackingTrack(blobUrl: string | null, durationMs: number): void {
    this.externalAudioUrl = blobUrl;
    this.externalAudioDurationMs = Math.max(0, Math.round(durationMs));
    if (!blobUrl) {
      this.destroyExternalAudioElement();
      if (
        this.audioSourceMode === 'mix' ||
        (this.audioSourceMode === 'original' && !this.hasEmbeddedBackingTrack)
      ) {
        this.audioSourceMode = 'synth';
      }
    } else {
      this.ensureExternalAudioElement();
    }
    this.syncPlayerMode();
  }

  setSyncOffsetMs(offsetMs: number): void {
    this.syncOffsetMs = clampSyncOffsetMs(offsetMs);
    this.rebuildMap();
    if (
      this.externalAudioEl &&
      (this.audioSourceMode === 'original' || this.audioSourceMode === 'mix')
    ) {
      try {
        this.mediaRate(this.externalAudioEl);
        this.externalAudioEl.currentTime = this.mediaSeconds(this.lastScoreTimeMs);
      } catch {
        // Ignore before audio metadata loads
      }
    }
  }

  setBackingVolume(volume: number) {
    this.backingVolume = clamp(volume, 0, 1);
    this.applyEffectiveVolumes();
  }

  setMixBalance(balance: number): void {
    this.mixBalance = clamp(balance, 0, 1);
    this.applyEffectiveVolumes();
  }

  dispose(): void {
    this.timelines.clear();
    this.timelineCache = null;
    this.destroyExternalAudioElement();
    this.toneChain?.dispose();
    this.toneChain = null;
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
    this.activeSoundFontBytes = null;
    this.externalAudioUrl = null;
    this.userTrackGainOverrides.clear();
  }
}
