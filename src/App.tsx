import { PortraitContext, useMobilePortrait } from '@/hooks/useMobilePortrait';
import { usePlayerStore } from '@/stores/playerStore';
import './portrait.css';
import { LiveLayer } from '@/features/live/LivePlay';
import { BookOpen, ListTree, Loader2, Music2, Upload } from 'lucide-react';
import { Suspense, lazy, useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { MobileBottomNav, NavRail } from '@/components/layout/NavRail';
import { TopBar } from '@/components/layout/TopBar';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { ShortcutsModal } from '@/components/ui/ShortcutsModal';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { BookOutlineSidebar } from '@/features/books/BookOutlineSidebar';
import { LessonGuidePanel } from '@/features/books/LessonGuidePanel';
import { LibrarySidebar } from '@/features/library/LibrarySidebar';
import { TrackMixerPanel } from '@/features/mixer/TrackMixerPanel';
import { NotationViewport } from '@/features/notation/NotationViewport';
import { TransportBar } from '@/features/player/TransportBar';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useRouteSeo } from '@/hooks/useRouteSeo';
import { useThemeSync } from '@/hooks/useThemeSync';
import { useTranslation } from '@/i18n/useTranslation';
import { useBookStore } from '@/stores/bookStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { useUiStore, type MobileBookPane } from '@/stores/uiStore';
import { cn } from '@/utils/cn';
import { parseDeepLink, syncPlayerDeepLinkUrl } from '@/utils/deepLink';
import { FILE_ACCEPT_STRING } from '@/utils/fileValidation';

import './features/player/workspace.css';

// Lazy-load secondary pages so startup and notation playback stay lean
const HomePage = lazy(() => import('@/features/home/HomePage').then((m) => ({ default: m.HomePage })));
const LibraryPage = lazy(() =>
  import('@/features/library/LibraryPage').then((m) => ({ default: m.LibraryPage })),
);
const BooksPage = lazy(() =>
  import('@/features/books/BooksPage').then((m) => ({ default: m.BooksPage })),
);
const PracticePage = lazy(() =>
  import('@/features/practice/PracticePage').then((m) => ({ default: m.PracticePage })),
);
const ToolsPage = lazy(() =>
  import('@/features/tools/ToolsPage').then((m) => ({ default: m.ToolsPage })),
);
const TabEditorPage = lazy(() =>
  import('@/features/editor/TabEditorPage').then((m) => ({ default: m.TabEditorPage })),
);
const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const SongDetailPage = lazy(() =>
  import('@/features/song/SongDetailPage').then((m) => ({ default: m.SongDetailPage })),
);

function RouteLoadingFallback() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-1 items-center justify-center bg-[var(--bg-app)] text-xs text-[var(--text-muted)]">
      <Loader2 className="mr-2 h-4 w-4 animate-spin text-[var(--accent)]" />
      {t('common.loadingWorkspace')}
    </div>
  );
}

export function App() {
  const portrait = useMobilePortrait();
  const focus = useUiStore((s) => s.portraitFocus);
  const playing = usePlayerStore((s) => s.status === 'playing');
  useThemeSync();
  useRouteSeo();
  const { t } = useTranslation();

  const shellRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [isWindowDragging, setIsWindowDragging] = useState(false);

  const initLibrary = useLibraryStore((s) => s.initLibrary);
  const importFiles = useLibraryStore((s) => s.importFiles);
  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const activeStudy = useBookStore((s) => s.activeStudy);
  const isBookMode = Boolean(
    activeStudy && activeTabId === `book:${activeStudy.bookId}:${activeStudy.exercise.id}`,
  );

  const route = useUiStore((s) => s.route);
  const setRoute = useUiStore((s) => s.setRoute);
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const mixerOpen = useUiStore((s) => s.mixerOpen);
  const setMixerOpen = useUiStore((s) => s.setMixerOpen);
  const selectedView = useUiStore((s) => s.preferences.playerView);
  const mobileBookPane = useUiStore((s) => s.mobileBookPane);
  const setMobileBookPane = useUiStore((s) => s.setMobileBookPane);

  const shortcutsOpen = useUiStore((s) => s.shortcutsOpen);
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen);
  const isFullscreen = useUiStore((s) => s.isFullscreen);
  const setIsFullscreen = useUiStore((s) => s.setIsFullscreen);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await initLibrary();
      if (cancelled || typeof window === 'undefined') return;
      const deep = parseDeepLink(window.location.search);
      if (deep.bookId && deep.exerciseId) {
        const opened = await useBookStore.getState().openExercise(deep.bookId, deep.exerciseId);
        if (!opened && !cancelled) {
          const fallback = useLibraryStore.getState().tabs[0];
          if (fallback) await useLibraryStore.getState().selectTab(fallback.id);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initLibrary]);

  // Keep browser URL synced with shareable catalog songs & book lessons
  useEffect(() => {
    if (route !== 'player') return;
    if (isBookMode && activeStudy) {
      syncPlayerDeepLinkUrl({
        bookId: activeStudy.bookId,
        exerciseId: activeStudy.exercise.id,
      });
      return;
    }
    const activeTab = useLibraryStore.getState().tabs.find((tab) => tab.id === activeTabId);
    if (activeTab && activeTab.source !== 'local') {
      syncPlayerDeepLinkUrl({ songId: activeTab.id });
    } else if (activeTabId) {
      syncPlayerDeepLinkUrl({});
    }
  }, [route, activeTabId, isBookMode, activeStudy]);

  useEffect(() => {
    // Mobile browser chrome and the software keyboard resize the height only.
    // Keep the current inspector open while editing a practice value.
    let lastWidth = 0;
    const syncViewportDrawers = () => {
      if (lastWidth === window.innerWidth) return;
      lastWidth = window.innerWidth;
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
        setMixerOpen(false);
      } else if (window.innerWidth < 1280) {
        setMixerOpen(false);
      }
    };
    syncViewportDrawers();
    window.addEventListener('resize', syncViewportDrawers);
    return () => window.removeEventListener('resize', syncViewportDrawers);
  }, [setSidebarOpen, setMixerOpen]);

  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement && useUiStore.getState().isFullscreen) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, [setIsFullscreen]);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
  }, [setIsFullscreen]);

  const toggleFullscreen = useCallback(() => {
    const currentlyFs = useUiStore.getState().isFullscreen;
    if (currentlyFs) {
      exitFullscreen();
      return;
    }
    if (useUiStore.getState().route === 'player') useUiStore.getState().showStage();
    setIsFullscreen(true);
    const el = shellRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      void el.requestFullscreen().catch(() => undefined);
    }
  }, [exitFullscreen, setIsFullscreen]);

  useKeyboardShortcuts(toggleFullscreen, exitFullscreen);

  const openImportPicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFilesSelected = useCallback(
    async (files: FileList | File[]) => {
      const summary = await importFiles(files);
      if (summary.importedCount > 0) {
        pushToast({
          title:
            summary.importedCount === 1
              ? t('toast.importedSingle')
              : t('toast.importedMany', { count: summary.importedCount }),
          variant: 'success',
        });
        setRoute('player');
      } else if (summary.duplicateCount > 0) {
        pushToast({
          title: t('toast.duplicateTitle'),
          description: t('toast.duplicateDesc'),
          variant: 'info',
        });
        setRoute('player');
      }
    },
    [importFiles, pushToast, setRoute, t],
  );

  const handleWindowDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsWindowDragging(true);
  };

  const handleWindowDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsWindowDragging(false);
    }
  };

  const handleWindowDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsWindowDragging(false);
    if (e.dataTransfer.files?.length) {
      void handleFilesSelected(e.dataTransfer.files);
    }
  };

  const compact = portrait && route === 'player' && (playing || focus);
  const shell = (
    <div
      data-mobile-portrait={portrait || undefined}
      data-compact={compact || undefined}
      ref={shellRef}
      data-player={route === 'player' || undefined}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      onDragEnter={handleWindowDragEnter}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
        }
      }}
      onDragLeave={handleWindowDragLeave}
      onDrop={handleWindowDrop}
      className="relative flex h-screen w-screen flex-col overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]"
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={FILE_ACCEPT_STRING}
        data-testid="file-upload-input"
        aria-label="Import local tablature files"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            void handleFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Contextual Studio Top Bar */}
      {(!isFullscreen || route !== 'player') && (
        <TopBar onImport={openImportPicker} onToggleFullscreen={toggleFullscreen} />
      )}

      {/* Mobile Book Study Segmented Switcher (< 1024px): Score | Lesson | Outline */}
      {route === 'player' && isBookMode && !isFullscreen && (
        <div
          role="tablist"
          aria-label="Book study workspace view"
          data-testid="mobile-book-switcher"
          className="flex h-9 shrink-0 items-center border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 lg:hidden"
        >
          {(
            [
              {
                id: 'score',
                label: !portrait && selectedView === 'stage' ? t('stage.title') : t('books.mobile.score'),
                icon: Music2,
              },
              { id: 'lesson', label: t('books.mobile.lesson'), icon: BookOpen },
              { id: 'outline', label: t('books.mobile.outline'), icon: ListTree },
            ] as ReadonlyArray<{ id: MobileBookPane; label: string; icon: typeof Music2 }>
          ).map(({ id, label, icon: Icon }) => {
            const active = mobileBookPane === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileBookPane(id)}
                data-testid={`mobile-book-tab-${id}`}
                className={cn(
                  'relative flex flex-1 items-center justify-center gap-1.5 py-2 text-[11.5px] font-medium transition-colors cursor-pointer',
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
                )}
              >
                <Icon className={cn('h-3.5 w-3.5', active && 'text-[var(--accent)]')} />
                <span>{label}</span>
                {active && (
                  <span className="absolute inset-x-4 bottom-0 h-[2px] rounded-t bg-[var(--accent)]" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Workspace Area */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Compact Primary Navigation Rail */}
        {!isFullscreen && !portrait && <NavRail />}

        {/* Persistent Player Workspace (kept mounted to preserve SoundFont & Web Worker state) */}
        <div
          className={cn(
            'min-h-0 min-w-0 flex-1 overflow-hidden',
            route === 'player' ? 'flex' : 'hidden',
          )}
        >
          {/* Left Panel: Course Outline in Book Study Mode, or Personal Library in standard Player */}
          {!isFullscreen &&
            sidebarOpen &&
            (isBookMode ? (
              <div className="hidden h-full lg:flex">
                <BookOutlineSidebar />
              </div>
            ) : (
              <>
                <div
                  className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                  onClick={() => setSidebarOpen(false)}
                />
                <div className="fixed inset-y-12 left-0 z-40 lg:static lg:inset-auto lg:z-auto">
                  <LibrarySidebar
                    onOpenImportPicker={openImportPicker}
                    onSelectComplete={() => {
                      if (portrait || window.innerWidth < 1024) {
                        setSidebarOpen(false);
                      }
                    }}
                  />
                </div>
              </>
            ))}

          {/* Central Tablature Workspace (always mounted; hidden on mobile when viewing Lesson/Outline tabs) */}
          <div
            className={cn(
              'isolate min-h-0 min-w-0 flex-1 overflow-hidden',
              isBookMode && mobileBookPane !== 'score'
                ? portrait ? 'hidden' : 'hidden lg:flex'
                : 'flex',
            )}
          >
            <NotationViewport
              onCinema={toggleFullscreen}
              active={route === 'player'}
              onOpenImportPicker={openImportPicker}
            />
          </div>

          {/* Dedicated Mobile Book Panes (< 1024px) — clean zero-overlap reading & outline */}
          {isBookMode && mobileBookPane === 'lesson' && (
            <div
              data-testid="mobile-book-lesson-pane"
              className="flex min-h-0 min-w-0 flex-1 overflow-hidden lg:hidden"
            >
              <LessonGuidePanel />
            </div>
          )}
          {isBookMode && mobileBookPane === 'outline' && (
            <div
              data-testid="mobile-book-outline-pane"
              className="flex min-h-0 min-w-0 flex-1 overflow-hidden lg:hidden"
            >
              <BookOutlineSidebar fullWidth onSelectExercise={() => setMobileBookPane('score')} />
            </div>
          )}

          {/* Right Panel: Lesson Guide + Mixer + Practice in Book Study Mode, or standard Mixer Inspector */}
          {!isFullscreen && mixerOpen && (
            <>
              <button
                aria-label={t('common.close')}
                className="fixed inset-0 z-30 bg-black/50 lg:hidden"
                onClick={() => setMixerOpen(false)}
              />
              <div className="practice-sheet">
                <TrackMixerPanel />
              </div>
            </>
          )}
        </div>

        {/* Lazy-loaded Secondary Studio Pages */}
        {route !== 'player' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            {route === 'home' && <HomePage onOpenImportPicker={openImportPicker} />}
            {route === 'library' && <LibraryPage onOpenImportPicker={openImportPicker} />}
            {route === 'books' && <BooksPage />}
            {route === 'song' && <SongDetailPage />}
            {route === 'practice' && <PracticePage />}
            {route === 'tools' && <ToolsPage />}
            {route === 'editor' && <TabEditorPage />}
            {route === 'settings' && <SettingsPage />}
          </Suspense>
        )}
      </main>

      {/* Persistent Playback Dock on Player view (keeps secondary pages spacious & clean) */}
      {route === 'player' && !isFullscreen && <TransportBar />}
      {route === 'player' && <LiveLayer />}

      {/* Dedicated Mobile Navigation Bar */}
      {!isFullscreen && !compact && <MobileBottomNav />}

      {/* Modals & Toasts */}
      <CommandPalette onOpenImportPicker={openImportPicker} />
      <ShortcutsModal open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <ToastContainer />

      {/* Global Drag & Drop Overlay */}
      {isWindowDragging && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-app)]/85 backdrop-blur-xs">
          <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-[var(--accent)] bg-[var(--bg-surface)] px-10 py-8 text-center shadow-lg">
            <Upload className="h-7 w-7 text-[var(--accent)]" />
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              {t('common.dropToOpen')}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{t('common.dropHint')}</p>
          </div>
        </div>
      )}
    </div>
  );
  return <PortraitContext.Provider value={portrait}>{shell}</PortraitContext.Provider>;
}

export default App;
