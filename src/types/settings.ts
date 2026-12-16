import type { TonePresetId, VibratoPresetId } from '@/types/music';

export type AppRoute =
  'home' | 'player' | 'library' | 'books' | 'song' | 'practice' | 'tools' | 'editor' | 'settings';

export type WorkspacePreset = 'minimal' | 'reading' | 'practice' | 'editing' | 'studio';

export type AccentColor = 'emerald' | 'sky' | 'amber' | 'violet' | 'rose';

export type AppTheme = 'dark' | 'light';

export type AppLanguage = 'en' | 'zh-CN';

export type NotationThemePreference = 'match' | 'dark' | 'light' | 'paper';

export type FretboardLabelMode = 'notes' | 'degrees' | 'none';

export interface UserPreferences {
  language: AppLanguage;
  theme: AppTheme;
  notationTheme: NotationThemePreference;
  accentColor: AccentColor;
  defaultWorkspace: WorkspacePreset;
  defaultPlaybackSpeed: number;
  defaultMetronomeVolume: number;
  defaultCountIn: boolean;
  stageFrame: 'auto' | 'wide' | 'vertical';
  stageCamera: 'cinematic' | 'horizontal' | 'fixed';
  stageGhost: boolean;
  stageNumbers: boolean;
  stageZoom: boolean;
  stageVibration: boolean;
  stageExpressive: boolean;
  stageGlow: number;
  stageMotion: number;
  stageWood: 'maple' | 'rosewood' | 'ebony';
  fretboardLeftHanded: boolean;
  fretboardFretCount: number;
  fretboardEvenSpacing: boolean;
  fretboardLabelMode: FretboardLabelMode;
  fretboardShowUpcoming: boolean;
  referencePitchHz: number;
  soundFontId: string;
  vibratoPreset: VibratoPresetId;
  tonePreset: TonePresetId;
}
