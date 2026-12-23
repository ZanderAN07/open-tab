import { ChevronDown, Drum, Guitar, Piano } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from '@/i18n/useTranslation';
import type { TrackInfo } from '@/types/music';

interface Props {
  title?: string;
  tracks: TrackInfo[];
  selected: number;
  onSelect: (index: number) => void;
}

export function TrackPicker({ title, tracks, selected, onSelect }: Props) {
  const { isZh } = useTranslation();
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = tracks.find((track) => track.index === selected) ?? tracks[0]!;
  const label = isZh ? '当前音轨' : 'Active notation track';
  function row(track: TrackInfo) {
    const Icon = track.isPercussion ? Drum : track.instrumentProgram < 8 ? Piano : Guitar;
    return (
      <>
        <Icon size={15} />
        <span className="truncate">{track.name}</span>
        <small>{track.tuningLabel}</small>
        <i
          data-muted={track.isMuted}
          title={track.isMuted ? (isZh ? '已静音' : 'Muted') : isZh ? '已启用' : 'Active'}
        />
      </>
    );
  }
  return (
    <div className="track-picker">
      <button
        ref={trigger}
        data-testid="track-picker"
        popoverTarget="track-list"
        aria-label={(title ? title + ' · ' : '') + label + ' · ' + current.name}
        aria-haspopup="listbox"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            menu.current?.showPopover();
          }
        }}
      >
        {title ? (
          <span
            className="portrait-title"
            data-long={title.replace(/[\u3000-\uffff]/g, 'XX').length > 28 || undefined}
          >
            <strong data-testid="current-song-title">{title}</strong>
            <span>
              {current.name} · {current.tuningLabel} <ChevronDown size={12} />
            </span>
          </span>
        ) : (
          <>
            {row(current)}
            <ChevronDown size={12} />
          </>
        )}
      </button>
      {/* Retain the form control for native select integrations. */}
      <select
        id="topbar-track-select"
        data-testid="topbar-track-select"
        className="sr-only pointer-events-none"
        aria-hidden
        tabIndex={-1}
        value={selected}
        onChange={(e) => onSelect(+e.target.value)}
      >
        {tracks.map((t) => (
          <option key={t.index} value={t.index}>
            {t.name} ({t.tuningLabel})
          </option>
        ))}
      </select>
      <div
        id="track-list"
        popover="auto"
        className="studio-menu"
        ref={menu}
        role="listbox"
        aria-label={label}
        onToggle={(e) => {
          if (e.newState === 'open')
            menu.current?.querySelector<HTMLButtonElement>('[aria-selected=true]')?.focus();
        }}
        onKeyDown={(e) => {
          if (e.key === ' ') {
            e.stopPropagation();
            return;
          }
          const options = Array.from(e.currentTarget.querySelectorAll('button'));
          const i = options.indexOf(e.target as HTMLButtonElement);
          const next = (
            { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: options.length - 1 } as Record<
              string,
              number
            >
          )[e.key];
          if (next !== undefined) {
            e.preventDefault();
            e.stopPropagation();
            options[(next + options.length) % options.length]?.focus();
          }
        }}
      >
        {tracks.map((track) => (
          <button
            key={track.index}
            role="option"
            aria-selected={track.index === selected}
            onClick={() => {
              onSelect(track.index);
              menu.current?.hidePopover();
              trigger.current?.focus();
            }}
          >
            {row(track)}
          </button>
        ))}
      </div>
    </div>
  );
}
