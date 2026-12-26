import { create } from 'zustand';
import type { NotationTheme } from '@/types/music';
import type {
  AccentColor,
  AppLanguage,
  AppRoute,
  AppTheme,
  FretboardLabelMode,
  NotationThemePreference,
  UserPreferences,
  WorkspacePreset,
} from '@/types/settings';
import { clamp, clampZoom } from '@/utils/musicMath';

const PREFS_STORAGE_KEY = 'opentab.preferences.v2';
const LAYOUT_STORAGE_KEY = 'opentab.layout.v2';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'error';
}

export type InspectorTab = 'lesson' | 'mixer' | 'practice' | 'info' | 'visuals' | 'audio';
export type MobileBookPane = 'score' | 'lesson' | 'outline';

export const DEFAULT_PREFERENCES: UserPreferences = {
  portraitMode: 'auto',
  language: 'en',
  theme: 'dark',
  notationTheme: 'match',
  accentColor: 'emerald',
  defaultWorkspace: 'studio',
  defaultPlaybackSpeed: 1.0,
  defaultMetronomeVolume: 0.7,
  defaultCountIn: false,
  playerView: 'stage',
  stageVertical: false,
  stageAngle: 32,
  stageZoom: 1,
  stageTracking: true,
  stageIntensity: 1,
  stageBend: 1,
  stageVibrato: true,
  stageGlow: 1,
  stageGhost: true,
  stageNumbers: true,
  stageLabels: true,
  stageAnnotations: true,
  stageReduced:
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  stageWood: 'maple',
  fretboardLeftHanded: false,
  fretboardFretCount: 22,
  fretboardEvenSpacing: false,
  fretboardLabelMode: 'notes',
  fretboardShowUpcoming: true,
  referencePitchHz: 440,
  soundFontId: 'practice',
  vibratoPreset: 'natural',
  tonePreset: 'studio-clean',
};

export function detectBrowserLanguage(): AppLanguage {
  if (typeof window !== 'undefined') {
    const queryLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
    if (queryLang === 'zh' || queryLang === 'zh-cn') return 'zh-CN';
    if (queryLang === 'en') return 'en';
  }
  if (typeof navigator === 'undefined') return 'en';
  const candidates = [
    ...(Array.isArray(navigator.languages) ? navigator.languages : []),
    navigator.language,
  ];
  for (const lang of candidates) {
    if (typeof lang === 'string' && lang.toLowerCase().startsWith('zh')) {
      return 'zh-CN';
    }
  }
  return 'en';
}

function loadPreferences(): UserPreferences {
  if (typeof window === 'undefined') return { ...DEFAULT_PREFERENCES };
  const queryLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
  const explicitQueryLang: AppLanguage | null =
    queryLang === 'zh' || queryLang === 'zh-cn' ? 'zh-CN' : queryLang === 'en' ? 'en' : null;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      return {
        ...DEFAULT_PREFERENCES,
        ...parsed,
        ...(explicitQueryLang ? { language: explicitQueryLang } : {}),
      };
    }
    const legacyTheme = window.localStorage.getItem('opentab.theme');
    if (legacyTheme === 'light' || legacyTheme === 'dark') {
      return {
        ...DEFAULT_PREFERENCES,
        language: detectBrowserLanguage(),
        theme: legacyTheme,
      };
    }
  } catch {
    // Fallback to defaults
  }
  return { ...DEFAULT_PREFERENCES, language: detectBrowserLanguage() };
}

function savePreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    window.localStorage.setItem('opentab.theme', prefs.theme);
  } catch {
    // Ignore storage quota errors
  }
}

interface PersistedLayout {
  sidebarOpen: boolean;
  mixerOpen: boolean;
  inspectorWidth: number;
  fretboardOpen: boolean;
  customZoom: boolean;
  zoom: number;
  workspacePreset: WorkspacePreset;
}

function loadLayout(): PersistedLayout {
  const defaults: PersistedLayout = {
    sidebarOpen: false,
    mixerOpen: false,
    inspectorWidth: 340,
    fretboardOpen: false,
    customZoom: false,
    zoom: 1.0,
    workspacePreset: 'studio',
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedLayout>;
    return {
      ...defaults,
      ...parsed,
      inspectorWidth: clamp(parsed.inspectorWidth ?? defaults.inspectorWidth, 260, 480),
      customZoom: parsed.customZoom ?? (parsed.zoom != null && parsed.zoom !== 1),
      zoom: clampZoom(parsed.zoom ?? defaults.zoom),
    };
  } catch {
    return defaults;
  }
}

function saveLayout(layout: PersistedLayout): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
  } catch {
    // Ignore storage errors
  }
}

interface UiState {
  toolTab: 'tuner' | 'metronome' | 'chords' | 'theory';
  route: AppRoute;
  portraitFocus: boolean;
  customZoom: boolean;
  preferences: UserPreferences;
  language: AppLanguage;
  theme: AppTheme;
  workspacePreset: WorkspacePreset;
  sidebarOpen: boolean;
  mixerOpen: boolean;
  inspectorTab: InspectorTab;
  inspectorWidth: number;
  mobileBookPane: MobileBookPane;
  fretboardOpen: boolean;
  showStage: () => void;
  shortcutsOpen: boolean;
  commandPaletteOpen: boolean;
  isFullscreen: boolean;
  zoom: number;
  toasts: ToastItem[];

  setRoute: (route: AppRoute) => void;
  setLanguage: (language: AppLanguage) => void;
  toggleLanguage: () => void;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  setNotationTheme: (pref: NotationThemePreference) => void;
  setAccentColor: (accent: AccentColor) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
  applyWorkspacePreset: (preset: WorkspacePreset) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setMixerOpen: (open: boolean) => void;
  toggleMixer: () => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setInspectorWidth: (width: number) => void;
  setMobileBookPane: (pane: MobileBookPane) => void;
  setFretboardOpen: (open: boolean) => void;
  toggleFretboard: () => void;
  setFretboardLabelMode: (mode: FretboardLabelMode) => void;
  setShortcutsOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setIsFullscreen: (active: boolean) => void;
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  getEffectiveNotationTheme: () => NotationTheme;
}

const initialPrefs = loadPreferences();
const initialLayout = loadLayout();

function persistCurrentLayout(state: UiState): void {
  saveLayout({
    sidebarOpen: state.sidebarOpen,
    mixerOpen: state.mixerOpen,
    inspectorWidth: state.inspectorWidth,
    fretboardOpen: state.fretboardOpen,
    customZoom: state.customZoom,
    zoom: state.zoom,
    workspacePreset: state.workspacePreset,
  });
}

const VALID_ROUTES: ReadonlySet<AppRoute> = new Set<AppRoute>([
  'home',
  'player',
  'library',
  'books',
  'practice',
  'tools',
  'editor',
  'settings',
]);

function resolveInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return 'player';
  const seg = window.location.pathname.replace(/^\/+/, '').split('/')[0]?.toLowerCase() ?? '';
  if (VALID_ROUTES.has(seg as AppRoute)) {
    return seg as AppRoute;
  }
  return 'player';
}

export const useUiStore = create<UiState>((set, get) => ({
  toolTab: 'tuner',
  route: resolveInitialRoute(),
  preferences: initialPrefs,
  language: initialPrefs.language,
  theme: initialPrefs.theme,
  workspacePreset: initialLayout.workspacePreset,
  sidebarOpen: initialLayout.sidebarOpen,
  mixerOpen: initialLayout.mixerOpen,
  inspectorTab: 'mixer',
  inspectorWidth: initialLayout.inspectorWidth,
  mobileBookPane: 'score',
  fretboardOpen: initialLayout.fretboardOpen,
  showStage: () => {
    get().updatePreferences({ playerView: 'stage' });
    set({ route: 'player', mobileBookPane: 'score' });
  },
  shortcutsOpen: false,
  commandPaletteOpen: false,
  isFullscreen: false,
  portraitFocus: false,
  customZoom: initialLayout.customZoom,
  zoom: initialLayout.zoom,
  toasts: [],

  setRoute: (route) => set({ route, toolTab: route === 'tools' ? get().toolTab : 'tuner' }),

  setLanguage: (language) => {
    const nextPrefs: UserPreferences = { ...get().preferences, language };
    savePreferences(nextPrefs);
    set({ language, preferences: nextPrefs });
  },

  toggleLanguage: () => {
    const next: AppLanguage = get().language === 'en' ? 'zh-CN' : 'en';
    get().setLanguage(next);
  },

  setTheme: (theme) => {
    const nextPrefs: UserPreferences = { ...get().preferences, theme };
    savePreferences(nextPrefs);
    set({ theme, preferences: nextPrefs });
  },

  toggleTheme: () => {
    const next: AppTheme = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  setNotationTheme: (notationTheme) => {
    get().updatePreferences({ notationTheme });
  },

  setAccentColor: (accentColor) => {
    get().updatePreferences({ accentColor });
  },

  updatePreferences: (patch) => {
    const nextPrefs: UserPreferences = { ...get().preferences, ...patch };
    savePreferences(nextPrefs);
    set({
      preferences: nextPrefs,
      language: nextPrefs.language,
      theme: nextPrefs.theme,
    });
  },

  resetPreferences: () => {
    const fresh = { ...DEFAULT_PREFERENCES };
    savePreferences(fresh);
    set({
      preferences: fresh,
      language: fresh.language,
      theme: fresh.theme,
      customZoom: false,
      zoom: 1.0,
      workspacePreset: 'studio',
      sidebarOpen: true,
      mixerOpen: true,
      fretboardOpen: false,
      inspectorWidth: 304,
    });
    persistCurrentLayout(get());
  },

  applyWorkspacePreset: (preset) => {
    if (preset === 'minimal') {
      set({
        route: 'player',
        workspacePreset: preset,
        sidebarOpen: false,
        mixerOpen: false,
        fretboardOpen: false,
      });
    } else if (preset === 'reading') {
      set({
        route: 'player',
        workspacePreset: preset,
        sidebarOpen: true,
        mixerOpen: false,
        fretboardOpen: false,
      });
    } else if (preset === 'practice') {
      set({
        route: 'player',
        workspacePreset: preset,
        sidebarOpen: false,
        mixerOpen: true,
        inspectorTab: 'practice',
        fretboardOpen: true,
      });
    } else if (preset === 'editing') {
      set({
        route: 'editor',
        workspacePreset: preset,
      });
    } else {
      set({
        route: 'player',
        workspacePreset: 'studio',
        sidebarOpen: true,
        mixerOpen: true,
        inspectorTab: 'mixer',
        fretboardOpen: true,
      });
    }
    persistCurrentLayout(get());
  },

  setSidebarOpen: (open) => {
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 1024;
    set((s) => ({ sidebarOpen: open, mixerOpen: open && isNarrow ? false : s.mixerOpen }));
    persistCurrentLayout(get());
  },

  toggleSidebar: () => {
    get().setSidebarOpen(!get().sidebarOpen);
  },

  setMixerOpen: (open) => {
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 1024;
    set((s) => ({ mixerOpen: open, sidebarOpen: open && isNarrow ? false : s.sidebarOpen }));
    persistCurrentLayout(get());
  },

  toggleMixer: () => {
    get().setMixerOpen(!get().mixerOpen);
  },

  setInspectorTab: (inspectorTab) => set({ inspectorTab, mixerOpen: true }),

  setInspectorWidth: (width) => {
    const clamped = Math.round(clamp(width, 260, 480));
    set({ inspectorWidth: clamped });
    persistCurrentLayout(get());
  },

  setMobileBookPane: (mobileBookPane) => set({ mobileBookPane }),

  setFretboardOpen: (open) => {
    set({ fretboardOpen: open });
    persistCurrentLayout(get());
  },

  toggleFretboard: () => {
    get().setFretboardOpen(!get().fretboardOpen);
  },

  setFretboardLabelMode: (fretboardLabelMode) => {
    get().updatePreferences({ fretboardLabelMode });
  },

  setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setIsFullscreen: (active) => set({ isFullscreen: active }),

  setZoom: (zoom) => {
    const clamped = clampZoom(zoom);
    set({ zoom: clamped, customZoom: true });
    persistCurrentLayout(get());
  },

  zoomIn: () => get().setZoom(get().zoom + 0.1),
  zoomOut: () => get().setZoom(get().zoom - 0.1),
  resetZoom: () => get().setZoom(1.0),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 3600);
    }
  },

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },

  getEffectiveNotationTheme: () => {
    const { preferences } = get();
    if (preferences.notationTheme === 'match') {
      return preferences.theme;
    }
    return preferences.notationTheme;
  },
}));
