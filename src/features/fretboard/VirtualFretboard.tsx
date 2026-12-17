import { useLive, feedback } from '@/features/live/session';
import { FlipHorizontal2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  loadChordsDb,
  lookupChordBySymbol,
  positionToAbsoluteFrets,
  type ChordsDbPayload,
} from '@/services/chordsDbService';
import { useTranslation } from '@/i18n/useTranslation';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cn';
import { midiToNoteName } from '@/utils/musicMath';

const CHORD_OVERLAY_CHOICES = [
  'none',
  'C',
  'G',
  'D',
  'A',
  'E',
  'F',
  'Am',
  'Em',
  'Dm',
  'Bm',
  'Cmaj7',
  'Am7',
  'Dm7',
  'G7',
  'E7',
  'Fmaj7',
] as const;

const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15, 17, 19, 21, 24]);
const DOUBLE_INLAY_FRETS = new Set([12, 24]);

const SCALE_OVERLAYS: ReadonlyArray<{ id: string; label: string; rootPc: number; intervals: number[] }> = [
  { id: 'none', label: 'No Scale', rootPc: 0, intervals: [] },
  { id: 'em-pent', label: 'E Min Pent', rootPc: 4, intervals: [0, 3, 5, 7, 10] },
  { id: 'am-pent', label: 'A Min Pent', rootPc: 9, intervals: [0, 3, 5, 7, 10] },
  { id: 'dm-pent', label: 'D Min Pent', rootPc: 2, intervals: [0, 3, 5, 7, 10] },
  { id: 'c-major', label: 'C Major', rootPc: 0, intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'g-major', label: 'G Major', rootPc: 7, intervals: [0, 2, 4, 5, 7, 9, 11] },
];

const DEGREE_NAMES = ['R', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'] as const;

function computeFretPositions(
  fretCount: number,
  evenSpacing: boolean,
  nutX: number,
  usableWidth: number,
): number[] {
  const positions: number[] = [nutX];
  if (evenSpacing) {
    const step = usableWidth / fretCount;
    for (let f = 1; f <= fretCount; f += 1) {
      positions.push(nutX + step * f);
    }
    return positions;
  }

  const maxSpan = 1 - Math.pow(2, -fretCount / 12);
  for (let f = 1; f <= fretCount; f += 1) {
    const raw = 1 - Math.pow(2, -f / 12);
    positions.push(nutX + (raw / maxSpan) * usableWidth);
  }
  return positions;
}

export function VirtualFretboard() {
  const { t } = useTranslation();
  const score = usePlayerStore((s) => s.score);
  const renderedTrackIndices = usePlayerStore((s) => s.renderedTrackIndices);
  const activeBeat = usePlayerStore((s) => s.activeBeat);

  const preferences = useUiStore((s) => s.preferences);
  const updatePreferences = useUiStore((s) => s.updatePreferences);
  const setFretboardOpen = useUiStore((s) => s.setFretboardOpen);

  const [scaleId, setScaleId] = useState('none');
  const [chordSymbol, setChordSymbol] = useState<string>('none');
  const [chordVoicingIdx, setChordVoicingIdx] = useState(0);
  const [chordsDb, setChordsDb] = useState<ChordsDbPayload | null>(null);

  useEffect(() => {
    if (chordSymbol !== 'none' && !chordsDb) {
      void loadChordsDb().then((payload) => {
        if (payload) setChordsDb(payload);
      });
    }
  }, [chordSymbol, chordsDb]);

  const chordOverlayEntry = useMemo(
    () => (chordSymbol === 'none' ? null : lookupChordBySymbol(chordsDb, chordSymbol)),
    [chordsDb, chordSymbol],
  );

  const chordOverlayNotes = useMemo(() => {
    if (!chordOverlayEntry || chordOverlayEntry.positions.length === 0) return [];
    const pos = chordOverlayEntry.positions[chordVoicingIdx % chordOverlayEntry.positions.length]!;
    const absFrets = positionToAbsoluteFrets(pos);
    // chords-db frets are index 0 = Low E (6th string) .. index 5 = High E (1st string)
    // VirtualFretboard rowIdx 0 = highest string, rowIdx stringCount - 1 = lowest string
    const notes: Array<{ rowIdx: number; fret: number; finger: number }> = [];
    absFrets.forEach((fret, lowToHighIdx) => {
      if (fret < 0) return;
      const rowIdx = 5 - lowToHighIdx;
      if (rowIdx >= 0 && rowIdx < 6) {
        notes.push({ rowIdx, fret, finger: pos.fingers[lowToHighIdx] ?? 0 });
      }
    });
    return notes;
  }, [chordOverlayEntry, chordVoicingIdx]);

  const activeTrack = useMemo(() => {
    if (!score) return null;
    const primary = score.tracks[renderedTrackIndices[0] ?? 0];
    if (primary && !primary.isPercussion && primary.tuningMidi.length > 0) return primary;
    return score.tracks.find((t) => !t.isPercussion && t.tuningMidi.length > 0) ?? null;
  }, [score, renderedTrackIndices]);

  const tuningHighToLow = useMemo(
    () => (activeTrack?.tuningMidi.length ? activeTrack.tuningMidi : [64, 59, 55, 50, 45, 40]),
    [activeTrack],
  );

  const stringCount = tuningHighToLow.length;
  const capo = activeTrack?.capo ?? 0;
  const fretCount = preferences.fretboardFretCount;
  const leftHanded = preferences.fretboardLeftHanded;
  const evenSpacing = preferences.fretboardEvenSpacing;
  const labelMode = preferences.fretboardLabelMode;

  const scaleOverlay = useMemo(
    () => SCALE_OVERLAYS.find((s) => s.id === scaleId) ?? SCALE_OVERLAYS[0],
    [scaleId],
  );

  const waiting = useLive((s) => s.waiting);
  const activeMap = useMemo(() => {
    const map = new Map<string, { midi: number; noteName: string }>();
    const notes = waiting ? feedback.target?.notes : activeBeat?.activeNotes;
    if (!notes) return map;
    for (const n of notes) {
      const rowIndex = stringCount - n.stringNumber;
      if (rowIndex >= 0 && rowIndex < stringCount) {
        map.set(`${rowIndex}:${n.fret}`, { midi: n.midiNote, noteName: n.noteName });
      }
    }
    return map;
  }, [activeBeat, stringCount, waiting]);

  const upcomingMap = useMemo(() => {
    const map = new Map<string, { midi: number; noteName: string }>();
    if (!activeBeat || !preferences.fretboardShowUpcoming) return map;
    for (const n of activeBeat.upcomingNotes) {
      const rowIndex = stringCount - n.stringNumber;
      const key = `${rowIndex}:${n.fret}`;
      if (rowIndex >= 0 && rowIndex < stringCount && !activeMap.has(key)) {
        map.set(key, { midi: n.midiNote, noteName: n.noteName });
      }
    }
    return map;
  }, [activeBeat, preferences.fretboardShowUpcoming, stringCount, activeMap]);

  // Fluid viewBox fits cleanly inside 640px–1140px panes with ZERO horizontal overflow
  const svgWidth = 960;
  const rowSpacing = stringCount > 6 ? 17 : 20;
  const topPad = 18;
  const bottomPad = 22;
  const svgHeight = topPad + bottomPad + Math.max(1, stringCount - 1) * rowSpacing;
  const nutX = 48;
  const usableWidth = svgWidth - nutX - 18;

  const rawFretX = useMemo(
    () => computeFretPositions(fretCount, evenSpacing, nutX, usableWidth),
    [fretCount, evenSpacing, usableWidth],
  );

  const mapX = (x: number) => (leftHanded ? svgWidth - x : x);

  const fretCenterX = (fret: number): number => {
    if (fret === 0) return mapX(nutX - 18);
    const prev = rawFretX[fret - 1] ?? nutX;
    const curr = rawFretX[fret] ?? nutX;
    return mapX((prev + curr) / 2);
  };

  return (
    <section
      aria-label="Synchronized virtual guitar fretboard"
      data-testid="virtual-fretboard"
      className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      {/* Single-Row Ultra-Compact 34px Fretboard Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-1">
        <div className="flex min-w-0 items-center gap-2 text-[11px]">
          <span className="hidden font-medium text-[var(--text-primary)] xl:inline">
            {t('fretboard.title')}
          </span>
          <span className="truncate font-mono text-[10.5px] text-[var(--text-muted)]">
            {activeTrack ? `${activeTrack.name} · ${activeTrack.tuningLabel}` : 'E Standard'}
            {capo > 0 ? ` · Capo ${capo}` : ''}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 text-[10.5px]">
          <select
            aria-label="Chord overlay"
            data-testid="fretboard-chord-overlay"
            value={chordSymbol}
            onChange={(e) => {
              setChordSymbol(e.target.value);
              setChordVoicingIdx(0);
            }}
            className="h-6 min-w-[84px] rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[10.5px] text-[var(--text-secondary)] focus:outline-none cursor-pointer"
          >
            {CHORD_OVERLAY_CHOICES.map((ch) => (
              <option key={ch} value={ch}>
                {ch === 'none' ? 'No Chord' : `Chord: ${ch}`}
              </option>
            ))}
          </select>

          {chordOverlayEntry && chordOverlayEntry.positions.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setChordVoicingIdx((i) => (i + 1) % chordOverlayEntry.positions.length)
              }
              title="Cycle alternative chord voicing from chords-db"
              className="h-6 rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] px-1.5 font-mono text-[10px] font-medium text-[var(--accent)] cursor-pointer"
            >
              V{(chordVoicingIdx % chordOverlayEntry.positions.length) + 1}/
              {chordOverlayEntry.positions.length}
            </button>
          )}

          <select
            aria-label="Scale overlay"
            value={scaleId}
            onChange={(e) => setScaleId(e.target.value)}
            className="h-6 min-w-[92px] rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[10.5px] text-[var(--text-secondary)] focus:outline-none cursor-pointer"
          >
            {SCALE_OVERLAYS.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Fretboard label mode"
            value={labelMode}
            onChange={(e) =>
              updatePreferences({
                fretboardLabelMode: e.target.value as 'notes' | 'degrees' | 'none',
              })
            }
            className="hidden h-6 min-w-[84px] rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[10.5px] text-[var(--text-secondary)] focus:outline-none sm:block cursor-pointer"
          >
            <option value="notes">{t('fretboard.notes')}</option>
            <option value="degrees">{t('fretboard.degrees')}</option>
            <option value="none">{t('fretboard.dots')}</option>
          </select>

          <select
            aria-label="Fret count"
            value={fretCount}
            onChange={(e) => updatePreferences({ fretboardFretCount: Number(e.target.value) })}
            className="hidden h-6 min-w-[78px] rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] font-mono text-[10.5px] text-[var(--text-secondary)] focus:outline-none md:block cursor-pointer"
          >
            {[12, 15, 19, 22, 24].map((n) => (
              <option key={n} value={n}>
                {n} fr
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => updatePreferences({ fretboardEvenSpacing: !evenSpacing })}
            className={cn(
              'hidden h-6 rounded border px-2 text-[10px] font-medium transition-colors sm:inline-flex sm:items-center cursor-pointer',
              evenSpacing
                ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]',
            )}
          >
            {evenSpacing ? 'Even' : 'Scale'}
          </button>

          <button
            type="button"
            onClick={() => updatePreferences({ fretboardLeftHanded: !leftHanded })}
            aria-pressed={leftHanded}
            data-testid="fretboard-lefty-toggle"
            title="Mirror fretboard for left-handed players"
            className={cn(
              'inline-flex h-6 items-center gap-1 rounded border px-2 text-[10px] font-medium transition-colors cursor-pointer',
              leftHanded
                ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]',
            )}
          >
            <FlipHorizontal2 className="h-3 w-3" />
            <span className="hidden sm:inline">{leftHanded ? 'Lefty' : 'Righty'}</span>
          </button>

          <button
            type="button"
            onClick={() => setFretboardOpen(false)}
            aria-label="Close virtual fretboard"
            className="flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Fluid Zero-Overflow SVG Neck */}
      <div className="px-3 py-1.5">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="mx-auto block h-auto w-full max-w-[1080px] select-none"
          role="img"
          aria-label="Interactive guitar fretboard showing active and upcoming notes"
        >
          {/* Neck Wood / Ebony Plate */}
          <rect
            x={leftHanded ? 18 : nutX}
            y={topPad - 7}
            width={usableWidth}
            height={(stringCount - 1) * rowSpacing + 14}
            rx={3}
            fill="var(--fretboard-wood)"
            stroke="var(--border-strong)"
            strokeWidth={1}
          />

          {/* Nut */}
          <line
            x1={mapX(nutX)}
            y1={topPad - 7}
            x2={mapX(nutX)}
            y2={topPad + (stringCount - 1) * rowSpacing + 7}
            stroke="var(--text-primary)"
            strokeWidth={3.2}
          />

          {/* Fret Wires, Inlay Dots & Crisp High-Contrast Fret Numbers */}
          {Array.from({ length: fretCount }, (_, i) => i + 1).map((fret) => {
            const x = mapX(rawFretX[fret] ?? nutX);
            const cx = fretCenterX(fret);
            const midY = topPad + ((stringCount - 1) * rowSpacing) / 2;

            return (
              <g key={fret}>
                <line
                  x1={x}
                  y1={topPad - 7}
                  x2={x}
                  y2={topPad + (stringCount - 1) * rowSpacing + 7}
                  stroke="var(--fretboard-wire)"
                  strokeWidth={1.15}
                />
                {INLAY_FRETS.has(fret) && !DOUBLE_INLAY_FRETS.has(fret) && (
                  <circle cx={cx} cy={midY} r={3.2} fill="var(--fretboard-inlay)" opacity={0.55} />
                )}
                {DOUBLE_INLAY_FRETS.has(fret) && (
                  <>
                    <circle
                      cx={cx}
                      cy={midY - rowSpacing * 0.9}
                      r={3.2}
                      fill="var(--fretboard-inlay)"
                      opacity={0.6}
                    />
                    <circle
                      cx={cx}
                      cy={midY + rowSpacing * 0.9}
                      r={3.2}
                      fill="var(--fretboard-inlay)"
                      opacity={0.6}
                    />
                  </>
                )}
                {(INLAY_FRETS.has(fret) || fret === 1) && (
                  <text
                    x={cx}
                    y={svgHeight - 4}
                    textAnchor="middle"
                    fill="var(--text-secondary)"
                    fontSize={9.5}
                    fontWeight={500}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {fret}
                  </text>
                )}
              </g>
            );
          })}

          {/* Capo Bar */}
          {capo > 0 && capo <= fretCount && (
            <rect
              x={fretCenterX(capo) - 3.5}
              y={topPad - 9}
              width={7}
              height={(stringCount - 1) * rowSpacing + 18}
              rx={2.5}
              fill="var(--warning)"
              opacity={0.8}
            />
          )}

          {/* Strings & Tuning Labels */}
          {tuningHighToLow.map((openMidi, rowIdx) => {
            const y = topPad + rowIdx * rowSpacing;
            const strokeW = 0.9 + (rowIdx / Math.max(1, stringCount - 1)) * 1.3;
            const labelX = leftHanded ? svgWidth - 11 : 11;

            return (
              <g key={`str-${rowIdx}`}>
                <text
                  x={labelX}
                  y={y + 3.5}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize={10}
                  fontWeight={600}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {midiToNoteName(openMidi)}
                </text>
                <line
                  x1={leftHanded ? 18 : nutX}
                  y1={y}
                  x2={leftHanded ? svgWidth - nutX : svgWidth - 18}
                  y2={y}
                  stroke="var(--fretboard-string)"
                  strokeWidth={strokeW}
                  opacity={0.85}
                />
              </g>
            );
          })}

          {/* Scale Overlay Dots */}
          {scaleOverlay &&
            scaleOverlay.intervals.length > 0 &&
            tuningHighToLow.map((openMidi, rowIdx) => {
              const y = topPad + rowIdx * rowSpacing;
              return Array.from({ length: fretCount + 1 }, (_, fret) => {
                const midi = openMidi + capo + fret;
                const pc = ((midi % 12) + 12) % 12;
                const interval = (pc - scaleOverlay.rootPc + 12) % 12;
                if (!scaleOverlay.intervals.includes(interval)) return null;
                const isRoot = interval === 0;
                const cx = fretCenterX(fret);
                const text =
                  labelMode === 'degrees'
                    ? DEGREE_NAMES[interval]
                    : labelMode === 'notes'
                      ? midiToNoteName(midi)
                      : '';
                return (
                  <g key={`sc-${rowIdx}-${fret}`} opacity={isRoot ? 0.9 : 0.55}>
                    <circle
                      cx={cx}
                      cy={y}
                      r={isRoot ? 7 : 6}
                      fill={isRoot ? 'var(--bg-surface)' : 'var(--bg-app)'}
                      stroke={isRoot ? 'var(--accent)' : 'var(--text-secondary)'}
                      strokeWidth={isRoot ? 1.5 : 1}
                    />
                    {text && (
                      <text
                        x={cx}
                        y={y + 2.8}
                        textAnchor="middle"
                        fill={isRoot ? 'var(--accent)' : 'var(--text-primary)'}
                        fontSize={7.5}
                        fontWeight={600}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {text}
                      </text>
                    )}
                  </g>
                );
              });
            })}

          {/* Chord Voicing Overlay (tombatossals/chords-db MIT) */}
          {stringCount === 6 &&
            chordOverlayNotes.map((cnNote) => {
              if (cnNote.fret > fretCount) return null;
              const openMidi = tuningHighToLow[cnNote.rowIdx] ?? 40;
              const midi = openMidi + capo + cnNote.fret;
              const cx = fretCenterX(cnNote.fret);
              const cy = topPad + cnNote.rowIdx * rowSpacing;
              return (
                <g key={`ch-${cnNote.rowIdx}-${cnNote.fret}`} data-testid={`fretboard-chord-note-${cnNote.rowIdx}-${cnNote.fret}`}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={7.5}
                    fill={cnNote.fret === 0 ? 'var(--bg-surface)' : 'var(--warning)'}
                    stroke="var(--warning)"
                    strokeWidth={1.8}
                    opacity={0.92}
                  />
                  <text
                    x={cx}
                    y={cy + 2.8}
                    textAnchor="middle"
                    fill={cnNote.fret === 0 ? 'var(--warning)' : '#111111'}
                    fontSize={7.8}
                    fontWeight={700}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {labelMode === 'none'
                      ? cnNote.finger > 0
                        ? String(cnNote.finger)
                        : String(cnNote.fret)
                      : midiToNoteName(midi)}
                  </text>
                </g>
              );
            })}

          {/* Upcoming Beat Preview Notes */}
          {[...upcomingMap.entries()].map(([key, info]) => {
            const [rowStr, fretStr] = key.split(':');
            const rowIdx = Number(rowStr);
            const fret = Number(fretStr);
            if (fret > fretCount) return null;
            const cx = fretCenterX(fret);
            const cy = topPad + rowIdx * rowSpacing;
            return (
              <g key={`up-${key}`} opacity={0.82}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={8}
                  fill="var(--bg-surface)"
                  stroke="var(--accent)"
                  strokeWidth={1.5}
                  strokeDasharray="2.5 2"
                />
                {labelMode !== 'none' && (
                  <text
                    x={cx}
                    y={cy + 3}
                    textAnchor="middle"
                    fill="var(--accent)"
                    fontSize={8}
                    fontWeight={600}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {info.noteName}
                  </text>
                )}
              </g>
            );
          })}

          {/* Currently Played Active Notes */}
          {[...activeMap.entries()].map(([key, info]) => {
            const [rowStr, fretStr] = key.split(':');
            const rowIdx = Number(rowStr);
            const fret = Number(fretStr);
            if (fret > fretCount) return null;
            const cx = fretCenterX(fret);
            const cy = topPad + rowIdx * rowSpacing;
            const rootPc = scaleOverlay?.intervals.length
              ? scaleOverlay.rootPc
              : (tuningHighToLow[tuningHighToLow.length - 1] ?? 40) % 12;
            const interval = (((info.midi % 12) + 12) % 12 - rootPc + 12) % 12;
            const displayText =
              labelMode === 'degrees'
                ? DEGREE_NAMES[interval]
                : labelMode === 'notes'
                  ? info.noteName
                  : String(fret);

            return (
              <g key={`act-${key}`} data-testid={`fretboard-active-${rowIdx}-${fret}`}>
                {waiting && <circle className="live-fret" cx={cx} cy={cy} r={12} fill="none" stroke="var(--warning)" strokeWidth={2} />}
                <circle cx={cx} cy={cy} r={10} fill="var(--accent)" opacity={0.22} />
                <circle
                  cx={cx}
                  cy={cy}
                  r={8}
                  fill={fret === 0 ? 'var(--bg-surface)' : 'var(--accent)'}
                  stroke="var(--accent)"
                  strokeWidth={2}
                />
                <text
                  x={cx}
                  y={cy + 3}
                  textAnchor="middle"
                  fill={fret === 0 ? 'var(--accent)' : '#ffffff'}
                  fontSize={8}
                  fontWeight={700}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {displayText}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
