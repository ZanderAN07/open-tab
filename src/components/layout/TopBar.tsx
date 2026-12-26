import { MobileSongPickerSheet } from '@/features/library/MobileSongPickerSheet';
import { PortraitContext, useMobileDiscovery, useNotationZoom } from '@/hooks/useMobilePortrait';
import { TrackPicker } from './TrackPicker';
import { BookStudyStrip } from '@/features/books/BookStudyStrip';
import {
  Check,
  MoreHorizontal,
  Upload,
  ListMusic,
  Keyboard,
  PanelsTopLeft,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeft,
  Pause,
  Search,
  Settings,
  Share2,
  Sliders,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useContext, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/i18n/useTranslation';
import { useBookStore } from '@/stores/bookStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import type { WorkspacePreset } from '@/types/settings';
import { buildShareUrl, copyTextToClipboard } from '@/utils/deepLink';
import { MAX_ZOOM, MIN_ZOOM } from '@/utils/musicMath';

function BrandMark() {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="7" fill="#09090b" />
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="6"
        stroke="#10b981"
        strokeOpacity=".55"
        strokeWidth="1.5"
      />
      <path d="M6 10h20M6 14h20M6 18h20M6 22h20" stroke="#52525b" strokeWidth="1.2" />
      <circle
        cx="12"
        cy="14"
        r="2.6"
        fill="#34d399"
        style={{ filter: 'drop-shadow(0 0 3px #10b981)' }}
      />
      <circle cx="20" cy="18" r="2.6" fill="#f4f4f5" />
    </svg>
  );
}

interface TopBarProps {
  onImport: () => void;
  onToggleFullscreen: () => void;
}

export function TopBar({ onImport, onToggleFullscreen }: TopBarProps) {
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
  const mobile = useMobileDiscovery();
  const [picker, setPicker] = useState(false);
  const portrait = useContext(PortraitContext);
  const mode = useUiStore((s) => s.preferences.portraitMode);
  const ui = useUiStore.getState();
  const zh = language !== 'en';
  const zoom = useNotationZoom();
  const zoomIn = useUiStore((s) => s.zoomIn);
  const zoomOut = useUiStore((s) => s.zoomOut);
  const resetZoom = useUiStore((s) => s.resetZoom);
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const pushToast = useUiStore((s) => s.pushToast);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyShareLink = async () => {
    const origin = window.location.origin;
    if (isBookMode && activeStudy) {
      const shareUrl = buildShareUrl({
        origin,
        bookId: activeStudy.bookId,
        exerciseId: activeStudy.exercise.id,
      });
      await copyTextToClipboard(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
      pushToast({
        title: t('share.copied'),
        description: t('share.copiedDesc'),
        variant: 'success',
      });
      return;
    }

    const activeTab = useLibraryStore.getState().tabs.find((tab) => tab.id === activeTabId);
    const isShareableCatalog = Boolean(activeTab && activeTab.source !== 'local');
    const shareUrl = buildShareUrl({
      origin,
      songId: isShareableCatalog ? activeTab?.id : null,
    });
    await copyTextToClipboard(shareUrl);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
    pushToast({
      title: isShareableCatalog ? t('share.copied') : t('share.localTitle'),
      description: isShareableCatalog ? t('share.copiedDesc') : t('share.localDesc'),
      variant: isShareableCatalog ? 'success' : 'info',
    });
  };

  function closeMenu() {
    document.getElementById('view-menu')?.hidePopover();
  }
  const menu = (
    <div id="view-menu" className="studio-menu" popover="auto">
      {portrait && (
        <>
          <strong>{zh ? '更多选项' : 'More options'}</strong>
          <button
            popoverTarget="view-menu"
            popoverTargetAction="hide"
            aria-label={t('common.close')}
          >
            ×
          </button>
          {route === 'player' && isBookMode && <BookStudyStrip />}
          <button
            onClick={() => {
              closeMenu();
              onImport();
            }}
          >
            <Upload size={16} />
            {zh ? '导入本地谱' : 'Import tab'}
          </button>
          {route === 'player' && (
            <button
              data-testid="share-link-button"
              onClick={() => {
                closeMenu();
                void handleCopyShareLink();
              }}
            >
              <Share2 size={16} />
              {t('share.copyLink')}
            </button>
          )}
          <button data-testid="language-toggle-button" onClick={toggleLanguage}>
            {zh ? 'English' : '简体中文'}
          </button>
          <button
            onClick={() => {
              closeMenu();
              setRoute('settings');
            }}
          >
            <Settings size={16} />
            {t('nav.settings')}
          </button>
          <button
            onClick={() => {
              closeMenu();
              setRoute('practice');
            }}
          >
            {t('nav.practice')}
          </button>
          {route === 'player' && (
            <button
              onClick={() => {
                closeMenu();
                onToggleFullscreen();
              }}
            >
              <Maximize2 size={15} />
              {zh ? '影院' : 'Cinema'}
            </button>
          )}
        </>
      )}
      <label className="flex items-center gap-2">
        {zh ? '竖屏布局' : 'Portrait layout'}
        <select
          data-testid="portrait-mode"
          value={mode}
          onChange={(e) => {
            closeMenu();
            ui.updatePreferences({ portraitMode: e.target.value as typeof mode });
          }}
        >
          <option value="auto">{zh ? '自动' : 'Auto'}</option>
          <option value="portrait">{zh ? '竖屏' : 'Portrait'}</option>
          <option value="standard">{zh ? '标准' : 'Standard'}</option>
        </select>
      </label>
      {route === 'player' && (
        <>
          <select
            aria-label={zh ? '工作区' : 'Workspace preset'}
            data-testid="workspace-preset-select"
            value={workspacePreset}
            onChange={(e) => {
              if (portrait) closeMenu();
              applyWorkspacePreset(e.target.value as WorkspacePreset);
            }}
            className="block h-7 min-w-[96px] shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[11px] font-medium text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none lg:block cursor-pointer"
          >
            <option value="studio">{t('topbar.workspace.studio')}</option>
            <option value="practice">{t('topbar.workspace.practice')}</option>
            <option value="reading">{t('topbar.workspace.reading')}</option>
            <option value="minimal">{t('topbar.workspace.minimal')}</option>
            <option value="editing">{t('topbar.workspace.editing')}</option>
          </select>

          <div className="flex h-7 items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-0.5 sm:flex">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={portrait ? () => ui.setZoom(zoom - 0.1) : zoomOut}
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
              onClick={portrait ? () => ui.setZoom(zoom + 0.1) : zoomIn}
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

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? t('topbar.switchToLight') : t('topbar.switchToDark')}
        title={theme === 'dark' ? t('topbar.switchToLight') : t('topbar.switchToDark')}
        data-testid="theme-toggle-button"
      >
        {portrait && (zh ? '主题' : 'Theme')}
        {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => {
          closeMenu();
          setShortcutsOpen(true);
        }}
        aria-label="Keyboard shortcuts"
        title="Keyboard Shortcuts"
        data-testid="shortcuts-button"
        className="inline-flex"
      >
        {portrait && (zh ? '快捷键' : 'Shortcuts')}
        <Keyboard className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
  const switchSong = (
    <>
      <button
        className="song-switch"
        data-testid="switch-song"
        aria-label={zh ? '切换曲目' : 'Switch song'}
        title={zh ? '切换曲目' : 'Switch song'}
        onClick={() => setPicker(true)}
      >
        <ListMusic size={21} />
      </button>
      {picker && <MobileSongPickerSheet close={() => setPicker(false)} onImport={onImport} />}
    </>
  );
  if (portrait)
    return (
      <header data-testid="top-bar" className="phone-bar">
        {route === 'player' ? (
          switchSong
        ) : (
          <button aria-label={t('nav.home')} onClick={() => setRoute('home')}>
            <BrandMark />
          </button>
        )}
        {route === 'player' && score?.tracks.length ? (
          <TrackPicker
            title={score.title || 'OpenTab'}
            tracks={score.tracks}
            selected={renderedTrackIndices[0] ?? 0}
            onSelect={selectTrack}
          />
        ) : (
          <button className="truncate text-sm font-semibold" onClick={() => setRoute('player')}>
            {status === 'playing' ? score?.title : 'OpenTab'}
          </button>
        )}
        <button
          data-testid="command-palette-trigger"
          aria-label={t('topbar.quickSearch')}
          onClick={() => setCommandPaletteOpen(true)}
        >
          <Search size={19} />
        </button>
        <button
          popoverTarget="view-menu"
          data-testid="view-options"
          aria-label={zh ? '更多选项' : 'More options'}
        >
          <MoreHorizontal size={21} />
        </button>
        {menu}
      </header>
    );
  return (
    <header
      data-testid="top-bar"
      data-playing={status === 'playing' || undefined}
      className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3"
    >
      {/* Left: Brand + contextual player controls */}
      <div className="flex min-w-0 items-center gap-2">
        {route === 'player' &&
          (mobile ? (
            switchSong
          ) : (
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
          ))}

        <button
          type="button"
          onClick={() => setRoute('home')}
          className="flex items-center gap-2 pr-1 cursor-pointer"
        >
          <BrandMark />
          <span className="hidden text-[13px] font-semibold tracking-tight text-[var(--text-primary)] sm:inline">
            OpenTab
          </span>
        </button>

        {route === 'player' && score && score.tracks.length > 0 && (
          <TrackPicker
            tracks={score.tracks}
            selected={renderedTrackIndices[0] ?? 0}
            onSelect={selectTrack}
          />
        )}
      </div>

      {/* Center: Song identity on Player, or quiet background Now Playing pill on other views */}
      <div className="flex min-w-0 flex-1 items-center justify-center overflow-hidden px-2">
        {route === 'player' && score ? (
          <div className="flex min-w-0 items-center gap-1.5 truncate">
            <h1
              data-testid="current-song-title"
              className="truncate text-xs font-semibold text-[var(--text-primary)] sm:text-[13px]"
            >
              {score.title}
            </h1>
            <span className="hidden text-xs text-[var(--text-muted)] lg:inline">·</span>
            <span className="hidden truncate text-xs text-[var(--text-secondary)] lg:inline">
              {score.artist}
            </span>
          </div>
        ) : status === 'playing' && score ? (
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

      {route === 'player' && isBookMode && <BookStudyStrip />}
      {/* Right: Search ⌘K, contextual Player controls, Theme, Fullscreen, Shortcuts */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          data-testid="command-palette-trigger"
          aria-label={t('topbar.quickSearch')}
          title={`${t('topbar.quickSearch')} (Cmd/Ctrl + K)`}
          className="inline-flex h-7 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] md:inline-flex cursor-pointer"
        >
          <Search className="h-3 w-3" />
          <span className="hidden xl:inline">{t('topbar.quickSearch')}</span>
          <kbd className="hidden sm:inline font-mono text-[10px] text-[var(--text-muted)]">⌘K</kbd>
        </button>

        {route === 'player' && score && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => void handleCopyShareLink()}
            aria-label={t('share.copyLink')}
            title={t('share.copyLink')}
            data-testid="share-link-button"
          >
            {copiedLink ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
          </Button>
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
          size="icon-sm"
          variant="ghost"
          popoverTarget="view-menu"
          data-testid="view-options"
          title={language === 'en' ? 'View options' : '视图选项'}
          aria-label={language === 'en' ? 'View options' : '视图选项'}
        >
          <PanelsTopLeft size={15} />
          <span>{language === 'en' ? 'View' : '视图'}</span>
        </Button>
        {menu}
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
  );
}
