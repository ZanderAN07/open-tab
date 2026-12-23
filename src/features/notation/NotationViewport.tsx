import { PortraitContext, useNotationZoom } from '@/hooks/useMobilePortrait';
import { transportIntent } from '@/engines/liveTransport';
import {
  AudioWaveform,
  Maximize,
  Focus,
  AlertTriangle,
  AlignJustify,
  Columns2,
  Loader2,
  Music2,
  Upload,
  X,
} from 'lucide-react';

import { useContext, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { AlphaTabEngineAdapter } from '@/engines/AlphaTabEngineAdapter';
import { VirtualFretboard } from '@/features/fretboard/VirtualFretboard';
import { AudioSourceControl } from '@/features/player/AudioSourceControl';
import type { MessageKey } from '@/i18n/messages';
import { useTranslation } from '@/i18n/useTranslation';
import { useAudioStore } from '@/stores/audioStore';
import { useBookStore } from '@/stores/bookStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import type { NotationLayoutMode, StaveDisplayMode } from '@/types/music';
import { cn } from '@/utils/cn';

const Stage = lazy(() => import('@/features/stage/Stage'));
interface NotationViewportProps {
  active: boolean;
  onCinema: () => void;
  onOpenImportPicker: () => void;
}

const ONBOARDING_DISMISSED_KEY = 'opentab.onboardingDismissed.v1';

const STAVE_OPTIONS: ReadonlyArray<{ id: StaveDisplayMode; labelKey: MessageKey }> = [
  { id: 'tab', labelKey: 'notation.tabOnly' },
  { id: 'score', labelKey: 'notation.scoreOnly' },
  { id: 'scoreTab', labelKey: 'notation.tabAndScore' },
];

export function NotationViewport({ active, onCinema, onOpenImportPicker }: NotationViewportProps) {
  const { t, isZh } = useTranslation();
  const [onboardingDismissed, setOnboardingDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(ONBOARDING_DISMISSED_KEY) === '1';
    } catch {
      return true;
    }
  });
  const dismissOnboarding = () => {
    setOnboardingDismissed(true);
    try {
      window.localStorage.setItem(ONBOARDING_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };
  const isBookStudy = useBookStore((s) => Boolean(s.activeStudy));
  const view = useUiStore((s) => s.preferences.playerView);
  const cinema = useUiStore((s) => s.isFullscreen);
  const stage = view === 'stage';
  const ui = useUiStore.getState();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const notationHostRef = useRef<HTMLDivElement>(null);
  const adapterRef = useRef<AlphaTabEngineAdapter | null>(null);
  const pendingScrollResetRef = useRef(false);
  const headerGuard = useRef<AbortController | null>(null);

  useEffect(() => {
    const { staveMode, setStaveMode } = usePlayerStore.getState();
    if (view !== 'stage' && view !== staveMode) {
      pendingScrollResetRef.current = true;
      setStaveMode(view);
    }
  }, [view]);

  useEffect(() => () => headerGuard.current?.abort(), []);

  // Both restoring the cursor and finishing a fresh engraving can start a
  // smooth scroll to staff 1. Ignore stale compositor frames during that
  // transition only. A manual scroll or playback always takes precedence.
  function showScoreHeader() {
    headerGuard.current?.abort();
    const element = scrollContainerRef.current;
    if (!element) return;
    const guard = new AbortController();
    headerGuard.current = guard;
    const cancel = () => guard.abort();
    const reset = () => {
      const { status, position } = usePlayerStore.getState();
      if (status === 'playing' || position.currentBarIndex !== 0) return cancel();
      element.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };
    const options = { signal: guard.signal, passive: true };
    for (const event of ['wheel', 'pointerdown', 'touchstart', 'keydown']) {
      element.addEventListener(event, cancel, options);
    }
    element.addEventListener('scroll', reset, options);
    const timer = window.setTimeout(cancel, 350);
    guard.signal.addEventListener('abort', () => window.clearTimeout(timer));
    reset();
  }

  const activePayload = useLibraryStore((s) => s.activePayload);
  const isLoadingTab = useLibraryStore((s) => s.isLoadingTab);
  const loadError = useLibraryStore((s) => s.loadError);
  const clearLoadError = useLibraryStore((s) => s.clearLoadError);

  const isRendering = usePlayerStore((s) => s.isRendering);
  const isSoundFontLoaded = usePlayerStore((s) => s.isSoundFontLoaded);
  const soundFontProgress = usePlayerStore((s) => s.soundFontProgress);
  const score = usePlayerStore((s) => s.score);
  const engineError = usePlayerStore((s) => s.engineError);
  const clearEngineError = usePlayerStore((s) => s.clearEngineError);

  const portrait = useContext(PortraitContext);
  const layoutMode = usePlayerStore((s) => (portrait ? 'page' : s.layoutMode));
  const stretchForce = usePlayerStore((s) => s.stretchForce);

  const setLayoutMode = usePlayerStore((s) => s.setLayoutMode);
  const setStretchForce = usePlayerStore((s) => s.setStretchForce);

  const zoom = useNotationZoom();
  const focus = useUiStore((s) => s.portraitFocus);
  const focusLabel = focus
    ? isZh
      ? '退出专注'
      : 'Exit focus'
    : isZh
      ? '专注练习'
      : 'Focus practice';
  const fretboardOpen = useUiStore((s) => s.fretboardOpen);

  const theme = useUiStore((s) => s.theme);
  const notationThemePref = useUiStore((s) => s.preferences.notationTheme);
  const effectiveNotationTheme = notationThemePref === 'match' ? theme : notationThemePref;

  useEffect(() => {
    const container = notationHostRef.current;
    const scrollElement = scrollContainerRef.current;
    if (!container || !scrollElement) return;

    const adapter = new AlphaTabEngineAdapter();
    adapterRef.current = adapter;

    const ui = useUiStore.getState();
    const player = usePlayerStore.getState();
    const audio = useAudioStore.getState();

    adapter.mount({
      container,
      scrollElement,
      theme: ui.getEffectiveNotationTheme(),
      zoom: ui.zoom,
      staveMode: player.staveMode,
      layoutMode: player.layoutMode,
      stretchForce: player.stretchForce,
      vibratoPreset: audio.vibratoPreset,
      toneConfig: audio.toneConfig,
      handlers: {
        onScoreLoaded: (loadedScore, renderedTracks) => {
          const currentTabId = useLibraryStore.getState().activeTabId ?? '';
          if (!currentTabId.startsWith('book:')) {
            useBookStore.getState().clearActiveStudy();
          }
          usePlayerStore.getState().handleScoreLoaded(loadedScore, renderedTracks, currentTabId);
          void useAudioStore
            .getState()
            .syncActiveTabAudio(currentTabId, loadedScore.hasEmbeddedBackingTrack);
          pendingScrollResetRef.current = true;
        },
        onRenderStarted: () => usePlayerStore.getState().handleRenderStarted(),
        onRenderFinished: () => {
          usePlayerStore.getState().handleRenderFinished();
          // alphaTab centers score headings without wrapping. Fit only overflowing
          // headings, keeping the scale and hit targets of the music unchanged.
          const firstPage = container.querySelector('svg');
          if (firstPage) {
            const headings = firstPage.querySelectorAll<SVGTextElement>(
              'text[text-anchor="middle"]',
            );
            for (const text of headings) {
              const center = Number(text.getAttribute('x'));
              if (
                Math.abs(center - firstPage.width.baseVal.value / 2) > 1 ||
                Number(text.getAttribute('y')) > 80
              )
                continue;
              const width = text.getComputedTextLength();
              const available = center * 2 - 16;
              if (available > 0 && width > available) {
                text.style.fontSize =
                  (parseFloat(getComputedStyle(text).fontSize) * available) / width + 'px';
              }
            }
          }
          if (pendingScrollResetRef.current) {
            pendingScrollResetRef.current = false;
            showScoreHeader();
          }
        },
        onSoundFontLoadProgress: (loaded, total) =>
          usePlayerStore.getState().handleSoundFontProgress(loaded, total),
        onSoundFontLoaded: () => usePlayerStore.getState().handleSoundFontLoaded(),
        onPlayerLoading: () => usePlayerStore.setState({ isPlayerReady: false }),
        onPlayerReady: () => usePlayerStore.getState().handlePlayerReady(),
        onPlayerStateChanged: (status) =>
          usePlayerStore.getState().handlePlayerStateChanged(status),
        onSongEnded: () => transportIntent('end'),
        onLoopWrapped: () => usePlayerStore.getState().handleLoopWrapped(),
        onPositionChanged: (position) => usePlayerStore.getState().handlePositionChanged(position),
        onBeatChanged: (beat) => usePlayerStore.getState().handleBeatChanged(beat),
        onPlaybackRangeChanged: (range) =>
          usePlayerStore.getState().handlePlaybackRangeChanged(range),
        onToneChainStateChanged: (attached) =>
          useAudioStore.getState().setToneChainAttached(attached),
        onError: (error) => usePlayerStore.getState().handleEngineError(error),
      },
    });

    player.attachEngine(adapter);
    void useAudioStore.getState().initAudioStore();

    return () => {
      usePlayerStore.getState().detachEngine();
      adapter.dispose();
      adapterRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!activePayload || !adapterRef.current) return;
    usePlayerStore.getState().clearEngineError();
    adapterRef.current.loadScore(activePayload.bytes, [0]);
  }, [activePayload]);

  useEffect(() => {
    adapterRef.current?.setLayoutMode(layoutMode);
  }, [layoutMode]);

  useEffect(() => {
    adapterRef.current?.setZoom(zoom);
  }, [zoom]);

  useEffect(() => {
    adapterRef.current?.setTheme(effectiveNotationTheme);
  }, [effectiveNotationTheme]);

  const wasStage = useRef(stage);
  useEffect(() => {
    adapterRef.current?.setNotationVisualSync(!(active && stage));
    if (active && wasStage.current && !stage) showScoreHeader();
    else headerGuard.current?.abort();
    wasStage.current = stage;
  }, [active, stage]);

  const activeError = loadError || engineError?.message;
  const activeErrorDetails = engineError?.details;

  const surfaceClass =
    effectiveNotationTheme === 'paper'
      ? 'notation-surface-paper'
      : effectiveNotationTheme === 'light'
        ? 'notation-surface-light'
        : 'notation-surface-dark';

  return (
    <section
      aria-label="Interactive tablature workspace"
      className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-app)]"
    >
      {/* Slim Contextual Book Study Strip (visible only when studying a Book exercise) */}

      {/* Ultra-quiet 36px Notation Display Toolbar */}
      <div
        hidden={cinema}
        className="viewbar flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[11px]"
      >
        <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
          <button
            aria-pressed={stage}
            data-testid="view-stage"
            className="flex shrink-0 items-center gap-1 px-1.5 hover:text-[var(--accent)]"
            title={t('stage.toggle') + ' (S)'}
            onClick={() => ui.showStage()}
          >
            <Music2 size={13} />
            {t('stage.title')}
          </button>
          <div
            role="group"
            aria-label="Notation display mode"
            className="flex shrink-0 items-center rounded-md bg-[var(--bg-app)] p-0.5"
          >
            {STAVE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => ui.updatePreferences({ playerView: opt.id })}
                aria-pressed={view === opt.id}
                data-testid={`stave-mode-${opt.id}`}
                className={cn(
                  'whitespace-nowrap rounded px-2 py-0.5 text-[10.5px] font-medium transition-colors cursor-pointer',
                  view === opt.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
                )}
              >
                {t(opt.labelKey)}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Scroll layout mode"
            className={
              stage
                ? 'hidden'
                : 'hidden shrink-0 items-center rounded-md bg-[var(--bg-app)] p-0.5 sm:flex'
            }
          >
            {(
              [
                { id: 'page', label: t('notation.vertical'), icon: AlignJustify },
                { id: 'horizontal', label: t('notation.horizontal'), icon: Columns2 },
              ] as Array<{ id: NotationLayoutMode; label: string; icon: typeof AlignJustify }>
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => setLayoutMode(id)}
                data-testid={`layout-mode-${id}`}
                className={cn(
                  'inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[10.5px] font-medium transition-colors cursor-pointer',
                  layoutMode === id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
                )}
              >
                <Icon className="h-3 w-3" />
                <span className="hidden 2xl:inline">{label}</span>
              </button>
            ))}
          </div>

          <select
            aria-label="Measure spacing"
            value={String(stretchForce)}
            onChange={(e) => setStretchForce(Number(e.target.value))}
            className={
              stage
                ? 'hidden'
                : 'hidden h-6 min-w-[88px] shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[10.5px] text-[var(--text-secondary)] focus:border-[var(--border-strong)] focus:outline-none xl:block cursor-pointer'
            }
          >
            <option value="0.8">{t('notation.compact')}</option>
            <option value="1">{t('notation.standard')}</option>
            <option value="1.3">{t('notation.wide')}</option>
          </select>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {(!isSoundFontLoaded || isRendering || isLoadingTab) && (
            <span
              data-testid="notation-status-banner"
              className="hidden xl:inline-flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-muted)]"
            >
              <Loader2 className="h-3 w-3 animate-spin text-[var(--accent)]" />
              {isLoadingTab
                ? t('notation.loadingTab')
                : isRendering
                  ? t('notation.rendering')
                  : t('notation.audioProgress', { percent: soundFontProgress })}
            </span>
          )}

          {portrait ? (
            <button
              data-testid="audio-studio-trigger"
              aria-label={isZh ? '音频工作室' : 'Audio Studio'}
              onClick={() => ui.setInspectorTab('audio')}
            >
              <AudioWaveform size={18} className="text-[var(--accent)]" />
            </button>
          ) : (
            <AudioSourceControl />
          )}
          <button
            className="focus-practice"
            title={focusLabel}
            aria-label={focusLabel}
            aria-pressed={portrait ? focus : undefined}
            onClick={() => {
              if (portrait) useUiStore.setState({ portraitFocus: !focus });
              ui.setMixerOpen(false);
              ui.setSidebarOpen(false);
              ui.setMobileBookPane('score');
            }}
          >
            {portrait && focus ? <X size={19} /> : <Focus size={18} />}
          </button>
          <button
            aria-label={isZh ? '影院' : 'Cinema'}
            className="cinema"
            data-testid="toggle-stage"
            onClick={onCinema}
            title={isZh ? '影院全屏 (F)' : 'Cinema (F)'}
          >
            <Maximize size={15} />
            <span>{isZh ? '影院' : 'Cinema'}</span>
          </button>
        </div>
      </div>

      {/* Quiet first-visit onboarding hint (permanently dismissible, hidden in cinema/book mode) */}
      {!portrait && !cinema && !isBookStudy && !onboardingDismissed && (
        <div data-testid="onboarding-hint-bar" className="import-hint" title={t('onboarding.keys')}>
          <p className="min-w-0 truncate">{t('onboarding.hint')}</p>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                dismissOnboarding();
                onOpenImportPicker();
              }}
              className="inline-flex items-center gap-1 font-semibold"
            >
              <Upload className="h-3 w-3" />
              {t('onboarding.importAction')}
            </button>
            <button
              type="button"
              onClick={dismissOnboarding}
              aria-label={t('onboarding.dismiss')}
              title={t('onboarding.dismiss')}
              data-testid="dismiss-onboarding-button"
              className="p-1"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Error banner */}
      {activeError && (
        <div
          role="alert"
          data-testid="notation-error-banner"
          className="mx-4 mt-3 flex items-start justify-between gap-4 rounded-md border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-2.5 text-xs text-[var(--text-primary)]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" />
            <div>
              <p className="font-medium text-[var(--danger)]">{activeError}</p>
              {activeErrorDetails && (
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {activeErrorDetails}
                </p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearLoadError();
              clearEngineError();
            }}
          >
            Dismiss
          </Button>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 flex-col">
        {active && stage && score && (
          <Suspense fallback={null}>
            <Stage cinema={cinema} onExit={onCinema} />
          </Suspense>
        )}
        {/* Score Canvas — the central hero */}
        <div
          inert={stage && !!score}
          style={
            stage && score ? { opacity: 0, visibility: 'hidden', pointerEvents: 'none' } : undefined
          }
          ref={scrollContainerRef}
          data-testid="notation-scroll-container"
          className={cn(
            'relative flex-1 overflow-y-auto overflow-x-auto px-1 pt-5 pb-4 transition-colors sm:px-4 lg:px-6',
            surfaceClass,
          )}
        >
          {!activePayload && !isLoadingTab && !score && (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center py-20 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--bg-elevated)]">
                <Music2 className="h-5 w-5 text-[var(--accent)]" />
              </div>
              <h2 className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
                Open a Guitar Pro or MusicXML file
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                Choose an original study from the library or import your own GP3, GP4, GP5, GPX, GP,
                or MusicXML file locally.
              </p>
              <Button variant="accent" className="mt-4" onClick={onOpenImportPicker}>
                <Upload className="h-3.5 w-3.5" />
                Import Local File
              </Button>
            </div>
          )}

          <div
            ref={notationHostRef}
            data-testid="alphatab-surface"
            className={cn(
              'min-h-[300px] pb-20',
              layoutMode === 'page' ? 'mx-auto max-w-[1040px]' : 'w-max',
            )}
          />
        </div>

        {/* Expandable Synchronized Virtual Fretboard */}
      </div>
      {!stage && fretboardOpen && <VirtualFretboard />}
    </section>
  );
}
