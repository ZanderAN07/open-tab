import type { MessageKey } from '@/i18n/messages';
import type { StaveDisplayMode } from '@/types/music';
import {
  Keyboard,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeft,
  Pause,
  Search,
  Settings,
  Sliders,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/i18n/useTranslation';
import { useBookStore } from '@/stores/bookStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import type { WorkspacePreset } from '@/types/settings';
import { MAX_ZOOM, MIN_ZOOM } from '@/utils/musicMath';

interface TopBarProps {
  onToggleFullscreen: () => void;
}

const STAVE_OPTIONS: ReadonlyArray<{ id: StaveDisplayMode; labelKey: MessageKey }> = [
  { id: 'scoreTab', labelKey: 'notation.tabAndScore' },
  { id: 'tab', labelKey: 'notation.tabOnly' },
  { id: 'score', labelKey: 'notation.scoreOnly' },
];

export function TopBar({ onToggleFullscreen }: TopBarProps) {
  const { t, language, toggleLanguage } = useTranslation();

  const score = usePlayerStore((s) => s.score);
  const status = usePlayerStore((s) => s.status);
  const playPause = usePlayerStore((s) => s.playPause);
  const renderedTrackIndices = usePlayerStore((s) => s.renderedTrackIndices);
  const selectTrack = usePlayerStore((s) => s.selectTrack);

  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const activeStudy = useBookStore((s) => s.activeStudy);
  const isBookMode = Boolean(
    activeStudy && activeTabId === `book:${activeStudy.bookId}:${activeStudy.exercise.id}`,
  );

  const route = useUiStore((s) => s.route);
  const setRoute = useUiStore((s) => s.setRoute);
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const workspacePreset = useUiStore((s) => s.workspacePreset);
  const applyWorkspacePreset = useUiStore((s) => s.applyWorkspacePreset);
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const mixerOpen = useUiStore((s) => s.mixerOpen);
  const toggleMixer = useUiStore((s) => s.toggleMixer);
  const isFullscreen = useUiStore((s) => s.isFullscreen);
  const zoom = useUiStore((s) => s.zoom);
  const zoomIn = useUiStore((s) => s.zoomIn);
  const zoomOut = useUiStore((s) => s.zoomOut);
  const resetZoom = useUiStore((s) => s.resetZoom);
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);

  const primaryTrack = score?.tracks[renderedTrackIndices[0] ?? 0] ?? score?.tracks[0] ?? null;

  const staveMode = usePlayerStore((s) => s.staveMode);
  const setStaveMode = usePlayerStore((s) => s.setStaveMode);
  const stage = useUiStore((s) => s.stageOpen);
  return (
    <>
      <header
        data-testid="top-bar"
        className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3"
      >
        {/* Left: Brand + contextual player controls */}
        <div className="flex min-w-0 items-center gap-2">
          {route === 'player' && (
            <Button
              variant={sidebarOpen ? 'active' : 'ghost'}
              size="icon-sm"
              onClick={toggleSidebar}
              aria-label={isBookMode ? 'Toggle course outline sidebar' : 'Toggle library sidebar'}
              title={isBookMode ? 'Toggle Course Outline' : 'Toggle Library Sidebar'}
              data-testid="toggle-sidebar-button"
              className={isBookMode ? 'hidden lg:inline-flex' : undefined}
            >
              <PanelLeft className="h-3.5 w-3.5" />
            </Button>
          )}

          <button
            type="button"
            onClick={() => setRoute('home')}
            className="flex items-center gap-2 pr-1 cursor-pointer"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--text-primary)] font-mono text-[11px] font-bold tracking-tight text-[var(--bg-surface)]">
              OT
            </span>
            <span className="hidden text-[13px] font-semibold tracking-tight text-[var(--text-primary)] sm:inline">
              OpenTab
            </span>
          </button>
        </div>

        {/* Center: Song identity on Player, or quiet background Now Playing pill on other views */}
        <div className="flex min-w-0 flex-1 items-center justify-center overflow-hidden px-2">
          {route === 'player' ? null : status === 'playing' && score ? (
            <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-0.5 pl-3 pr-1.5 text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <button
                type="button"
                onClick={() => setRoute('player')}
                className="max-w-[180px] truncate font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
              >
                {score.title}
              </button>
              <button
                type="button"
                onClick={playPause}
                aria-label="Pause background playback"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
              >
                <Pause className="h-2.5 w-2.5 fill-current" />
              </button>
            </div>
          ) : (
            score && (
              <span data-testid="current-song-title" className="sr-only">
                {score.title}
              </span>
            )
          )}
        </div>

        {/* Right: Search ⌘K, contextual Player controls, Theme, Fullscreen, Shortcuts */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            data-testid="command-palette-trigger"
            title={`${t('topbar.quickSearch')} (Cmd/Ctrl + K)`}
            className="hidden h-7 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] md:inline-flex cursor-pointer"
          >
            <Search className="h-3 w-3" />
            <span className="hidden xl:inline">{t('topbar.quickSearch')}</span>
            <kbd className="font-mono text-[10px] text-[var(--text-muted)]">⌘K</kbd>
          </button>

          {route === 'player' && (
            <>
              <select
                aria-label="Workspace preset"
                data-testid="workspace-preset-select"
                value={workspacePreset}
                onChange={(e) => applyWorkspacePreset(e.target.value as WorkspacePreset)}
                className="hidden h-7 min-w-[96px] shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[11px] font-medium text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none lg:block cursor-pointer"
              >
                <option value="studio">{t('topbar.workspace.studio')}</option>
                <option value="practice">{t('topbar.workspace.practice')}</option>
                <option value="reading">{t('topbar.workspace.reading')}</option>
                <option value="minimal">{t('topbar.workspace.minimal')}</option>
                <option value="editing">{t('topbar.workspace.editing')}</option>
              </select>

              <div className="hidden h-7 items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-0.5 sm:flex">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={zoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label="Zoom out notation"
                  data-testid="zoom-out-button"
                  className="h-6 w-6"
                >
                  <ZoomOut className="h-3 w-3" />
                </Button>
                <button
                  type="button"
                  onClick={resetZoom}
                  data-testid="zoom-readout"
                  title="Reset zoom to 100%"
                  className="w-9 text-center font-mono text-[10.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer tabular-nums"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={zoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label="Zoom in notation"
                  data-testid="zoom-in-button"
                  className="h-6 w-6"
                >
                  <ZoomIn className="h-3 w-3" />
                </Button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t('topbar.languageSwitch')}
            title={t('topbar.languageSwitch')}
            data-testid="language-toggle-button"
            className="inline-flex h-7 items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono text-[10.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {language === 'en' ? '中文' : 'EN'}
          </button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('topbar.switchToLight') : t('topbar.switchToDark')}
            title={theme === 'dark' ? t('topbar.switchToLight') : t('topbar.switchToDark')}
            data-testid="theme-toggle-button"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </Button>

          {route === 'player' && (
            <Button
              variant={mixerOpen ? 'active' : 'ghost'}
              size="icon-sm"
              onClick={toggleMixer}
              aria-label={isBookMode ? 'Toggle lesson guide panel' : 'Toggle studio inspector'}
              title={
                isBookMode ? 'Lesson Guide & Studio Inspector' : 'Track Mixer & Practice Inspector'
              }
              data-testid="toggle-mixer-button"
              className={isBookMode ? 'hidden lg:inline-flex' : undefined}
            >
              <Sliders className="h-3.5 w-3.5" />
            </Button>
          )}

          <Button
            variant={isFullscreen ? 'active' : 'ghost'}
            size="icon-sm"
            onClick={onToggleFullscreen}
            aria-label={
              isFullscreen ? 'Exit fullscreen practice mode' : 'Enter fullscreen practice mode'
            }
            title="Fullscreen practice mode (F)"
            data-testid="fullscreen-toggle-button"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setShortcutsOpen(true)}
            aria-label="Keyboard shortcuts"
            title="Keyboard Shortcuts"
            data-testid="shortcuts-button"
            className="hidden sm:inline-flex"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </Button>

          <Button
            variant={route === 'settings' ? 'active' : 'ghost'}
            size="icon-sm"
            onClick={() => setRoute('settings')}
            aria-label="Settings"
            className="md:hidden"
          >
            <Settings className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>
      {route === 'player' && (
        <div className="player-views">
          {score && (
            <div className="min-w-0 truncate">
              <h1
                data-testid="current-song-title"
                className="truncate text-[15px] font-semibold text-[var(--text-primary)]"
              >
                {score.title}
              </h1>

              <span className="hidden truncate text-xs text-[var(--text-secondary)] md:inline">
                {score.artist}
              </span>
              {primaryTrack && (
                <span className="hidden text-xs text-[var(--text-muted)] xl:inline">
                  · {primaryTrack.tuningLabel}
                </span>
              )}
            </div>
          )}
          <div className="view-switch" role="group" aria-label={t('stage.views')}>
            {STAVE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                aria-pressed={!stage && staveMode === opt.id}
                data-testid={'stave-mode-' + opt.id}
                onClick={() => setStaveMode(opt.id)}
              >
                {t(opt.labelKey)}
              </button>
            ))}
            <button
              data-testid="toggle-stage"
              title={t('stage.toggle') + ' (S)'}
              aria-pressed={stage}
              onClick={useUiStore.getState().toggleStage}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 7 8 2l6 5-6 6z" fill="currentColor" />
                <path d="m11 13 1 3m2-6 6 6M3 3l2 2" strokeLinecap="round" />
                <ellipse cx="15" cy="19" rx="7" ry="2" />
              </svg>
              {t('stage.title')}
              <kbd>S</kbd>
            </button>
          </div>
          {route === 'player' && score && score.tracks.length > 0 && (
            <div className="hidden items-center border-l border-[var(--border-subtle)] pl-2.5 lg:flex">
              <label className="sr-only" htmlFor="topbar-track-select">
                Active notation track
              </label>
              <select
                id="topbar-track-select"
                data-testid="topbar-track-select"
                value={renderedTrackIndices[0] ?? 0}
                onChange={(e) => selectTrack(Number(e.target.value))}
                className="h-7 min-w-[168px] max-w-[210px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[11.5px] font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
              >
                {score.tracks.map((track) => (
                  <option key={track.index} value={track.index}>
                    {track.name} ({track.tuningLabel})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </>
  );
}
