import { interpolateTick } from './motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Settings2,
  SkipBack,
  SkipForward,
  Gauge,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  X,
} from 'lucide-react';
import { StagePractice, StageSettings } from './StagePanels';
import { getVibratoPreset } from '@/engines/vibratoPresets';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import { useTranslation } from '@/i18n/useTranslation';
import { lowerBound } from '@/engines/timeline';
import { CinematicFretboard, type BoardOptions } from './CinematicFretboard';
import { ScrollingTabRibbon } from './ScrollingTabRibbon';
import '@fontsource/instrument-serif/latin-400.css';
import './stage.css';

const markerTick = (s: { tick: number }) => s.tick;
export default function Stage() {
  const { t } = useTranslation();
  const score = usePlayerStore((s) => s.score),
    engine = usePlayerStore((s) => s.engine),
    ready = usePlayerStore((s) => s.isPlayerReady);
  const index = usePlayerStore((s) => s.renderedTrackIndices[0] ?? 0),
    track = score?.tracks[index];
  const playing = usePlayerStore((s) => s.status === 'playing'),
    loop = usePlayerStore((s) => s.isLooping),
    speed = usePlayerStore((s) => s.playbackSpeed),
    trainer = usePlayerStore((s) => s.trainer);
  const [panel, setPanel] = useState<'settings' | 'practice' | null>(null);
  const prefs = useUiStore((s) => s.preferences);
  const [portrait, setPortrait] = useState(() => innerHeight > innerWidth);
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduced(media.matches);
      setPortrait(innerHeight > innerWidth);
    };
    media.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    return () => {
      media.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);
  const vertical = prefs.stageFrame === 'vertical' || (prefs.stageFrame === 'auto' && portrait);
  const boardOptions = useMemo<BoardOptions>(
    () => ({
      camera: prefs.stageCamera,
      wood: prefs.stageWood,
      ghost: prefs.stageGhost,
      numbers: prefs.stageNumbers,
      vibration: prefs.stageVibration,
      expressive: prefs.stageExpressive,
      zoom: prefs.stageZoom && !reduced,
      left: prefs.fretboardLeftHanded,
      glow: prefs.stageGlow,
      intensity: reduced ? 0 : prefs.stageMotion,
      preset: getVibratoPreset(prefs.vibratoPreset).settings,
    }),
    [prefs, reduced],
  );
  const timeline = useMemo(
    () => (ready && track ? engine?.getTrackTimeline(index) : null),
    [engine, index, track, ready],
  );
  const ribbon = useRef<HTMLCanvasElement>(null),
    neck = useRef<HTMLCanvasElement>(null);
  const badge = useRef<HTMLDivElement>(null),
    progress = useRef<HTMLDivElement>(null),
    section = useRef<HTMLSpanElement>(null),
    hud = useRef<HTMLDivElement>(null);
  const idle = useRef(0);
  const reveal = useCallback(() => {
    clearTimeout(idle.current);
    hud.current?.classList.remove('quiet');
    if (playing && !panel)
      idle.current = window.setTimeout(() => hud.current?.classList.add('quiet'), 2400);
  }, [playing, panel]);
  useEffect(() => {
    reveal();
    function key(e: KeyboardEvent) {
      reveal();
      if (e.key === 'Escape' && panel) {
        e.stopImmediatePropagation();
        setPanel(null);
      }
    }
    window.addEventListener('keydown', key, true);
    return () => {
      clearTimeout(idle.current);
      window.removeEventListener('keydown', key, true);
    };
  }, [reveal, panel]);
  const playable = Boolean(timeline?.notes.length && track && track.tuningMidi.length > 1);
  useEffect(() => {
    const tab = ribbon.current!,
      board = neck.current!;
    tab.width = 0;
    board.width = 0;
    badge.current!.style.opacity = '0';
    section.current!.textContent = '';
    if (!timeline || !track) return;
    let frame = 0,
      anchor = performance.now(),
      last = anchor;
    let strip: ReturnType<typeof ScrollingTabRibbon>, draw: ReturnType<typeof CinematicFretboard>;
    function resize() {
      if (!playable || !track || !timeline) return;
      badge.current!.style.opacity = '0';
      strip = ScrollingTabRibbon(tab, badge.current!, timeline, track, t);
      draw = CinematicFretboard(board, timeline, track, boardOptions);
    }
    resize();
    const observer = new ResizeObserver(() => {
      resize();
      wake();
    });
    observer.observe(tab);
    let advancing = false;
    const unsubscribe = usePlayerStore.subscribe((s, prev) => {
      if (
        s.position !== prev.position ||
        s.status !== prev.status ||
        s.playbackSpeed !== prev.playbackSpeed
      ) {
        anchor = performance.now();
        const delta = s.position.currentTick - prev.position.currentTick;
        // Wait for the first advancing sample after startup, a seek or a loop.
        // An audio worker can spend several frames buffering before it plays.
        advancing = s.status === 'playing' && delta > 0;
        if (delta < 0) {
          // The external media pump can run after our RAF in the same frame.
          // Paint A immediately so B isn't displayed over the new downbeat.
          cancelAnimationFrame(frame);
          render(anchor);
        } else {
          wake();
        }
      }
    });
    let label = '';
    function wake() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function render(now: number) {
      frame = 0;
      if (!timeline) return;
      const { position: p, status, playbackSpeed, playbackRange } = usePlayerStore.getState();
      // Bound extrapolation during an audio stall. Each engine event resets the anchor,
      // including seeks, trainer speed changes and loop wraps.
      const tick = interpolateTick(
        timeline,
        p.currentTick,
        status === 'playing' && advancing ? now - anchor : 0,
        playbackSpeed,
        playbackRange?.endTick || p.endTick || Infinity,
      );
      const markers = timeline.sectionMarkers;
      const next = markers[lowerBound(markers, Math.floor(tick) + 1, markerTick) - 1]?.label ?? '';
      if (next !== label) {
        label = next;
        section.current!.textContent = label ? label + ' · ' : '';
      }
      progress.current!.style.transform = 'scaleX(' + Math.min(1, tick / (p.endTick || 1)) + ')';
      let moving = false;
      if (playable) {
        strip.draw(tick);
        moving = draw(
          tick,
          Math.max(0, Math.min(64, now - last)),
          playbackSpeed,
          status === 'playing',
        );
      }
      last = now;
      if (moving || status === 'playing') wake();
    }
    wake();
    let origin = 0,
      start = 0;
    function seek(tick: number) {
      const state = usePlayerStore.getState();
      state.seekToTick(Math.max(0, Math.min(tick, state.position.endTick || Infinity)));
    }
    tab.onpointerdown = (e) => {
      if (!playable) return;
      origin = e.clientX;
      start = usePlayerStore.getState().position.currentTick;
      tab.setPointerCapture(e.pointerId);
    };
    tab.onpointermove = (e) => {
      if (
        tab.hasPointerCapture(e.pointerId) &&
        usePlayerStore.getState().status !== 'playing' &&
        Math.abs(origin - e.clientX) > 3
      )
        seek(start + (origin - e.clientX) / strip.scale);
    };
    tab.onpointerup = (e) => {
      if (playable && Math.abs(origin - e.clientX) <= 3)
        seek(start + (e.offsetX - strip.head) / strip.scale);
    };
    tab.onwheel = (e) => {
      if (playable && usePlayerStore.getState().status !== 'playing')
        seek(usePlayerStore.getState().position.currentTick + (e.deltaX || e.deltaY) / strip.scale);
    };
    return () => {
      unsubscribe();
      observer.disconnect();
      cancelAnimationFrame(frame);
      tab.onpointerdown = tab.onpointermove = tab.onpointerup = tab.onwheel = null;
    };
  }, [timeline, track, playable, t, boardOptions]);
  const actions = usePlayerStore.getState();

  const bpm = usePlayerStore((s) => Math.round(s.position.originalTempo * s.playbackSpeed));
  const controls = [
    [RotateCcw, t('transport.restart'), actions.restart, undefined],
    [SkipBack, t('transport.prevBar'), actions.prevMeasure, undefined],
    [
      playing ? Pause : Play,
      t(playing ? 'transport.pause' : 'transport.play'),
      actions.playPause,
      undefined,
    ],
    [SkipForward, t('transport.nextBar'), actions.nextMeasure, undefined],
    [Repeat, t('transport.loop'), actions.toggleLoop, loop],
  ] as const;
  return (
    <div className="ot-stage" onPointerMove={reveal} onPointerDown={reveal} onFocus={reveal}>
      <main onPointerDown={() => setPanel(null)} className={vertical ? 'vertical' : ''}>
        <div className="stage-progress">
          <div ref={progress} />
        </div>
        <header>
          <div>
            <span>{score?.artist || 'OpenTab'}</span>
            <small>
              {track?.tuningLabel}
              {track?.capo ? ' · ' + t('stage.capo') + ' ' + track.capo : ''}
            </small>
          </div>
          <h1>{score?.title}</h1>
          <p>
            <span ref={section} />
            {track?.name} · {bpm || score?.tempo} BPM · {Math.round(speed * 100)}%
          </p>
        </header>
        <canvas className="stage-tab" ref={ribbon} title={t('stage.seek')} />
        <div className="stage-tech" ref={badge} />
        <canvas className="stage-neck" ref={neck} />
        {!playable && <strong>{!ready ? t('notation.loadingTab') : t('stage.empty')}</strong>}
      </main>
      <div className="stage-hud" ref={hud}>
        {panel && (
          <section className="stage-panel" aria-label={t(`stage.${panel}`)}>
            <div className="stage-caption">
              <h2>{t(`stage.${panel}`)}</h2>
              <button aria-label={t('stage.close')} onClick={() => setPanel(null)}>
                <X size={16} />
              </button>
            </div>
            {panel === 'settings' ? (
              <StageSettings vertical={vertical} reduced={reduced} />
            ) : (
              <StagePractice />
            )}
          </section>
        )}
        {trainer.enabled && (
          <output>
            {trainer.isResting ? t('stage.rest') : trainer.currentBpm + ' BPM'} →{' '}
            {trainer.targetBpm} BPM · {t('stage.rep')} {trainer.currentRep + 1}/
            {trainer.repsPerLevel}
          </output>
        )}
        {controls.map(([Icon, label, run, on]) => (
          <button
            className={Icon === Play || Icon === Pause ? 'stage-play' : ''}
            key={label}
            title={label}
            aria-label={label}
            aria-pressed={on}
            onClick={run}
          >
            <Icon size={17} />
          </button>
        ))}
        <select
          disabled={trainer.enabled}
          aria-label={t('stage.speed')}
          title={t('stage.speed')}
          value={speed}
          onChange={(e) => actions.setPlaybackSpeed(+e.target.value)}
        >
          {[...new Set([0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, speed])]
            .sort((a, b) => a - b)
            .map((s) => (
              <option key={s} value={s}>
                {Math.round(s * 100)}%
              </option>
            ))}
        </select>
        <select
          aria-label={t('stage.track')}
          title={t('stage.track')}
          value={index}
          onChange={(e) => actions.selectTrack(+e.target.value)}
        >
          {score?.tracks.map((a) => (
            <option key={a.index} value={a.index}>
              {a.name}
            </option>
          ))}
        </select>
        {(['practice', 'settings'] as const).map((name) => (
          <button
            key={name}
            aria-expanded={panel === name}
            title={t(`stage.${name}`)}
            aria-label={t(`stage.${name}`)}
            onClick={() => setPanel(panel === name ? null : name)}
          >
            {name === 'practice' ? <Gauge size={19} /> : <Settings2 size={19} />}
          </button>
        ))}
        <button
          aria-label={t('stage.exit')}
          title={t('stage.exit') + ' (Esc)'}
          onClick={useUiStore.getState().toggleStage}
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
}
