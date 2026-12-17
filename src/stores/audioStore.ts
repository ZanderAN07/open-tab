import { orderedPoints } from '@/utils/syncMap';
import type { SyncPoint } from '@/types/music';
import { isElectric, initialBackingVolume, rememberSound, restoreSound } from '@/engines/songSound';
import { create } from 'zustand';
import { getTonePreset, sanitizeToneConfig } from '@/engines/guitarToneChain';
import {
  BUILTIN_SOUNDFONT_PRESETS,
  audioAssetDb,
  fetchAndCacheSoundFontPreset,
  loadSoundFontManifest,
} from '@/services/audioAssetDb';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import type {
  AudioSourceMode,
  BoundBackingTrackMeta,
  GuitarToneConfig,
  SoundFontPresetId,
  SoundFontProfile,
  TonePresetId,
  VibratoPresetId,
} from '@/types/music';
import {
  clampSyncOffsetMs,
  validateAudioFile,
  validateSoundFontFile,
} from '@/utils/audioValidation';

const BASE = import.meta.env.BASE_URL ?? '/';

interface AudioStoreState {
  isInitialized: boolean;
  soundFonts: SoundFontProfile[];
  activeSoundFontId: SoundFontPresetId;
  isSwitchingSoundFont: boolean;
  soundFontDownloadPercent: number;
  soundFontError: string | null;

  vibratoPreset: VibratoPresetId;
  toneConfig: GuitarToneConfig;
  isToneChainAttached: boolean;

  audioSourceMode: AudioSourceMode;
  activeTabId: string | null;
  hasEmbeddedBackingTrack: boolean;
  boundBackingTrack: BoundBackingTrackMeta | null;
  boundTrackCount: number;
  syncOffsetMs: number;
  syncSave: 'idle' | 'saving' | 'saved' | 'error';
  autoLevel: boolean;
  setAutoLevel: (enabled: boolean) => void;
  setSyncPoints: (points: SyncPoint[]) => void;
  backingVolume: number;
  setBackingVolume: (volume: number) => void;
  mixBalance: number;
  isLoadingBackingTrack: boolean;
  backingTrackError: string | null;

  initAudioStore: () => Promise<void>;
  selectSoundFont: (id: SoundFontPresetId) => Promise<boolean>;
  importCustomSoundFont: (file: File) => Promise<{ ok: boolean; error?: string; name?: string }>;
  deleteCustomSoundFont: (id: string) => Promise<void>;
  clearCachedPreset: (id: SoundFontPresetId) => Promise<void>;

  setVibratoPreset: (preset: VibratoPresetId) => void;
  selectTonePreset: (presetId: TonePresetId, trackIndex?: number) => void;
  updateToneConfig: (patch: Partial<Omit<GuitarToneConfig, 'presetId'>>) => void;
  setToneChainAttached: (attached: boolean) => void;

  syncActiveTabAudio: (tabId: string, hasEmbeddedBackingTrack: boolean) => Promise<void>;
  setAudioSourceMode: (mode: AudioSourceMode) => void;
  bindLocalBackingTrack: (
    tabId: string,
    file: File,
  ) => Promise<{ ok: boolean; error?: string; fileName?: string }>;
  removeBoundBackingTrack: (tabId: string) => Promise<void>;
  setSyncOffsetMs: (offsetMs: number) => void;
  nudgeSyncOffsetMs: (deltaMs: number) => void;
  setMixBalance: (balance: number) => void;
  loadOriginalAudioDemo: () => Promise<{ ok: boolean; error?: string }>;
  clearErrors: () => void;
}

let activeBlobUrl: string | null = null;

function revokeActiveBlobUrl(): void {
  if (activeBlobUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(activeBlobUrl);
    activeBlobUrl = null;
  }
}

function probeAudioDurationMs(blobUrl: string): Promise<number> {
  if (typeof Audio === 'undefined') return Promise.resolve(0);
  return new Promise<number>((resolve) => {
    const audio = new Audio();
    const timer = window.setTimeout(() => {
      cleanup();
      resolve(0);
    }, 3000);
    const cleanup = () => {
      window.clearTimeout(timer);
      audio.onloadedmetadata = null;
      audio.onerror = null;
      audio.src = '';
    };
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      const dur =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? Math.round(audio.duration * 1000)
          : 0;
      cleanup();
      resolve(dur);
    };
    audio.onerror = () => {
      cleanup();
      resolve(0);
    };
    audio.src = blobUrl;
  });
}

async function buildSoundFontList(): Promise<SoundFontProfile[]> {
  const [storedMeta, manifestPresets] = await Promise.all([
    audioAssetDb.listSoundFontMeta(),
    loadSoundFontManifest(),
  ]);
  const cachedIds = new Set(storedMeta.map((m) => m.id));

  const presets: SoundFontProfile[] = manifestPresets.map((p) => ({
    ...p,
    cached: p.id === 'practice' ? true : cachedIds.has(p.id),
  }));

  const customs: SoundFontProfile[] = storedMeta
    .filter((m) => m.source === 'custom')
    .sort((a, b) => b.addedAt - a.addedAt)
    .map((m) => ({
      id: m.id,
      name: m.name,
      shortName: m.name.slice(0, 22),
      description: `Custom local SoundFont (${m.fileName})`,
      license: 'User-Provided Local File',
      sizeBytes: m.sizeBytes,
      source: 'custom',
      cached: true,
      addedAt: m.addedAt,
    }));

  return [...presets, ...customs];
}

export const useAudioStore = create<AudioStoreState>((set, get) => ({
  isInitialized: false,
  syncSave: 'idle',
  autoLevel: (() => {
    try {
      return localStorage.getItem('opentab.autoLevel') !== 'off';
    } catch {
      return true;
    }
  })(),
  setAutoLevel: (autoLevel) => {
    set({ autoLevel });
    try {
      localStorage.setItem('opentab.autoLevel', autoLevel ? 'on' : 'off');
    } catch {
      /* session only */
    }
    usePlayerStore.getState().engine?.setAutoLevel(autoLevel);
  },
  setSyncPoints: (points) => {
    const { activeTabId, boundBackingTrack } = get();
    if (!activeTabId || boundBackingTrack?.tabId !== activeTabId) return;
    const syncPoints = orderedPoints(points);
    set({ boundBackingTrack: { ...boundBackingTrack, syncPoints }, syncSave: 'saving' });
    usePlayerStore.getState().engine?.setSyncPoints(syncPoints);
    void audioAssetDb.updateSyncPoints(activeTabId, syncPoints).then((ok) => {
      if (get().boundBackingTrack?.syncPoints === syncPoints)
        set({ syncSave: ok ? 'saved' : 'error' });
    });
  },
  soundFonts: [...BUILTIN_SOUNDFONT_PRESETS],
  activeSoundFontId: useUiStore.getState().preferences.soundFontId || 'practice',
  isSwitchingSoundFont: false,
  soundFontDownloadPercent: 0,
  soundFontError: null,

  vibratoPreset: useUiStore.getState().preferences.vibratoPreset || 'natural',
  toneConfig: {
    ...getTonePreset(useUiStore.getState().preferences.tonePreset || 'studio-clean').config,
  },
  isToneChainAttached: false,

  audioSourceMode: 'synth',
  activeTabId: null,
  hasEmbeddedBackingTrack: false,
  boundBackingTrack: null,
  boundTrackCount: 0,
  syncOffsetMs: 0,
  mixBalance: 0.5,
  isLoadingBackingTrack: false,
  backingTrackError: null,

  initAudioStore: async () => {
    const [list, allBound] = await Promise.all([
      buildSoundFontList(),
      audioAssetDb.listBackingTrackMeta(),
    ]);
    const preferredId = useUiStore.getState().preferences.soundFontId || 'practice';
    // Older installs persisted the implicit Lite default without a bank
    // selection. Keep explicitly cached choices, including Lite.
    const validPreferred = list.find((s) => s.id === preferredId && s.cached)?.id ?? 'practice';

    set({
      isInitialized: true,
      soundFonts: list,
      activeSoundFontId: validPreferred,
      boundTrackCount: allBound.length,
    });

    // If user previously chose Studio HQ or a custom SoundFont, auto-load it from local IndexedDB cache
    if (validPreferred !== 'practice') {
      const cached = await audioAssetDb.getSoundFont(validPreferred);
      if (cached && cached.data.byteLength > 1024) {
        const engine = usePlayerStore.getState().engine;
        engine?.loadSoundFont(new Uint8Array(cached.data), cached.source === 'preset');
      }
    }
  },

  selectSoundFont: async (id) => {
    const profile = get().soundFonts.find((s) => s.id === id);
    if (!profile) {
      set({ soundFontError: 'Selected SoundFont bank was not found.' });
      return false;
    }

    set({
      isSwitchingSoundFont: true,
      soundFontDownloadPercent: 0,
      soundFontError: null,
    });

    try {
      let bytes: Uint8Array;
      if (profile.source === 'custom') {
        const rec = await audioAssetDb.getSoundFont(id);
        if (!rec) {
          throw new Error('Custom SoundFont data is no longer available in local storage.');
        }
        bytes = new Uint8Array(rec.data);
        set({ soundFontDownloadPercent: 100 });
      } else {
        bytes = await fetchAndCacheSoundFontPreset(profile, (loaded, total) => {
          const pct = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
          set({ soundFontDownloadPercent: pct });
        });
      }

      const engine = usePlayerStore.getState().engine;
      engine?.loadSoundFont(bytes, profile.source === 'preset');

      useUiStore.getState().updatePreferences({ soundFontId: id });
      const refreshedList = await buildSoundFontList();
      set({
        activeSoundFontId: id,
        soundFonts: refreshedList,
        isSwitchingSoundFont: false,
        soundFontDownloadPercent: 100,
      });
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load SoundFont.';
      set({
        isSwitchingSoundFont: false,
        soundFontError: msg,
      });
      return false;
    }
  },

  importCustomSoundFont: async (file) => {
    const preCheck = validateSoundFontFile(file);
    if (!preCheck.valid) {
      set({ soundFontError: preCheck.error ?? 'Invalid SoundFont file.' });
      return { ok: false, error: preCheck.error };
    }

    set({ isSwitchingSoundFont: true, soundFontDownloadPercent: 15, soundFontError: null });
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const binCheck = validateSoundFontFile(file, bytes);
      if (!binCheck.valid) {
        set({
          isSwitchingSoundFont: false,
          soundFontError: binCheck.error ?? 'Invalid SoundFont.',
        });
        return { ok: false, error: binCheck.error };
      }

      const cleanName = file.name.replace(/\.(sf2|sf3)$/i, '').trim() || 'Custom SoundFont';
      const id = `custom-sf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await audioAssetDb.putSoundFont({
        id,
        name: cleanName,
        fileName: file.name,
        sizeBytes: buffer.byteLength,
        source: 'custom',
        addedAt: Date.now(),
        data: buffer,
      });

      const engine = usePlayerStore.getState().engine;
      engine?.loadSoundFont(bytes);

      useUiStore.getState().updatePreferences({ soundFontId: id });
      const refreshedList = await buildSoundFontList();
      set({
        soundFonts: refreshedList,
        activeSoundFontId: id,
        isSwitchingSoundFont: false,
        soundFontDownloadPercent: 100,
      });
      return { ok: true, name: cleanName };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to import SoundFont file.';
      set({ isSwitchingSoundFont: false, soundFontError: msg });
      return { ok: false, error: msg };
    }
  },

  deleteCustomSoundFont: async (id) => {
    await audioAssetDb.deleteSoundFont(id);
    const refreshedList = await buildSoundFontList();
    set({ soundFonts: refreshedList });
    if (get().activeSoundFontId === id) {
      await get().selectSoundFont('practice');
    }
  },

  clearCachedPreset: async (id) => {
    if (id === 'practice') return;
    await audioAssetDb.deleteSoundFont(id);
    const refreshedList = await buildSoundFontList();
    set({ soundFonts: refreshedList });
    if (get().activeSoundFontId === id) {
      await get().selectSoundFont('practice');
    }
  },

  setVibratoPreset: (preset) => {
    set({ vibratoPreset: preset });
    useUiStore.getState().updatePreferences({ vibratoPreset: preset });
    usePlayerStore.getState().engine?.setVibratoPreset(preset);
  },

  selectTonePreset: (presetId, trackIndex) => {
    const programs = { ...get().toneConfig.guitarPrograms };
    const target = usePlayerStore
      .getState()
      .score?.tracks.find((t) => t.index === trackIndex && isElectric(t));
    if (target) {
      const program = {
        'studio-clean': 27,
        'warm-tube': 26,
        'rock-cabinet': 29,
        lead: 30,
        'acoustic-room': null,
        bypass: null,
      }[presetId];
      if (program === null || program === target.instrumentProgram) delete programs[target.index];
      else programs[target.index] = program;
    }
    const changed =
      JSON.stringify(programs) !== JSON.stringify(get().toneConfig.guitarPrograms ?? {});
    const toneConfig = {
      ...getTonePreset(presetId).config,
      guitarPrograms: changed ? programs : get().toneConfig.guitarPrograms,
    };
    set({ toneConfig });
    rememberSound(get().activeTabId ?? '', get());
    usePlayerStore.getState().engine?.setToneConfig(toneConfig);
  },

  updateToneConfig: (patch) => {
    const prev = get().toneConfig;
    const next = sanitizeToneConfig({
      ...prev,
      ...patch,
      presetId: prev.presetId === 'bypass' ? 'studio-clean' : prev.presetId,
    });
    set({ toneConfig: next });
    rememberSound(get().activeTabId ?? '', get());
    usePlayerStore.getState().engine?.setToneConfig(next);
  },

  setToneChainAttached: (attached) => set({ isToneChainAttached: attached }),

  syncActiveTabAudio: async (tabId, hasEmbeddedBackingTrack) => {
    const engine = usePlayerStore.getState().engine;
    revokeActiveBlobUrl();
    engine?.setAutoLevel(get().autoLevel);
    engine?.setSyncPoints([]);
    const sound = restoreSound(tabId);
    engine?.setToneConfig(sound.toneConfig, true);
    engine?.setBackingVolume?.(sound.backingVolume);
    engine?.setMixBalance(sound.mixBalance);
    set({
      ...sound,
      activeTabId: tabId,
      syncSave: 'idle',
      hasEmbeddedBackingTrack,
      backingTrackError: null,
    });

    if (!tabId) {
      set({ boundBackingTrack: null, syncOffsetMs: 0, audioSourceMode: 'synth' });
      engine?.setExternalBackingTrack(null, 0);
      engine?.setAudioSourceMode('synth');
      return;
    }

    const stored = await audioAssetDb.getBackingTrack(tabId);
    if (get().activeTabId !== tabId) return;
    if (stored && stored.data.byteLength > 0) {
      const blob = new Blob([stored.data], { type: stored.mimeType });
      activeBlobUrl = URL.createObjectURL(blob);
      const { data: _d, ...meta } = stored;
      void _d;
      set({
        boundBackingTrack: meta,
        syncSave: 'idle',
        syncOffsetMs: stored.syncOffsetMs,
      });
      engine?.setSyncPoints(stored.syncPoints);
      engine?.setSyncOffsetMs(stored.syncOffsetMs);
      engine?.setExternalBackingTrack(activeBlobUrl, stored.durationMs);
      // Preserve current mode if already original/mix, otherwise stay synth until user toggles
      engine?.setAudioSourceMode(get().audioSourceMode);
      return;
    }

    // No local bound track for this tab
    const nextMode: AudioSourceMode =
      get().audioSourceMode === 'original' && hasEmbeddedBackingTrack ? 'original' : 'synth';
    set({
      boundBackingTrack: null,
      syncOffsetMs: 0,
      audioSourceMode: nextMode,
    });
    engine?.setSyncPoints([]);
    engine?.setSyncOffsetMs(0);
    engine?.setExternalBackingTrack(null, 0);
    engine?.setAudioSourceMode(nextMode);
  },

  setAudioSourceMode: (mode) => {
    const state = get();
    const hasOriginal = Boolean(state.boundBackingTrack || state.hasEmbeddedBackingTrack);
    const safeMode: AudioSourceMode =
      mode === 'synth'
        ? 'synth'
        : mode === 'mix'
          ? state.boundBackingTrack
            ? 'mix'
            : hasOriginal
              ? 'original'
              : 'synth'
          : hasOriginal
            ? 'original'
            : 'synth';

    set({ audioSourceMode: safeMode });
    const engine = usePlayerStore.getState().engine;
    engine?.setMixBalance(state.mixBalance);
    engine?.setAudioSourceMode(safeMode);
  },

  bindLocalBackingTrack: async (tabId, file) => {
    const pre = validateAudioFile(file);
    if (!pre.valid) {
      set({ backingTrackError: pre.error ?? 'Invalid audio file.' });
      return { ok: false, error: pre.error };
    }

    set({ isLoadingBackingTrack: true, backingTrackError: null });
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const bin = validateAudioFile(file, bytes);
      if (!bin.valid) {
        set({
          isLoadingBackingTrack: false,
          backingTrackError: bin.error ?? 'Invalid audio file.',
        });
        return { ok: false, error: bin.error };
      }

      const mimeType = bin.mimeType ?? 'audio/mpeg';
      const blob = new Blob([buffer], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      const durationMs = await probeAudioDurationMs(blobUrl);

      const record = {
        tabId,
        fileName: file.name,
        mimeType,
        fileSize: buffer.byteLength,
        durationMs,
        syncOffsetMs: 0,
        source: 'local' as const,
        addedAt: Date.now(),
        data: buffer,
      };
      const level = await initialBackingVolume(record.data, record.durationMs);
      await audioAssetDb.putBackingTrack(record);
      if (get().activeTabId !== tabId) {
        URL.revokeObjectURL(blobUrl);
        return { ok: false, error: 'The active song changed during import.' };
      }
      get().setBackingVolume(level);

      revokeActiveBlobUrl();
      activeBlobUrl = blobUrl;

      const allBound = await audioAssetDb.listBackingTrackMeta();
      const { data: _d, ...meta } = record;
      void _d;

      set({
        activeTabId: tabId,
        boundBackingTrack: meta,
        syncSave: 'idle',
        boundTrackCount: allBound.length,
        syncOffsetMs: 0,
        audioSourceMode: 'original',
        isLoadingBackingTrack: false,
      });

      const engine = usePlayerStore.getState().engine;
      engine?.setSyncPoints([]);
      engine?.setSyncOffsetMs(0);
      engine?.setExternalBackingTrack(blobUrl, durationMs);
      engine?.setAudioSourceMode('original');

      return { ok: true, fileName: file.name };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to attach audio file.';
      set({ isLoadingBackingTrack: false, backingTrackError: msg });
      return { ok: false, error: msg };
    }
  },

  removeBoundBackingTrack: async (tabId) => {
    await audioAssetDb.deleteBackingTrack(tabId);
    revokeActiveBlobUrl();
    const allBound = await audioAssetDb.listBackingTrackMeta();
    const nextMode: AudioSourceMode = get().hasEmbeddedBackingTrack
      ? get().audioSourceMode
      : 'synth';
    const safeMode: AudioSourceMode = nextMode === 'mix' ? 'synth' : nextMode;
    set({
      boundBackingTrack: null,
      boundTrackCount: allBound.length,
      syncOffsetMs: 0,
      audioSourceMode: safeMode,
    });
    const engine = usePlayerStore.getState().engine;
    engine?.setSyncPoints([]);
    engine?.setSyncOffsetMs(0);
    engine?.setExternalBackingTrack(null, 0);
    engine?.setAudioSourceMode(safeMode);
  },

  setSyncOffsetMs: (offsetMs) => {
    const clamped = clampSyncOffsetMs(offsetMs);
    set({ syncOffsetMs: clamped });
    usePlayerStore.getState().engine?.setSyncOffsetMs(clamped);
    const tabId = get().activeTabId;
    if (tabId && get().boundBackingTrack) {
      set((s) => ({
        boundBackingTrack: s.boundBackingTrack
          ? { ...s.boundBackingTrack, syncOffsetMs: clamped }
          : null,
      }));
      void audioAssetDb.updateSyncOffset(tabId, clamped);
    }
  },

  nudgeSyncOffsetMs: (deltaMs) => {
    get().setSyncOffsetMs(get().syncOffsetMs + deltaMs);
  },

  backingVolume: 1,
  setBackingVolume: (backingVolume) => {
    set({ backingVolume });
    rememberSound(get().activeTabId ?? '', get());
    usePlayerStore.getState().engine?.setBackingVolume?.(backingVolume);
  },
  setMixBalance: (balance) => {
    const clamped = Math.max(0, Math.min(1, balance));
    set({ mixBalance: clamped });
    rememberSound(get().activeTabId ?? '', get());
    usePlayerStore.getState().engine?.setMixBalance(clamped);
  },

  loadOriginalAudioDemo: async () => {
    set({ isLoadingBackingTrack: true, backingTrackError: null });
    try {
      const [gpRes, wavRes] = await Promise.all([
        fetch(`${BASE}audio/studio-demo-emerald-groove.gp`),
        fetch(`${BASE}audio/studio-demo-emerald-groove.wav`),
      ]);
      if (!gpRes.ok || !wavRes.ok) {
        throw new Error('Original Audio Demo assets could not be loaded.');
      }

      const [gpBuf, wavBuf] = await Promise.all([gpRes.arrayBuffer(), wavRes.arrayBuffer()]);
      const tabId = await useLibraryStore
        .getState()
        .saveGeneratedTab('Emerald Groove (Original Audio Demo).gp', new Uint8Array(gpBuf));
      if (!tabId) {
        throw new Error('Could not open demo tablature in player.');
      }

      const blob = new Blob([wavBuf], { type: 'audio/wav' });
      const blobUrl = URL.createObjectURL(blob);
      const durationMs = await probeAudioDurationMs(blobUrl);

      const record = {
        tabId,
        fileName: 'Emerald Groove Studio Backing (CC0).wav',
        mimeType: 'audio/wav',
        fileSize: wavBuf.byteLength,
        durationMs: durationMs || 17_150,
        syncOffsetMs: 0,
        source: 'demo' as const,
        addedAt: Date.now(),
        data: wavBuf,
      };
      const level = await initialBackingVolume(record.data, record.durationMs);
      await audioAssetDb.putBackingTrack(record);
      if (get().activeTabId !== tabId) {
        URL.revokeObjectURL(blobUrl);
        return { ok: false, error: 'The active song changed during import.' };
      }
      get().setBackingVolume(level);

      revokeActiveBlobUrl();
      activeBlobUrl = blobUrl;
      const allBound = await audioAssetDb.listBackingTrackMeta();
      const { data: _d, ...meta } = record;
      void _d;

      set({
        activeTabId: tabId,
        boundBackingTrack: meta,
        syncSave: 'idle',
        boundTrackCount: allBound.length,
        syncOffsetMs: 0,
        audioSourceMode: 'original',
        isLoadingBackingTrack: false,
      });

      const engine = usePlayerStore.getState().engine;
      engine?.setSyncPoints([]);
      engine?.setSyncOffsetMs(0);
      engine?.setExternalBackingTrack(blobUrl, record.durationMs);
      engine?.setAudioSourceMode('original');

      useUiStore.getState().setRoute('player');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load Original Audio Demo.';
      set({ isLoadingBackingTrack: false, backingTrackError: msg });
      return { ok: false, error: msg };
    }
  },

  clearErrors: () => set({ soundFontError: null, backingTrackError: null }),
}));
