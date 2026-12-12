import { Loader2, Upload } from 'lucide-react';
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
} from 'react';
import { MobileBottomNav, NavRail } from '@/components/layout/NavRail';
import { TopBar } from '@/components/layout/TopBar';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { ShortcutsModal } from '@/components/ui/ShortcutsModal';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { LibrarySidebar } from '@/features/library/LibrarySidebar';
import { TrackMixerPanel } from '@/features/mixer/TrackMixerPanel';
import { NotationViewport } from '@/features/notation/NotationViewport';
import { TransportBar } from '@/features/player/TransportBar';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useThemeSync } from '@/hooks/useThemeSync';
import { useLibraryStore } from '@/stores/libraryStore';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cn';
import { FILE_ACCEPT_STRING } from '@/utils/fileValidation';

// Lazy-load secondary pages so startup and notation playback stay lean
const HomePage = lazy(() =>
  import('@/features/home/HomePage').then((m) => ({ default: m.HomePage })),
);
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
  return (
    <div className="flex flex-1 items-center justify-center bg-[var(--bg-app)] text-xs text-[var(--text-muted)]">
      <Loader2 className="mr-2 h-4 w-4 animate-spin text-[var(--accent)]" />
      Loading workspace…
    </div>
  );
}

export function App() {
  useThemeSync();

  const shellRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [isWindowDragging, setIsWindowDragging] = useState(false);

  const initLibrary = useLibraryStore((s) => s.initLibrary);
  const importFiles = useLibraryStore((s) => s.importFiles);

  const route = useUiStore((s) => s.route);
  const setRoute = useUiStore((s) => s.setRoute);
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const mixerOpen = useUiStore((s) => s.mixerOpen);
  const setMixerOpen = useUiStore((s) => s.setMixerOpen);
  const shortcutsOpen = useUiStore((s) => s.shortcutsOpen);
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen);
  const isFullscreen = useUiStore((s) => s.isFullscreen);
  const setIsFullscreen = useUiStore((s) => s.setIsFullscreen);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    void initLibrary();
  }, [initLibrary]);

  useEffect(() => {
    const syncViewportDrawers = () => {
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
          title: `Imported ${summary.importedCount} tab file${summary.importedCount === 1 ? '' : 's'}`,
          variant: 'success',
        });
        setRoute('player');
      } else if (summary.duplicateCount > 0) {
        pushToast({
          title: 'File already in Local Library',
          description: 'Opened the existing local copy.',
          variant: 'info',
        });
        setRoute('player');
      }
    },
    [importFiles, pushToast, setRoute],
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

  return (
    <div
      ref={shellRef}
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
      <TopBar onToggleFullscreen={toggleFullscreen} />

      {/* Main Workspace Area */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Compact Primary Navigation Rail */}
        {!isFullscreen && <NavRail />}

        {/* Persistent Player Workspace (kept mounted to preserve SoundFont & Web Worker state) */}
        <div
          className={cn(
            'min-h-0 min-w-0 flex-1 overflow-hidden',
            route === 'player' ? 'flex' : 'hidden',
          )}
        >
          {!isFullscreen && sidebarOpen && (
            <>
              <div
                className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
              <div className="fixed inset-y-12 left-0 z-40 lg:static lg:inset-auto lg:z-auto">
                <LibrarySidebar
                  onOpenImportPicker={openImportPicker}
                  onSelectComplete={() => {
                    if (window.innerWidth < 1024) {
                      setSidebarOpen(false);
                    }
                  }}
                />
              </div>
            </>
          )}

          <NotationViewport onOpenImportPicker={openImportPicker} />

          {!isFullscreen && mixerOpen && (
            <>
              <div
                className="fixed inset-0 z-30 bg-black/40 xl:hidden"
                onClick={() => setMixerOpen(false)}
              />
              <div className="fixed inset-y-12 right-0 z-40 xl:static xl:inset-auto xl:z-auto">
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
      {route === 'player' && <TransportBar />}

      {/* Dedicated Mobile Navigation Bar */}
      {!isFullscreen && <MobileBottomNav />}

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
              Drop tablature files to open locally
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Supports Guitar Pro (GP3, GP4, GP5, GPX, GP) and MusicXML · Private in browser
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
