import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Guitar,
  Mic,
  MicOff,
  Music,
  Play,
  Square,
  Star,
  Timer,
  Volume2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import {
  formatChordSymbol,
  loadChordsDb,
  lookupChordBySymbol,
  type ChordsDbEntry,
  type ChordsDbPayload,
  type ChordsDbPosition,
} from '@/services/chordsDbService';
import { useTranslation } from '@/i18n/useTranslation';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cn';
import {
  CHORD_LIBRARY,
  CHROMATIC_NOTES,
  CIRCLE_OF_FIFTHS,
  SCALES,
  STANDARD_GUITAR_MIDI_LOW_TO_HIGH,
  getScaleNoteNames,
  playPluckedMidiNotes,
  voicingToMidiNotes,
} from '@/utils/musicTheory';
import {
  TUNER_PRESETS,
  detectPitchHz,
  frequencyToNoteInfo,
  midiToFrequencyHz,
  type PitchNoteInfo,
} from '@/utils/pitchDetection';

type ToolTab = 'tuner' | 'metronome' | 'chords' | 'theory';
type AccentLevel = 0 | 1 | 2;

const FAV_CHORDS_KEY = 'opentab.favoriteChords.v1';
const SCALE_INLAYS = new Set([3, 5, 7, 9, 12, 15]);

function loadFavoriteChords(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAV_CHORDS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function computeProportionalFrets(count: number, startX: number, width: number): number[] {
  const xs = [startX];
  const maxSpan = 1 - Math.pow(2, -count / 12);
  for (let f = 1; f <= count; f += 1) {
    xs.push(startX + ((1 - Math.pow(2, -f / 12)) / maxSpan) * width);
  }
  return xs;
}

function ChordDiagramSvg({ position }: { position: ChordsDbPosition }) {
  const baseFret = position.baseFret > 1 ? position.baseFret : 1;
  const maxRelFret = Math.max(4, ...position.frets.filter((f) => f > 0));
  const rowCount = Math.min(5, Math.max(4, maxRelFret));
  const rowHeight = rowCount > 4 ? 18 : 22;
  const gridBottom = 24 + rowCount * rowHeight;

  return (
    <svg viewBox="0 0 124 128" className="mx-auto h-28 w-28 select-none">
      {baseFret > 1 && (
        <text
          x={4}
          y={24 + rowHeight * 0.65}
          fill="var(--text-secondary)"
          fontSize={9.5}
          fontWeight={600}
          fontFamily="JetBrains Mono, monospace"
        >
          {baseFret}fr
        </text>
      )}

      {/* Nut */}
      <line
        x1={28}
        y1={24}
        x2={108}
        y2={24}
        stroke="var(--text-primary)"
        strokeWidth={baseFret === 1 ? 3.5 : 1.3}
      />

      {/* Fret rows */}
      {Array.from({ length: rowCount }, (_, i) => i + 1).map((row) => (
        <line
          key={row}
          x1={28}
          y1={24 + row * rowHeight}
          x2={108}
          y2={24 + row * rowHeight}
          stroke="var(--border-strong)"
          strokeWidth={1.1}
        />
      ))}

      {/* 6 vertical strings */}
      {[0, 1, 2, 3, 4, 5].map((sIdx) => {
        const x = 28 + sIdx * 16;
        return (
          <line
            key={`s-${sIdx}`}
            x1={x}
            y1={24}
            x2={x}
            y2={gridBottom}
            stroke="var(--text-secondary)"
            strokeWidth={1.1}
            opacity={0.7}
          />
        );
      })}

      {/* Barre bars */}
      {position.barres.map((barreFret) => {
        if (barreFret <= 0 || barreFret > rowCount) return null;
        const touching = position.frets
          .map((f, idx) => (f === barreFret ? idx : -1))
          .filter((idx) => idx >= 0);
        if (touching.length < 2) return null;
        const startIdx = touching[0]!;
        const endIdx = touching[touching.length - 1]!;
        const x1 = 28 + startIdx * 16;
        const x2 = 28 + endIdx * 16;
        const cy = 24 + (barreFret - 0.5) * rowHeight;
        return (
          <rect
            key={`barre-${barreFret}`}
            x={x1 - 6}
            y={cy - 5.5}
            width={x2 - x1 + 12}
            height={11}
            rx={5.5}
            fill="var(--accent)"
            opacity={0.92}
          />
        );
      })}

      {/* Open / Muted indicators & fretted dots with finger numbers */}
      {[0, 1, 2, 3, 4, 5].map((sIdx) => {
        const x = 28 + sIdx * 16;
        const fret = position.frets[sIdx] ?? -1;
        const finger = position.fingers[sIdx] ?? 0;
        const cy = 24 + (fret - 0.5) * rowHeight;
        return (
          <g key={`d-${sIdx}`}>
            {fret === -1 && (
              <text
                x={x}
                y={16}
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize={12}
                fontWeight={600}
              >
                ×
              </text>
            )}
            {fret === 0 && (
              <circle
                cx={x}
                cy={12.5}
                r={4.2}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1.8}
              />
            )}
            {fret > 0 && fret <= rowCount && (
              <>
                <circle cx={x} cy={cy} r={6.2} fill="var(--accent)" />
                {finger > 0 && (
                  <text
                    x={x}
                    y={cy + 2.8}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={7.8}
                    fontWeight={700}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {finger}
                  </text>
                )}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function midiNotesToPitchNames(midi: number[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const m of midi) {
    const name = CHROMATIC_NOTES[((m % 12) + 12) % 12];
    if (name && !seen.has(name)) {
      seen.add(name);
      names.push(name);
    }
  }
  return names;
}

const COMMON_CHORD_SUFFIXES = [
  'all',
  'major',
  'minor',
  '7',
  'maj7',
  'm7',
  '5',
  'sus2',
  'sus4',
  'add9',
  'dim',
  'aug',
  '6',
  '9',
  'm9',
  'm7b5',
] as const;

export function ToolsPage() {
  const { t, isZh } = useTranslation();
  const activeTab = useUiStore(s=>s.toolTab);
  const setActiveTab = (toolTab:ToolTab)=>useUiStore.setState({toolTab});
  const referencePitchHz = useUiStore((s) => s.preferences.referencePitchHz);
  const updatePreferences = useUiStore((s) => s.updatePreferences);
  const pushToast = useUiStore((s) => s.pushToast);

  // ==================== 1. CHROMATIC TUNER ====================
  const [tunerActive, setTunerActive] = useState(false);
  const [tunerError, setTunerError] = useState<string | null>(null);
  const [detectedNote, setDetectedNote] = useState<PitchNoteInfo | null>(null);
  const [detectedHz, setDetectedHz] = useState<number | null>(null);
  const [tunerPresetId, setTunerPresetId] = useState('e-standard');
  const [micSensitivity, setMicSensitivity] = useState(0.012);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');

  const tunerStreamRef = useRef<MediaStream | null>(null);
  const tunerAudioCtxRef = useRef<AudioContext | null>(null);
  const tunerRafRef = useRef<number | null>(null);
  const sensitivityRef = useRef(micSensitivity);
  const refPitchRef = useRef(referencePitchHz);

  useEffect(() => {
    sensitivityRef.current = micSensitivity;
  }, [micSensitivity]);

  useEffect(() => {
    refPitchRef.current = referencePitchHz;
  }, [referencePitchHz]);

  const stopTuner = useCallback(() => {
    if (tunerRafRef.current !== null) {
      cancelAnimationFrame(tunerRafRef.current);
      tunerRafRef.current = null;
    }
    if (tunerStreamRef.current) {
      tunerStreamRef.current.getTracks().forEach((t) => t.stop());
      tunerStreamRef.current = null;
    }
    if (tunerAudioCtxRef.current) {
      void tunerAudioCtxRef.current.close().catch(() => undefined);
      tunerAudioCtxRef.current = null;
    }
    setTunerActive(false);
    setDetectedNote(null);
    setDetectedHz(null);
  }, []);

  const startTuner = useCallback(async () => {
    stopTuner();
    setTunerError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setTunerError('Microphone access is not supported in this browser context.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: selectedDeviceId ? { exact: selectedDeviceId } : undefined,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      tunerStreamRef.current = stream;

      const devices = await navigator.mediaDevices.enumerateDevices();
      setAudioDevices(devices.filter((d) => d.kind === 'audioinput'));

      const ctx = new AudioContext();
      tunerAudioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);

      const buffer = new Float32Array(analyser.fftSize);
      setTunerActive(true);

      const tick = () => {
        analyser.getFloatTimeDomainData(buffer);
        const pitch = detectPitchHz(buffer, ctx.sampleRate, sensitivityRef.current);
        if (pitch && pitch.clarity > 0.72) {
          setDetectedHz(pitch.frequencyHz);
          setDetectedNote(frequencyToNoteInfo(pitch.frequencyHz, refPitchRef.current));
        }
        tunerRafRef.current = requestAnimationFrame(tick);
      };
      tunerRafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow microphone access in your browser settings.'
          : err instanceof Error
            ? err.message
            : 'Unable to access microphone input.';
      setTunerError(msg);
      stopTuner();
    }
  }, [selectedDeviceId, stopTuner]);

  useEffect(() => () => stopTuner(), [stopTuner]);

  // ==================== 2. PRO METRONOME ====================
  const [metroRunning, setMetroRunning] = useState(false);
  const [metroBpm, setMetroBpm] = useState(100);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [subdivision, setSubdivision] = useState<1 | 2 | 3 | 4>(1);
  const [swingPct, setSwingPct] = useState(0);
  const [accents, setAccents] = useState<AccentLevel[]>([2, 1, 1, 1]);
  const [silentPlayBars, setSilentPlayBars] = useState(4);
  const [silentMuteBars, setSilentMuteBars] = useState(0);
  const [trainerBumpBpm, setTrainerBumpBpm] = useState(0);
  const [trainerEveryBars, setTrainerEveryBars] = useState(4);
  const [activeBeatPulse, setActiveBeatPulse] = useState(-1);
  const [barCounter, setBarCounter] = useState(0);

  const tapTimesRef = useRef<number[]>([]);
  const metroCtxRef = useRef<AudioContext | null>(null);
  const metroTimerRef = useRef<number | null>(null);
  const metroStateRef = useRef({
    bpm: metroBpm,
    beatsPerBar,
    subdivision,
    swingPct,
    accents,
    silentPlayBars,
    silentMuteBars,
    trainerBumpBpm,
    trainerEveryBars,
  });

  useEffect(() => {
    metroStateRef.current = {
      bpm: metroBpm,
      beatsPerBar,
      subdivision,
      swingPct,
      accents,
      silentPlayBars,
      silentMuteBars,
      trainerBumpBpm,
      trainerEveryBars,
    };
  }, [
    metroBpm,
    beatsPerBar,
    subdivision,
    swingPct,
    accents,
    silentPlayBars,
    silentMuteBars,
    trainerBumpBpm,
    trainerEveryBars,
  ]);

  const stopMetronome = useCallback(() => {
    if (metroTimerRef.current !== null) {
      window.clearInterval(metroTimerRef.current);
      metroTimerRef.current = null;
    }
    if (metroCtxRef.current) {
      void metroCtxRef.current.close().catch(() => undefined);
      metroCtxRef.current = null;
    }
    setMetroRunning(false);
    setActiveBeatPulse(-1);
  }, []);

  const startMetronome = useCallback(() => {
    stopMetronome();
    const ctx = new AudioContext();
    metroCtxRef.current = ctx;

    let nextNoteTime = ctx.currentTime + 0.05;
    let currentBeat = 0;
    let currentSub = 0;
    let barsElapsed = 0;

    const scheduleClick = (time: number, freq: number, gainPeak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.exponentialRampToValueAtTime(gainPeak, time + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.06);
    };

    const scheduler = () => {
      const st = metroStateRef.current;
      const lookahead = 0.1;
      while (nextNoteTime < ctx.currentTime + lookahead) {
        const cycleLen = st.silentPlayBars + st.silentMuteBars;
        const isSilentBar =
          st.silentMuteBars > 0 && cycleLen > 0 && barsElapsed % cycleLen >= st.silentPlayBars;

        if (!isSilentBar) {
          if (currentSub === 0) {
            const accent = st.accents[currentBeat] ?? 1;
            if (accent === 2) scheduleClick(nextNoteTime, 1320, 0.38);
            else if (accent === 1) scheduleClick(nextNoteTime, 880, 0.24);
          } else {
            scheduleClick(nextNoteTime, 620, 0.12);
          }
        }

        if (currentSub === 0) {
          const beatSnap = currentBeat;
          const barSnap = barsElapsed + 1;
          const delayMs = Math.max(0, (nextNoteTime - ctx.currentTime) * 1000);
          window.setTimeout(() => {
            setActiveBeatPulse(beatSnap);
            setBarCounter(barSnap);
          }, delayMs);
        }

        const secondsPerBeat = 60 / Math.max(30, st.bpm);
        let stepDuration = secondsPerBeat / st.subdivision;

        if (st.subdivision === 2 && st.swingPct > 0) {
          const swingFactor = (st.swingPct / 100) * 0.34;
          stepDuration =
            currentSub === 0
              ? secondsPerBeat * (0.5 + swingFactor)
              : secondsPerBeat * (0.5 - swingFactor);
        }

        nextNoteTime += stepDuration;
        currentSub += 1;
        if (currentSub >= st.subdivision) {
          currentSub = 0;
          currentBeat += 1;
          if (currentBeat >= st.beatsPerBar) {
            currentBeat = 0;
            barsElapsed += 1;
            if (st.trainerBumpBpm > 0 && barsElapsed % Math.max(1, st.trainerEveryBars) === 0) {
              const nextBpm = Math.min(260, st.bpm + st.trainerBumpBpm);
              metroStateRef.current.bpm = nextBpm;
              setMetroBpm(nextBpm);
            }
          }
        }
      }
    };

    metroTimerRef.current = window.setInterval(scheduler, 25);
    setMetroRunning(true);
  }, [stopMetronome]);

  useEffect(() => () => stopMetronome(), [stopMetronome]);

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapTimesRef.current = recent.slice(-6);
    if (recent.length >= 2) {
      let sum = 0;
      for (let i = 1; i < recent.length; i += 1) {
        sum += (recent[i] ?? 0) - (recent[i - 1] ?? 0);
      }
      const avgMs = sum / (recent.length - 1);
      const bpm = Math.max(30, Math.min(260, Math.round(60_000 / avgMs)));
      setMetroBpm(bpm);
    }
  };

  // ==================== 3. CHORDS & SCALES (chords-db MIT) ====================
  const [chordsDb, setChordsDb] = useState<ChordsDbPayload | null>(null);
  const [chordKeyFilter, setChordKeyFilter] = useState<string>('C');
  const [chordSuffixFilter, setChordSuffixFilter] = useState<string>('all');
  const [chordQuery, setChordQuery] = useState('');
  const [favOnlyChords, setFavOnlyChords] = useState(false);
  const [voicingIndices, setVoicingIndices] = useState<Record<string, number>>({});
  const [chordPageLimit, setChordPageLimit] = useState(25);
  const [favoriteChords, setFavoriteChords] = useState<string[]>(loadFavoriteChords);
  const [scaleRootPc, setScaleRootPc] = useState(4);
  const [scaleId, setScaleId] = useState('minor-pentatonic');

  useEffect(() => {
    if (activeTab === 'chords' || activeTab === 'theory') {
      void loadChordsDb().then((payload) => {
        if (payload) setChordsDb(payload);
      });
    }
  }, [activeTab]);

  const toggleFavChord = (id: string) => {
    setFavoriteChords((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(FAV_CHORDS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const allChordsNormalized = useMemo(() => {
    if (chordsDb) {
      const items: Array<{ id: string; symbol: string; entry: ChordsDbEntry }> = [];
      for (const bucket of Object.values(chordsDb.chords)) {
        for (const entry of bucket) {
          const cleanKey = entry.key.replace('sharp', '#');
          const symbol = formatChordSymbol(cleanKey, entry.suffix);
          items.push({
            id: `${cleanKey}:${entry.suffix}`,
            symbol,
            entry: { ...entry, key: cleanKey },
          });
        }
      }
      return items;
    }

    // Immediate lightweight fallback while public/data/chords-db.json fetches
    return CHORD_LIBRARY.map((c) => {
      const nonZero = c.frets.filter((f) => f > 0);
      const minFret = nonZero.length > 0 ? Math.min(...nonZero) : 1;
      const maxFret = nonZero.length > 0 ? Math.max(...nonZero) : 4;
      const baseFret = maxFret > 4 ? minFret : 1;
      const relFrets = c.frets.map((f) => (f > 0 && baseFret > 1 ? f - baseFret + 1 : f));
      const pos: ChordsDbPosition = {
        frets: relFrets,
        fingers: [0, 0, 0, 0, 0, 0],
        baseFret,
        barres: [],
        capo: false,
        midi: voicingToMidiNotes(c.frets),
      };
      return {
        id: c.id,
        symbol: c.name,
        entry: { key: c.root, suffix: c.quality.toLowerCase(), positions: [pos] },
      };
    });
  }, [chordsDb]);

  const filteredChords = useMemo(() => {
    const q = chordQuery.trim().toLowerCase();
    return allChordsNormalized.filter((item) => {
      if (favOnlyChords && !favoriteChords.includes(item.id)) return false;
      if (!q && chordKeyFilter !== 'all' && item.entry.key !== chordKeyFilter) return false;
      if (chordSuffixFilter !== 'all' && item.entry.suffix !== chordSuffixFilter) return false;
      if (q) {
        return (
          item.symbol.toLowerCase().includes(q) ||
          item.entry.suffix.toLowerCase().includes(q) ||
          item.entry.key.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allChordsNormalized, chordKeyFilter, chordSuffixFilter, chordQuery, favOnlyChords, favoriteChords]);

  const visibleChords = useMemo(
    () => filteredChords.slice(0, chordPageLimit),
    [filteredChords, chordPageLimit],
  );

  const activeScale = SCALES.find((s) => s.id === scaleId) ?? SCALES[0]!;
  const scaleNotes = useMemo(
    () => getScaleNoteNames(scaleRootPc, activeScale.intervals),
    [scaleRootPc, activeScale],
  );
  const scaleFretXs = useMemo(() => computeProportionalFrets(15, 58, 842), []);

  // ==================== 4. CIRCLE OF FIFTHS ====================
  const [selectedKeyIdx, setSelectedKeyIdx] = useState(0);
  const [progression, setProgression] = useState<string[]>(['C', 'G', 'Am', 'F']);
  const selectedKey = CIRCLE_OF_FIFTHS[selectedKeyIdx] ?? CIRCLE_OF_FIFTHS[0]!;

  const playChordBySymbol = (symbol: string) => {
    const dbMatch = lookupChordBySymbol(chordsDb, symbol);
    const firstDbPos = dbMatch?.positions[0];
    if (firstDbPos && firstDbPos.midi.length > 0) {
      playPluckedMidiNotes(firstDbPos.midi, 28, referencePitchHz);
      return;
    }

    const clean = symbol.replace(/dim$/, '');
    const exact = CHORD_LIBRARY.find((c) => c.name === symbol || c.name === clean);
    if (exact) {
      playPluckedMidiNotes(voicingToMidiNotes(exact.frets), 30, referencePitchHz);
      return;
    }
    const match = /^([A-G][#b]?)(m|dim)?/.exec(symbol);
    if (!match) return;
    const flatToSharp: Record<string, string> = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
    const rawRoot = match[1] ?? 'C';
    const rootName = flatToSharp[rawRoot] ?? rawRoot;
    const rootIdx = CHROMATIC_NOTES.indexOf(rootName as (typeof CHROMATIC_NOTES)[number]);
    if (rootIdx < 0) return;
    const baseMidi = 48 + rootIdx;
    const intervals = match[2] === 'dim' ? [0, 3, 6] : match[2] === 'm' ? [0, 3, 7] : [0, 4, 7];
    playPluckedMidiNotes(
      intervals.map((i) => baseMidi + i),
      30,
      referencePitchHz,
    );
  };

  const auditionProgression = () => {
    progression.forEach((chord, idx) => {
      window.setTimeout(() => playChordBySymbol(chord), idx * 700);
    });
  };

  const activePreset = TUNER_PRESETS.find((p) => p.id === tunerPresetId) ?? TUNER_PRESETS[0]!;
  const clampedCents = detectedNote ? Math.max(-50, Math.min(50, detectedNote.cents)) : 0;
  const isInTune = detectedNote !== null && Math.abs(detectedNote.cents) <= 5;

  return (
    <div
      data-testid="tools-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-5xl space-y-6 pb-12">
        {/* Header & Quiet Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="editorial page-title">
              {t('tools.title')}
            </h1>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {t('tools.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
            {(
              [
                { id: 'tuner', label: t('tools.tabTuner'), icon: Mic },
                { id: 'metronome', label: t('tools.tabMetronome'), icon: Timer },
                { id: 'chords', label: t('tools.tabChords'), icon: Guitar },
                { id: 'theory', label: t('tools.tabTheory'), icon: Compass },
              ] as Array<{ id: ToolTab; label: string; icon: typeof Mic }>
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                data-testid={`tools-tab-${id}`}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium cursor-pointer',
                  activeTab === id
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ==================== TAB 1: CHROMATIC TUNER ==================== */}
        {activeTab === 'tuner' && (
          <div className="grid items-start gap-6 border-t border-[var(--border-subtle)] pt-6 lg:grid-cols-3">
            <div className="flex flex-col items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-2">
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {activePreset.name} · {isZh ? '半音检测' : 'Chromatic Detection'}
                </span>
                <Button
                  variant={tunerActive ? 'danger' : 'accent'}
                  size="sm"
                  onClick={tunerActive ? stopTuner : () => void startTuner()}
                  data-testid="tuner-mic-toggle"
                >
                  {tunerActive ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" /> {isZh ? '停止拾音' : 'Stop Mic'}
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" /> {isZh ? '启用麦克风' : 'Enable Microphone'}
                    </>
                  )}
                </Button>
              </div>

              {/* Clean Instrument Pitch Dial */}
              <div className="my-7 text-center">
                <div
                  className={cn(
                    'font-mono text-5xl font-semibold tracking-tight tabular-nums',
                    isInTune
                      ? 'text-[var(--accent)]'
                      : detectedNote
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]',
                  )}
                >
                  {detectedNote ? detectedNote.fullName : 'A4'}
                </div>
                <p className="mt-1.5 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  {detectedHz
                    ? `${detectedHz.toFixed(1)} Hz`
                    : tunerActive
                      ? isZh
                        ? '请拨响一根琴弦…'
                        : 'Listening for a single plucked string…'
                      : isZh
                        ? '启用麦克风或轻触下方琴弦'
                        : 'Ready — enable mic or click a string below'}
                </p>

                {/* Calibrated Cents Meter with Tick Marks */}
                <div className="mx-auto mt-6 w-full max-w-md">
                  <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                    <span>-50¢</span>
                    <span>-25¢</span>
                    <span
                      className={cn(
                        'font-semibold',
                        isInTune ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]',
                      )}
                    >
                      {detectedNote
                        ? `${detectedNote.cents > 0 ? '+' : ''}${detectedNote.cents}¢`
                        : '0¢'}
                    </span>
                    <span>+25¢</span>
                    <span>+50¢</span>
                  </div>
                  <div className="relative mt-2 h-2.5 w-full rounded-full bg-[var(--bg-elevated)]">
                    {[0, 25, 50, 75, 100].map((pct) => (
                      <span
                        key={pct}
                        style={{ left: `${pct}%` }}
                        className={cn(
                          'absolute top-0 h-full w-px -translate-x-1/2',
                          pct === 50 ? 'w-0.5 bg-[var(--accent)]' : 'bg-[var(--border-strong)]',
                        )}
                      />
                    ))}
                    {detectedNote && (
                      <div
                        style={{ left: `${((clampedCents + 50) / 100) * 100}%` }}
                        className={cn(
                          'absolute top-1/2 h-4 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left] duration-75',
                          isInTune ? 'bg-[var(--accent)]' : 'bg-[var(--warning)]',
                        )}
                      />
                    )}
                  </div>
                </div>
              </div>

              {tunerError && (
                <div className="mb-4 w-full rounded-md border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]">
                  {tunerError}
                </div>
              )}

              {/* Full-Width Evenly Distributed Reference String Grid */}
              <div className="w-full border-t border-[var(--border-subtle)] pt-4">
                <p className="mb-2.5 text-center text-[11px] text-[var(--text-muted)]">
                  {isZh ? '轻触琴弦播放参考音' : 'Click a string to play its reference pitch'}
                </p>
                <div
                  className={cn(
                    'grid gap-2',
                    activePreset.stringsLowToHigh.length <= 4
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-3 sm:grid-cols-6',
                  )}
                >
                  {activePreset.stringsLowToHigh.map((str) => {
                    const isMatched = detectedNote?.midi === str.midi;
                    return (
                      <button
                        key={str.label}
                        type="button"
                        onClick={() => playPluckedMidiNotes([str.midi], 0, referencePitchHz)}
                        className={cn(
                          'flex flex-col items-center rounded-md border py-2 font-mono transition-colors cursor-pointer',
                          isMatched
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-primary)] hover:border-[var(--border-strong)]',
                        )}
                      >
                        <span className="text-xs font-semibold">{str.label}</span>
                        <span className="mt-0.5 text-[10px] text-[var(--text-muted)] tabular-nums">
                          {midiToFrequencyHz(str.midi, referencePitchHz).toFixed(0)} Hz
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Clean Auto-Height Calibration Sidebar */}
            <div className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Calibration
              </h2>

              <label className="block space-y-1.5">
                <span className="text-[var(--text-secondary)]">Tuning Preset</span>
                <select
                  value={tunerPresetId}
                  onChange={(e) => setTunerPresetId(e.target.value)}
                  className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-xs text-[var(--text-primary)]"
                >
                  {TUNER_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Reference Pitch (A4)</span>
                  <span className="font-mono text-[var(--text-primary)] tabular-nums">
                    {referencePitchHz} Hz
                  </span>
                </div>
                <Slider
                  value={referencePitchHz}
                  min={430}
                  max={450}
                  step={1}
                  ariaLabel="Reference pitch"
                  onValueChange={(v) => updatePreferences({ referencePitchHz: Math.round(v) })}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Input Sensitivity</span>
                  <span className="font-mono text-[var(--text-primary)] tabular-nums">
                    {Math.round((0.05 - micSensitivity) * 2000)}%
                  </span>
                </div>
                <Slider
                  value={micSensitivity}
                  min={0.004}
                  max={0.04}
                  step={0.002}
                  ariaLabel="Microphone noise gate"
                  onValueChange={setMicSensitivity}
                />
              </div>

              {audioDevices.length > 0 && (
                <label className="block space-y-1.5">
                  <span className="text-[var(--text-secondary)]">Audio Input</span>
                  <select
                    value={selectedDeviceId}
                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                    className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-xs text-[var(--text-primary)]"
                  >
                    <option value="">Default Microphone</option>
                    {audioDevices.map((d) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label || `Input ${d.deviceId.slice(0, 6)}`}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: PRO METRONOME ==================== */}
        {activeTab === 'metronome' && (
          <div className="grid items-start gap-6 border-t border-[var(--border-subtle)] pt-6 lg:grid-cols-3">
            <div className="space-y-6 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-5xl font-semibold text-[var(--text-primary)] tabular-nums">
                    {metroBpm}
                  </span>
                  <span className="ml-2 font-mono text-sm text-[var(--text-muted)]">BPM</span>
                  {metroRunning && (
                    <p className="mt-1 font-mono text-xs text-[var(--accent)]">Bar {barCounter}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="default" onClick={handleTapTempo} data-testid="tap-tempo-button">
                    Tap Tempo
                  </Button>
                  <Button
                    variant={metroRunning ? 'danger' : 'accent'}
                    onClick={metroRunning ? stopMetronome : startMetronome}
                    data-testid="standalone-metronome-toggle"
                  >
                    {metroRunning ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" /> Stop
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" /> Start
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <Slider
                value={metroBpm}
                min={30}
                max={260}
                step={1}
                ariaLabel="Metronome BPM"
                onValueChange={(v) => setMetroBpm(Math.round(v))}
              />

              <div>
                <p className="mb-2.5 text-[11px] text-[var(--text-muted)]">
                  Click beats to toggle accent (Accent → Normal → Muted)
                </p>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: beatsPerBar }, (_, idx) => {
                    const level = accents[idx] ?? 1;
                    const isPulsing = metroRunning && activeBeatPulse === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setAccents((prev) => {
                            const next = Array.from({ length: beatsPerBar }, (_, i) => prev[i] ?? 1);
                            next[idx] = (((next[idx] ?? 1) + 1) % 3) as AccentLevel;
                            return next;
                          });
                        }}
                        className={cn(
                          'flex h-12 w-12 flex-col items-center justify-center rounded-md border font-mono transition-transform cursor-pointer',
                          isPulsing
                            ? 'scale-105 border-[var(--accent)] bg-[var(--accent)] text-white'
                            : level === 2
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : level === 1
                                ? 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-primary)]'
                                : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-app)]/40 text-[var(--text-muted)]',
                        )}
                      >
                        <span className="text-xs font-bold">{idx + 1}</span>
                        <span className="text-[9px] uppercase">
                          {level === 2 ? 'Acc' : level === 1 ? 'Beat' : 'Mute'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Rhythm &amp; Training
              </h2>

              <label className="block space-y-1.5">
                <span className="text-[var(--text-secondary)]">Time Signature</span>
                <select
                  value={beatsPerBar}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setBeatsPerBar(n);
                    setAccents(Array.from({ length: n }, (_, i) => (i === 0 ? 2 : 1)));
                  }}
                  className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-xs text-[var(--text-primary)]"
                >
                  {[2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>
                      {n} / 4
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-[var(--text-secondary)]">Subdivision</span>
                <select
                  value={subdivision}
                  onChange={(e) => setSubdivision(Number(e.target.value) as 1 | 2 | 3 | 4)}
                  className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-xs text-[var(--text-primary)]"
                >
                  <option value={1}>Quarter Notes (1×)</option>
                  <option value={2}>Eighth Notes (2×)</option>
                  <option value={3}>Triplets (3×)</option>
                  <option value={4}>Sixteenth Notes (4×)</option>
                </select>
              </label>

              {subdivision === 2 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Swing Feel</span>
                    <span className="font-mono tabular-nums">{swingPct}%</span>
                  </div>
                  <Slider
                    value={swingPct}
                    min={0}
                    max={66}
                    step={2}
                    ariaLabel="Swing percentage"
                    onValueChange={setSwingPct}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3">
                <label className="space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)]">Play Bars</span>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={silentPlayBars}
                    onChange={(e) => setSilentPlayBars(Math.max(1, Number(e.target.value)))}
                    className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)]">Silent Bars</span>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    value={silentMuteBars}
                    onChange={(e) => setSilentMuteBars(Math.max(0, Number(e.target.value)))}
                    className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3">
                <label className="space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)]">Auto +BPM</span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={trainerBumpBpm}
                    onChange={(e) => setTrainerBumpBpm(Math.max(0, Number(e.target.value)))}
                    className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-[var(--text-muted)]">Every N Bars</span>
                  <input
                    type="number"
                    min={1}
                    max={32}
                    value={trainerEveryBars}
                    onChange={(e) => setTrainerEveryBars(Math.max(1, Number(e.target.value)))}
                    className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: CHORD & SCALE EXPLORER ==================== */}
        {activeTab === 'chords' && (
          <div className="space-y-7 border-t border-[var(--border-subtle)] pt-6">
            {/* Proportional 15-Fret Scale Explorer */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Interactive Scale Explorer
                  </h2>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                    {scaleNotes.join(' · ')} — Formula: {activeScale.formula}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Scale root note"
                    value={scaleRootPc}
                    onChange={(e) => setScaleRootPc(Number(e.target.value))}
                    className="h-8 min-w-[100px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono text-xs text-[var(--text-primary)]"
                  >
                    {CHROMATIC_NOTES.map((note, idx) => (
                      <option key={note} value={idx}>
                        Root: {note}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Scale type"
                    value={scaleId}
                    onChange={(e) => setScaleId(e.target.value)}
                    className="h-8 min-w-[175px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                  >
                    {SCALES.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name}
                      </option>
                    ))}
                  </select>

                  <Button
                    variant="default"
                    size="md"
                    onClick={() => {
                      const base = 48 + scaleRootPc;
                      playPluckedMidiNotes(
                        [...activeScale.intervals.map((i) => base + i), base + 12],
                        180,
                        referencePitchHz,
                      );
                    }}
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" /> Play Scale
                  </Button>
                </div>
              </div>

              <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <svg viewBox="0 0 920 162" className="w-full select-none">
                  <rect
                    x={58}
                    y={16}
                    width={842}
                    height={116}
                    rx={4}
                    fill="var(--fretboard-wood)"
                    stroke="var(--border-strong)"
                  />
                  <line x1={58} y1={16} x2={58} y2={132} stroke="var(--text-primary)" strokeWidth={3.5} />

                  {Array.from({ length: 15 }, (_, i) => i + 1).map((f) => {
                    const x = scaleFretXs[f] ?? 58;
                    const prevX = scaleFretXs[f - 1] ?? 58;
                    const cx = (prevX + x) / 2;
                    return (
                      <g key={f}>
                        <line x1={x} y1={16} x2={x} y2={132} stroke="var(--fretboard-wire)" strokeWidth={1.2} />
                        {SCALE_INLAYS.has(f) && f !== 12 && (
                          <circle cx={cx} cy={74} r={3.5} fill="var(--fretboard-inlay)" opacity={0.55} />
                        )}
                        {f === 12 && (
                          <>
                            <circle cx={cx} cy={54} r={3.5} fill="var(--fretboard-inlay)" opacity={0.6} />
                            <circle cx={cx} cy={94} r={3.5} fill="var(--fretboard-inlay)" opacity={0.6} />
                          </>
                        )}
                        {[1, 3, 5, 7, 9, 12, 15].includes(f) && (
                          <text
                            x={cx}
                            y={152}
                            textAnchor="middle"
                            fill="var(--text-secondary)"
                            fontSize={10}
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {f}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {[...STANDARD_GUITAR_MIDI_LOW_TO_HIGH].reverse().map((openMidi, rowIdx) => {
                    const y = 24 + rowIdx * 20;
                    return (
                      <g key={rowIdx}>
                        <line
                          x1={58}
                          y1={y}
                          x2={900}
                          y2={y}
                          stroke="var(--fretboard-string)"
                          strokeWidth={1 + rowIdx * 0.22}
                          opacity={0.8}
                        />
                        {Array.from({ length: 16 }, (_, fret) => {
                          const midi = openMidi + fret;
                          const interval = (((midi % 12) + 12) % 12 - scaleRootPc + 12) % 12;
                          if (!activeScale.intervals.includes(interval)) return null;
                          const isRoot = interval === 0;
                          const cx =
                            fret === 0
                              ? 30
                              : ((scaleFretXs[fret - 1] ?? 58) + (scaleFretXs[fret] ?? 58)) / 2;
                          const name = CHROMATIC_NOTES[((midi % 12) + 12) % 12] ?? '';
                          return (
                            <g
                              key={fret}
                              onClick={() => playPluckedMidiNotes([midi], 0, referencePitchHz)}
                              className="cursor-pointer"
                            >
                              <circle
                                cx={cx}
                                cy={y}
                                r={8.2}
                                fill={isRoot ? 'var(--accent)' : 'var(--bg-surface)'}
                                stroke="var(--accent)"
                                strokeWidth={isRoot ? 0 : 1.5}
                              />
                              <text
                                x={cx}
                                y={y + 3}
                                textAnchor="middle"
                                fill={isRoot ? '#ffffff' : 'var(--text-primary)'}
                                fontSize={8}
                                fontWeight={600}
                                fontFamily="JetBrains Mono, monospace"
                              >
                                {name}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Chord Voicings Grid (tombatossals/chords-db MIT) */}
            <div className="space-y-3" data-testid="chords-db-explorer">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Chord Library &amp; Alternative Voicings
                  </h2>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]" data-testid="chords-db-stats">
                    {chordsDb
                      ? `${chordsDb.totalChords.toLocaleString()} chords · ${chordsDb.totalVoicings.toLocaleString()} guitar voicings · ${chordsDb.attribution}`
                      : 'Loading Guitar Chord Database…'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filter chord quality"
                    value={chordSuffixFilter}
                    onChange={(e) => {
                      setChordSuffixFilter(e.target.value);
                      setChordPageLimit(25);
                    }}
                    className="h-8 min-w-[120px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                  >
                    {COMMON_CHORD_SUFFIXES.map((sfx) => (
                      <option key={sfx} value={sfx}>
                        {sfx === 'all' ? 'All Qualities' : sfx}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      setFavOnlyChords((v) => !v);
                      setChordPageLimit(25);
                    }}
                    className={cn(
                      'inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium cursor-pointer',
                      favOnlyChords
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    <Star className="h-3.5 w-3.5" fill={favOnlyChords ? 'currentColor' : 'none'} />
                    Saved ({favoriteChords.length})
                  </button>

                  <input
                    type="search"
                    value={chordQuery}
                    onChange={(e) => {
                      setChordQuery(e.target.value);
                      setChordPageLimit(25);
                    }}
                    data-testid="chords-db-search"
                    placeholder="Search chords (Cmaj7, Am7…)"
                    className="h-8 w-60 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Root Key Selector Bar */}
              <div className="flex flex-wrap items-center gap-1">
                {['all', ...(chordsDb?.keys ?? ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'])].map(
                  (k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setChordKeyFilter(k);
                        setChordPageLimit(25);
                      }}
                      data-testid={`chord-key-${k}`}
                      className={cn(
                        'rounded border px-2 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer',
                        chordKeyFilter === k && !chordQuery
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      {k === 'all' ? 'All Keys' : k}
                    </button>
                  ),
                )}
              </div>

              {visibleChords.length === 0 ? (
                <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10 text-center text-xs text-[var(--text-muted)]">
                  No chord voicings match your filter.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {visibleChords.map((item) => {
                      const isFav = favoriteChords.includes(item.id);
                      const positions = item.entry.positions;
                      const posIdx = (voicingIndices[item.id] ?? 0) % Math.max(1, positions.length);
                      const activePos = positions[posIdx] ?? positions[0]!;
                      const tones = midiNotesToPitchNames(activePos.midi);

                      return (
                        <div
                          key={item.id}
                          data-testid={`chord-card-${item.symbol}`}
                          className="flex flex-col justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 transition-colors hover:border-[var(--border-strong)]"
                        >
                          <div className="flex items-start justify-between gap-1">
                            <div className="min-w-0">
                              <p className="truncate font-mono text-sm font-semibold text-[var(--text-primary)]">
                                {item.symbol}
                              </p>
                              <p className="truncate text-[10.5px] text-[var(--text-muted)]">
                                {item.entry.suffix}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleFavChord(item.id)}
                              aria-label={`Favorite ${item.symbol}`}
                              className="text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                            >
                              <Star className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                            </button>
                          </div>

                          <ChordDiagramSvg position={activePos} />

                          {/* Alternative Voicing Stepper */}
                          {positions.length > 1 && (
                            <div className="mb-1.5 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                              <button
                                type="button"
                                aria-label={`Previous voicing for ${item.symbol}`}
                                onClick={() =>
                                  setVoicingIndices((prev) => ({
                                    ...prev,
                                    [item.id]: (posIdx - 1 + positions.length) % positions.length,
                                  }))
                                }
                                className="rounded p-0.5 hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </button>
                              <span
                                className="font-mono tabular-nums"
                                data-testid={`chord-voicing-label-${item.symbol}`}
                              >
                                Voicing {posIdx + 1}/{positions.length}
                              </span>
                              <button
                                type="button"
                                aria-label={`Next voicing for ${item.symbol}`}
                                data-testid={`chord-next-voicing-${item.symbol}`}
                                onClick={() =>
                                  setVoicingIndices((prev) => ({
                                    ...prev,
                                    [item.id]: (posIdx + 1) % positions.length,
                                  }))
                                }
                                className="rounded p-0.5 hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}

                          <div className="mt-1 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2">
                            <span className="truncate font-mono text-[10px] text-[var(--text-muted)]">
                              {tones.join(' ')}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                playPluckedMidiNotes(activePos.midi, 26, referencePitchHz)
                              }
                              aria-label={`Strum ${item.symbol}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                            >
                              <Volume2 className="h-3 w-3 text-[var(--accent)]" /> Strum
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {filteredChords.length > visibleChords.length && (
                    <div className="flex items-center justify-center pt-2">
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => setChordPageLimit((n) => n + 25)}
                      >
                        Show more chords ({visibleChords.length} / {filteredChords.length})
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: CIRCLE OF FIFTHS ==================== */}
        {activeTab === 'theory' && (
          <div className="grid items-start gap-6 border-t border-[var(--border-subtle)] pt-6 lg:grid-cols-2">
            <div className="flex flex-col items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="self-start text-sm font-semibold text-[var(--text-primary)]">
                Interactive Circle of Fifths
              </h2>
              <svg viewBox="0 0 320 320" className="mt-2 h-72 w-72 select-none">
                <circle cx={160} cy={160} r={140} fill="none" stroke="var(--border-subtle)" strokeWidth={1.5} />
                <circle cx={160} cy={160} r={96} fill="none" stroke="var(--border-subtle)" strokeWidth={1.5} />
                {CIRCLE_OF_FIFTHS.map((k, idx) => {
                  const angle = (idx / 12) * Math.PI * 2 - Math.PI / 2;
                  const mx = 160 + Math.cos(angle) * 118;
                  const my = 160 + Math.sin(angle) * 118;
                  const rx = 160 + Math.cos(angle) * 74;
                  const ry = 160 + Math.sin(angle) * 74;
                  const selected = idx === selectedKeyIdx;
                  return (
                    <g
                      key={k.major}
                      onClick={() => {
                        setSelectedKeyIdx(idx);
                        playChordBySymbol(k.major);
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={mx}
                        cy={my}
                        r={19}
                        fill={selected ? 'var(--accent)' : 'var(--bg-elevated)'}
                        stroke={selected ? 'var(--accent)' : 'var(--border-strong)'}
                      />
                      <text
                        x={mx}
                        y={my + 4}
                        textAnchor="middle"
                        fill={selected ? '#ffffff' : 'var(--text-primary)'}
                        fontSize={12}
                        fontWeight={700}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {k.major}
                      </text>
                      <text
                        x={rx}
                        y={ry + 3}
                        textAnchor="middle"
                        fill={selected ? 'var(--accent)' : 'var(--text-muted)'}
                        fontSize={10}
                        fontWeight={selected ? 700 : 500}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {k.relativeMinor}
                      </text>
                    </g>
                  );
                })}
                <text x={160} y={156} textAnchor="middle" fill="var(--text-primary)" fontSize={14} fontWeight={700}>
                  Key of {selectedKey.major}
                </text>
                <text x={160} y={174} textAnchor="middle" fill="var(--text-muted)" fontSize={11} fontFamily="JetBrains Mono, monospace">
                  Rel: {selectedKey.relativeMinor} · {selectedKey.sharpsFlats}
                </text>
              </svg>
            </div>

            <div className="space-y-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Diatonic Chords in {selectedKey.major} Major
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Click any chord to hear it and append it to your progression
                </p>
                <div className="mt-3 grid grid-cols-7 gap-1.5">
                  {(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'] as const).map((numeral, i) => {
                    const chordName = selectedKey.diatonicChords[i] ?? '';
                    return (
                      <button
                        key={numeral}
                        type="button"
                        onClick={() => {
                          playChordBySymbol(chordName);
                          setProgression((prev) => [...prev.slice(-7), chordName]);
                        }}
                        className="flex flex-col items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] py-2 font-mono transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      >
                        <span className="text-[10px] text-[var(--text-muted)]">{numeral}</span>
                        <span className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                          {chordName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <Music className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>Progression Builder</span>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => {
                        const d = selectedKey.diatonicChords;
                        setProgression([d[0], d[4], d[5], d[3]]);
                        pushToast({ title: `Loaded I–V–vi–IV in ${selectedKey.major}`, variant: 'info' });
                      }}
                    >
                      I–V–vi–IV
                    </Button>
                    <Button
                      variant="accent"
                      size="sm"
                      disabled={progression.length === 0}
                      onClick={auditionProgression}
                    >
                      <Play className="h-3 w-3 fill-current" /> Play
                    </Button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {progression.map((ch, i) => (
                    <button
                      key={`${ch}-${i}`}
                      type="button"
                      onClick={() => setProgression((prev) => prev.filter((_, idx) => idx !== i))}
                      title="Click to remove"
                      className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--danger)]/50 cursor-pointer"
                    >
                      {ch} <span className="ml-1 text-[var(--text-muted)]">×</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
