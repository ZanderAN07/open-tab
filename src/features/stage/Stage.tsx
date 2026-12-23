import { PortraitContext } from '@/hooks/useMobilePortrait';
import { feedback, useLive } from '@/features/live/session';
import { LiveButton } from '@/features/live/LivePlay';
import { useContext, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  CircleDashed,
  Hash,
  Minus,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  X,
  Metronome,
} from 'lucide-react';
import { useAudioStore } from '@/stores/audioStore';
import { getVibratoPreset } from '@/engines/vibratoPresets';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import { useTranslation } from '@/i18n/useTranslation';
import { lowerBound } from '@/engines/timeline';
import { interpolateTick } from './motion';
import { CinematicFretboard } from './CinematicFretboard';
import { ScrollingTabRibbon } from './ScrollingTabRibbon';
import '@fontsource/instrument-serif/latin-400.css';
import './stage.css';

const markerTick = (s: { tick: number }) => s.tick;
export default function Stage({ cinema, onExit }: { cinema: boolean; onExit: () => void }) {
  const portrait = useContext(PortraitContext);
  const { t, toggleLanguage, isZh } = useTranslation();
  const score = usePlayerStore((s) => s.score),
    engine = usePlayerStore((s) => s.engine),
    ready = usePlayerStore((s) => s.isPlayerReady);
  const index = usePlayerStore((s) => s.renderedTrackIndices[0] ?? 0),
    track = score?.tracks[index];
  const playing = usePlayerStore((s) => s.status === 'playing'),
    loop = usePlayerStore((s) => s.isLooping),
    speed = usePlayerStore((s) => s.playbackSpeed),
    metro = usePlayerStore((s) => s.metronomeEnabled);
  const timeline = useMemo(
    () => (ready && track ? engine?.getTrackTimeline(index) : null),
    [engine, index, track, ready],
  );
  const prefs = useUiStore((s) => s.preferences);
  const preset = useAudioStore((s) => s.vibratoPreset);
  const {
    stageWood: wood,
    stageVertical: vertical,
    stageNumbers: numbers,
    stageGhost: ghost,
    stageAngle: angle,
  } = prefs;
  const update = useUiStore.getState().updatePreferences;
  const flat = !angle;
  const ribbon = useRef<HTMLCanvasElement>(null),
    neck = useRef<HTMLCanvasElement>(null);
  const badge = useRef<HTMLDivElement>(null),
    progress = useRef<HTMLDivElement>(null),
    section = useRef<HTMLSpanElement>(null),
    hud = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const idle = useRef(0);
  const reveal = useCallback(() => {
    if (!cinema) return;
    clearTimeout(idle.current);
    hud.current?.classList.remove('quiet');
    if (cinema && playing)
      idle.current = window.setTimeout(() => hud.current?.classList.add('quiet'), 2400);
  }, [playing, cinema]);
  useEffect(() => {
    if (cinema) reveal();
    return () => clearTimeout(idle.current);
  }, [reveal, cinema]);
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
      strip = ScrollingTabRibbon(
        tab,
        badge.current!,
        timeline,
        track,
        t,
        prefs.stageLabels,
        prefs.stageAnnotations,
        portrait,
      );
      draw = CinematicFretboard(
        board,
        timeline,
        track,
        prefs,
        getVibratoPreset(preset).settings,
        portrait,
      );
    }
    const observer = new ResizeObserver(() => {
      resize();
      wake();
    });
    observer.observe(tab);
    let advancing = false;
    const liveSubscription = useLive.subscribe((s, p) => {
      if (s.waiting !== p.waiting || s.stats !== p.stats) wake();
    });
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
      const elapsed = status === 'playing' && advancing ? now - anchor : 0;
      const tick = interpolateTick(
        timeline,
        p.currentTick,
        elapsed,
        playbackSpeed,
        playbackRange?.endTick || p.endTick || Infinity,
      );
      const markers = timeline.sectionMarkers;
      const next = markers[lowerBound(markers, Math.floor(tick) + 1, markerTick) - 1]?.label ?? '';
      if (next !== label) {
        label = next;
        section.current!.textContent = label ? label + ' · ' : '';
      }
      progress.current!.style.transform =
        'scaleX(' + Math.min(1, timeline.timeAt(tick) / (timeline.timeAt(p.endTick) || 1)) + ')';
      let moving = false;
      if (playable && strip && draw) {
        const first = timeline.notes[0];
        if (skip.current && first) skip.current.hidden = first.startTick - tick < strip.lookAhead;
        strip.draw(tick);
        moving = draw(
          tick,
          Math.max(0, Math.min(64, now - last)),
          playbackSpeed,
          status === 'playing',
        );
      }
      last = now;
      if (moving || status === 'playing' || feedback.waiting || performance.now() < feedback.until)
        wake();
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
        (portrait || usePlayerStore.getState().status !== 'playing') &&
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
      liveSubscription();
      unsubscribe();
      observer.disconnect();
      cancelAnimationFrame(frame);
      tab.onpointerdown = tab.onpointermove = tab.onpointerup = tab.onwheel = null;
    };
  }, [timeline, track, playable, t, prefs, preset, portrait]);
  const actions = usePlayerStore.getState();
  const frameTitle = t(vertical ? 'stage.wide' : 'stage.vertical');
  const bpm = usePlayerStore((s) => Math.round(s.position.originalTempo * s.playbackSpeed));
  const controls = [
    [
      playing ? Pause : Play,
      t(playing ? 'transport.pause' : 'transport.play'),
      actions.playPause,
      undefined,
    ],
    [RotateCcw, t('transport.restart'), actions.restart, undefined],
    [Repeat, t('transport.loop'), actions.toggleLoop, loop],
    [Metronome, t('cmd.toggleMetronome'), actions.toggleMetronome, metro],
    [CircleDashed, t('stage.ghost'), () => update({ stageGhost: !ghost }), ghost],
    [Hash, t('stage.numbers'), () => update({ stageNumbers: !numbers }), numbers],
    [Minus, t('stage.flat'), () => update({ stageAngle: flat ? 32 : 0 }), flat],
  ] as const;
  return (
    <div
      className={cinema ? 'ot-stage cinema-stage' : 'ot-stage'}
      onPointerMove={reveal}
      onPointerDown={reveal}
      onFocus={reveal}
    >
      <main className={cinema && vertical ? 'vertical' : ''}>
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
          <h1
            lang={/\p{Script=Han}/u.test(score?.title ?? '') ? 'zh-CN' : 'en'}
            title={score?.title}
            style={{
              fontSize:
                'min(9cqh, ' + Math.min(10, 180 / Math.max(1, score?.title.length ?? 1)) + 'cqw)',
            }}
          >
            {score?.title}
          </h1>
          <p>
            <span ref={section} />
            {track?.name} · {bpm || score?.tempo} BPM · {Math.round(speed * 100)}%
          </p>
        </header>
        <canvas className="stage-tab" ref={ribbon} title={t('stage.seek')} />
        <button
          hidden
          ref={skip}
          className="stage-skip"
          onClick={() => actions.seekToTick(timeline?.notes[0]?.startTick ?? 0)}
        >
          {isZh ? '跳到首音' : 'Skip to first note'} <span aria-hidden>→</span>
        </button>
        <div className="stage-tech" ref={badge} />
        <canvas className="stage-neck" ref={neck} />
        {!playable && <strong>{!ready ? t('notation.loadingTab') : t('stage.empty')}</strong>}
      </main>
      {cinema && (
        <div className="stage-hud" ref={hud}>
          {controls.map(([Icon, label, run, on]) => (
            <button
              key={label}
              title={label}
              aria-label={label}
              aria-pressed={on}
              disabled={Icon === Play && !ready}
              onClick={run}
            >
              <Icon size={17} />
            </button>
          ))}
          <LiveButton />
          <select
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
          <button title={frameTitle} onClick={() => update({ stageVertical: !vertical })}>
            {frameTitle}
          </button>
          <select
            aria-label={t('stage.wood')}
            title={t('stage.wood')}
            value={wood}
            onChange={(e) =>
              useUiStore.getState().updatePreferences({ stageWood: e.target.value as typeof wood })
            }
          >
            {(['maple', 'rosewood', 'ebony'] as const).map((v) => (
              <option key={v} value={v}>
                {t(`stage.${v}`)}
              </option>
            ))}
          </select>
          <button title={t('topbar.languageSwitch')} onClick={toggleLanguage}>
            {isZh ? 'EN' : '中文'}
          </button>
          <button aria-label={t('stage.exit')} title={t('stage.exit') + ' (Esc)'} onClick={onExit}>
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
