import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { lowerBound } from '@/engines/timeline';
import { useTranslation } from '@/i18n/useTranslation';
import { usePlayerStore } from '@/stores/playerStore';
import { usePracticeStore } from '@/stores/practiceStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { formatTimeMs, clamp } from '@/utils/musicMath';
import { Waveform } from './Waveform';
import { ZoomIn, ZoomOut, Repeat, ListMusic } from 'lucide-react';
const byTick = (s: { tick: number }) => s.tick;
const clock = (ms: number) => formatTimeMs(ms).padStart(5, '0');
export function Timeline() {
  const { isZh } = useTranslation();
  const id = useLibraryStore((s) => s.activeTabId);
  const saved = usePracticeStore((s) => s.savedLoops);
  const marks = useMemo(() => saved.filter((m) => m.tabId === id), [saved, id]);
  const score = usePlayerStore((s) => s.score),
    engine = usePlayerStore((s) => s.engine),
    ready = usePlayerStore((s) => s.isPlayerReady);
  const timeline = useMemo(
    () => (score && ready ? engine?.getTrackTimeline(0) : null),
    [score, ready, engine],
  );
  // Keep the moving thumb outside React. Only seconds and section changes
  // need to reconcile labels, even for high-frequency external media events.
  const seconds = usePlayerStore((s) => Math.floor(s.position.currentTimeMs / 1000));
  const endTick = usePlayerStore((s) => s.position.endTick);
  const endTime = usePlayerStore((s) => s.position.endTimeMs);
  const speed = usePlayerStore((s) => s.playbackSpeed);
  const range = usePlayerStore((s) => s.playbackRange);
  const { seekToTick, setLoopRangeTicks } = usePlayerStore.getState();
  const [zoom, setZoom] = useState(false);
  const [draft, setDraft] = useState<typeof range>(null);
  const drag = useRef<string | null>(null);
  const preview = useRef<HTMLOutputElement>(null);
  const total = timeline?.timeAt(endTick) || endTime * speed;
  const start = zoom && range && timeline ? timeline.timeAt(range.startTick) : 0;
  const end = zoom && range && timeline ? timeline.timeAt(range.endTick) : total;
  const span = end - start || 1;
  const percent = (tick: number) => (100 * ((timeline?.timeAt(tick) ?? 0) - start)) / span;
  const sections = timeline?.sectionMarkers ?? [];
  const current = usePlayerStore(
    (s) => lowerBound(sections, Math.floor(s.position.currentTick) + 1, byTick) - 1,
  );
  const loop = draft ?? range;
  const fill = useRef<HTMLDivElement>(null),
    slider = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = ({ position }: ReturnType<typeof usePlayerStore.getState>) => {
      const ms = timeline?.timeAt(position.currentTick) ?? position.currentTimeMs * speed;
      fill.current!.style.width = clamp(((ms - start) * 100) / span, 0, 100) + '%';
      slider.current!.setAttribute('aria-valuenow', String(Math.round(ms / speed)));
    };
    update(usePlayerStore.getState());
    return usePlayerStore.subscribe((s, prev) => {
      if (s.position !== prev.position) update(s);
    });
  }, [timeline, start, span, speed]);
  useEffect(
    () =>
      usePlayerStore.subscribe((s, prev) => {
        if (prev.playbackRange && !s.playbackRange) setZoom(false);
      }),
    [],
  );

  function move(e: PointerEvent<HTMLDivElement>) {
    if (!timeline || !total) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const ms = start + ratio * span;
    const tick = Math.round(timeline.tickAt(ms));
    const out = preview.current!;
    out.value = clock(ms / speed);
    out.style.left = clamp(rect.width * ratio, 32, rect.width - 32) + 'px';
    if (!drag.current) return;
    if (drag.current === 'seek') seekToTick(tick);
    else if (range)
      setDraft(
        drag.current === 'a'
          ? { ...range, startTick: Math.min(tick, range.endTick - 1) }
          : { ...range, endTick: Math.max(tick, range.startTick + 1) },
      );
  }
  const ticks = useMemo(
    () =>
      timeline?.measureTicks.filter((_, i, a) => i % Math.max(1, Math.ceil(a.length / 400)) === 0),
    [timeline],
  );
  return (
    <div className="transport-time">
      <div className="time-axis" data-testid="time-readout">
        <time>{clock(seconds * 1000)}</time>
        <div
          className="seek-strip"
          role="slider"
          tabIndex={0}
          aria-label={isZh ? '播放时间轴' : 'Playback timeline'}
          aria-valuemin={0}
          aria-valuemax={Math.round(total / speed)}
          ref={slider}
          data-testid="timeline-scrubber"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault();
              usePlayerStore.getState().seekByDeltaMs(e.key === 'ArrowLeft' ? -1000 : 1000);
            }
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = (e.target as HTMLElement).dataset.edge || 'seek';
            if (drag.current === 'seek') move(e);
          }}
          onPointerMove={move}
          onPointerCancel={() => {
            drag.current = null;
            setDraft(null);
          }}
          onPointerUp={() => {
            if (drag.current !== 'seek' && draft) setLoopRangeTicks(draft);
            drag.current = null;
            setDraft(null);
          }}
        >
          <Waveform start={start} end={end} />
          <div className="rail">
            <div ref={fill} />
          </div>
          {ticks?.map((tick) => {
            const x = percent(tick);
            return x >= 0 && x <= 100 ? <i key={tick} style={{ left: x + '%' }} /> : null;
          })}
          {loop && (
            <div
              data-testid="timeline-loop-indicator"
              className="loop-band"
              data-left-edge={percent(loop.startTick) < 5}
              data-right-edge={percent(loop.endTick) > 95}
              style={{
                left: percent(loop.startTick) + '%',
                width: percent(loop.endTick) - percent(loop.startTick) + '%',
              }}
            >
              <b
                title={'A ' + clock((timeline?.timeAt(loop.startTick) ?? 0) / speed)}
                data-edge="a"
              >
                A
              </b>
              <b title={'B ' + clock((timeline?.timeAt(loop.endTick) ?? 0) / speed)} data-edge="b">
                B
              </b>
            </div>
          )}
          {marks.map((mark) => {
            const x = percent(mark.startTick);
            return x < 0 || x > 100 ? null : (
              <button
                key={mark.id}
                className="saved-tick"
                title={mark.name}
                style={{ left: x + '%' }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => seekToTick(mark.startTick)}
              >
                ◆
              </button>
            );
          })}
          <output ref={preview} />
        </div>
        <time> / {clock(total / speed)}</time>
        {range && (
          <button
            className="zoom-loop"
            aria-label={isZh ? '缩放循环' : 'Zoom loop'}
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
          </button>
        )}
      </div>
      {!!sections.length && (
        <>
          <button
            className="section-button"
            popoverTarget="sections"
            title={isZh ? '乐段' : 'Sections'}
            aria-label={isZh ? '乐段' : 'Sections'}
          >
            <ListMusic size={14} />
          </button>
          <div className="sections studio-menu" popover="auto" id="sections">
            {sections.map((s, i) => (
              <button
                key={s.tick}
                aria-current={current === i}
                onClick={() => {
                  setZoom(false);
                  seekToTick(s.tick);
                }}
              >
                {s.label}
              </button>
            ))}
            {current >= 0 && (
              <button
                title={isZh ? '循环当前段落' : 'Loop current section'}
                onClick={() =>
                  setLoopRangeTicks({
                    startTick: sections[current]!.tick,
                    endTick: sections[current + 1]?.tick ?? endTick,
                  })
                }
              >
                <Repeat size={14} />
                {sections[current]!.label}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
