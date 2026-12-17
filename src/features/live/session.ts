import type { TonePresetId } from '@/types/music';
import { create } from 'zustand';
import { GuitarInput, type AnalysisFrame, type CaptureOptions } from '@/engines/guitarInput';
import {
  PerformanceScorer,
  groupTargets,
  summarize,
  type Grade,
  type ScoringOptions,
  type Summary,
  type Target,
} from '@/engines/performanceScorer';
import { listenTransport } from '@/engines/liveTransport';
import { usePlayerStore } from '@/stores/playerStore';
import type { TrackNoteTimeline } from '@/types/music';

type Options = CaptureOptions & ScoringOptions & { mute: boolean };
const defaults: Options = {
  channel: '1',
  deviceId: '',
  gainDb: 0,
  gateDb: -52,
  mode: 'score',
  strictness: 'standard',
  mute: false,
  inputLatencyMs: 0,
};
const prefsKey = 'opentab.live.input.v1',
  historyKey = 'opentab.live.results.v1';
function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Browsers can block storage. */
  }
}
type RecordEntry = { title: string; best: number; last: number; attempts: number; date: number };
const records = read<Record<string, RecordEntry>>(historyKey, {});
interface State {
  monitor: boolean;
  monitorTone: TonePresetId;
  options: Options;
  status: 'off' | 'pending' | 'on' | 'error';
  devices: MediaDeviceInfo[];
  calibration: number | null;
  stats: Summary | null;
  summary: Summary | null;
  waiting: boolean;
  empty: boolean;
  history: typeof records;
}
export const useLive = create<State>(() => ({
  monitor: false,
  monitorTone: 'studio-clean',
  options: { ...defaults, ...read(prefsKey, {}) },
  status: 'off',
  devices: [],
  calibration: null,
  stats: null,
  summary: null,
  waiting: false,
  empty: false,
  history: records,
}));
const update = useLive.setState;
const options = () => useLive.getState().options;
const player = usePlayerStore.getState;
export const feedback: {
  frame: AnalysisFrame | null;
  target: Target | null;
  grade: Grade | null;
  until: number;
  clip: number;
  waiting: boolean;
} = { frame: null, target: null, grade: null, until: 0, clip: 0, waiting: false };
let input: GuitarInput | null = null;
let scoring: PerformanceScorer | null = null;
let timeline: TrackNoteTimeline | null = null;
let anchor = 0,
  advancing = false,
  stopListening: (() => void) | null = null;
let muted: number | null = null;
let clicks: number[] = [];
let delays: number[] = [];
let lastClick = -Infinity;
let resumePending = false;
let seekPending = false;
let recording = false;

let stopIntent = false;
let haveFrames = false;

function setTarget() {
  feedback.target = scoring?.target ?? null;
  input?.configure(options(), feedback.target?.pitches ?? []);
}
function resetWaiting(resume: boolean) {
  const wasWaiting = feedback.waiting || resumePending;
  feedback.waiting = false;
  resumePending = false;
  update({ waiting: false });
  if (resume && wasWaiting && !player().trainer.isResting) {
    if (player().status === 'paused') player().engine?.play();
    else resumePending = true;
  }
}
function restoreMute() {
  const s = player();
  if (muted !== null) s.engine?.setTrackMute(muted, s.score?.tracks[muted]?.isMuted ?? false);
  muted = null;
}
function applyMute() {
  restoreMute();
  const s = player();
  const index = s.renderedTrackIndices[0] ?? 0;
  const track = s.score?.tracks[index];
  if (
    options().mute &&
    track &&
    !track.isPercussion &&
    track.instrumentProgram >= 24 &&
    track.instrumentProgram <= 31
  ) {
    s.engine?.setTrackMute(index, true);
    muted = index;
  }
}
function resetPass(resume = false, fromTick?: number) {
  const s = player();
  resetWaiting(resume);
  const index = s.renderedTrackIndices[0] ?? 0;
  timeline = s.isPlayerReady ? (s.engine?.getTrackTimeline(index) ?? null) : null;
  const track = s.score?.tracks[index];
  const range = s.isLooping ? s.playbackRange : null;
  const targets = groupTargets(timeline?.notes ?? [], track?.transposeSemitones ?? 0).filter(
    (t) => !range || (t.tick >= range.startTick && t.tick < range.endTick),
  );
  scoring = new PerformanceScorer(targets, options());
  anchor = input?.now ?? 0;
  advancing = false;
  haveFrames = false;
  recording = s.status === 'playing' && !stopIntent;
  if (timeline) scoring.seek(timeline.timeAt(fromTick ?? s.position.currentTick), anchor - 1);
  feedback.grade = null;
  setTarget();
  update({ stats: null, empty: !!timeline && !targets.length });
}
function finish(complete: boolean) {
  const s = player();
  if (!scoring || !timeline || !haveFrames) return;
  if (complete)
    scoring.finish(
      s.isLooping && s.playbackRange ? timeline.timeAt(s.playbackRange.endTick) : Infinity,
    );
  const stats = summarize(scoring.results);
  if (stats.count && (complete || stats.count >= 8) && options().mode === 'score') {
    const key = s.activeSongKey;
    const old = useLive.getState().history;
    const prior = old[key];
    const history = {
      ...old,
      [key]: {
        title: s.score?.title ?? key,
        best: Math.max(prior?.best ?? 0, stats.accuracy),
        last: stats.accuracy,
        attempts: (prior?.attempts ?? 0) + 1,
        date: Date.now(),
      },
    };
    save(historyKey, history);
    update({ summary: stats, stats, history });
  }
  haveFrames = false;
  scoring.stop();
  recording = false;
  resetWaiting(false);
  setTarget();
}
function onFrame(frame: AnalysisFrame) {
  const source = input;
  if (!source) return;
  feedback.frame = frame;
  if (frame.peak >= 0.995) feedback.clip = performance.now() + 650;
  if (clicks.length) {
    const onset = frame.onsetMs;
    if (onset !== null && onset !== lastClick) {
      const delay = onset - clicks[delays.length]!;
      if (delay >= -25 && delay <= 150) {
        delays.push(Math.max(0, delay));
        lastClick = onset;
        update({ calibration: delays.length });
      }
    }
    if (delays.length === 4 || frame.timeMs > clicks[3]! + 220) {
      clicks = [];
      if (delays.length === 4) {
        delays.sort((a, b) => a - b);
        configure({ inputLatencyMs: Math.round((delays[1]! + delays[2]!) / 2) });
        update({ calibration: 4 });
      } else update({ calibration: -1 });
    }
    return;
  }
  const s = player();
  if (
    !timeline ||
    !scoring ||
    !s.isPlayerReady ||
    s.trainer.isResting ||
    seekPending ||
    resumePending ||
    stopIntent
  )
    return;
  if (s.status !== 'playing' && !scoring.waiting) return;
  if (!recording) {
    resetPass();
    recording = true;
    update({ summary: null });
  }
  if (!timeline || !scoring.target) return;
  haveFrames = true;
  // Do not turn a stalled playhead (e.g. synth startup) into an unlimited
  // zero-offset window. Wait must still be able to stop at the very first tick.
  if (!scoring.waiting && options().mode === 'score' && (!advancing || frame.timeMs - anchor > 110))
    return;
  const elapsed = advancing ? Math.min(100, frame.timeMs - anchor) : 0;
  const ms = timeline.timeAt(s.position.currentTick) + elapsed * s.playbackSpeed;
  const n = scoring.results.length;
  scoring.step(frame, ms, s.playbackSpeed);
  if (scoring.results.length !== n) {
    feedback.grade = scoring.results.at(-1)!.grade;
    feedback.until = performance.now() + 520;
    const stats = summarize(scoring.results);
    update({ stats });
    setTarget();
  }
  if (scoring.waiting && !feedback.waiting) {
    feedback.waiting = true;
    update({ waiting: true });
    s.engine?.pause();
  } else if (!scoring.waiting && feedback.waiting) resetWaiting(true);
}
function listen() {
  const unsubscribe = usePlayerStore.subscribe((s, p) => {
    if (!input) return;
    const index = s.renderedTrackIndices[0] ?? 0;
    if (
      s.activeSongKey !== p.activeSongKey ||
      s.isPlayerReady !== p.isPlayerReady ||
      index !== p.renderedTrackIndices[0] ||
      s.score?.tracks[index]?.transposeSemitones !== p.score?.tracks[index]?.transposeSemitones
    ) {
      if (s.activeSongKey !== p.activeSongKey) {
        muted = null;
        update({ summary: null });
      }
      resetPass(true);
      if (s.isPlayerReady) applyMute();
      return;
    }
    if (muted !== null && s.score !== p.score) s.engine?.setTrackMute(muted, true);
    if (s.position !== p.position) {
      anchor = input.now;
      advancing = s.position.currentTick > p.position.currentTick;
      if (seekPending) {
        seekPending = false;
        resetPass();
      }
    }
    if (s.status !== p.status) {
      if (s.status === 'playing') {
        anchor = input.now;
        advancing = false;
        stopIntent = false;
        seekPending = false;
        if (!recording || feedback.waiting) {
          resetPass();
          update({ summary: null });
        }
      } else if (s.status === 'paused') {
        if (resumePending) {
          resumePending = false;
          s.engine?.play();
        } else if (feedback.waiting && scoring?.target) s.engine?.seekToTick(scoring.target.tick);
      } else if (s.status === 'stopped') {
        resetWaiting(false);
        // playerFinished may follow the stopped event in the same worker batch.
        queueMicrotask(() => {
          if (input && player().status === 'stopped' && recording) finish(false);
        });
      }
    }
    if (
      s.isLooping !== p.isLooping ||
      s.playbackRange?.startTick !== p.playbackRange?.startTick ||
      s.playbackRange?.endTick !== p.playbackRange?.endTick
    )
      resetPass(true);
  });
  const unlisten = listenTransport((intent) => {
    if (intent === 'seek') {
      resetWaiting(false);
      scoring?.stop();
      recording = false;
      seekPending = true;
      setTarget();
      // alphaTab may acknowledge a seek on the next worker message. Until then
      // there is no valid new score position to evaluate against.
      if (player().status !== 'playing') seekPending = false;
    } else if (intent === 'stop') {
      stopIntent = true;
      finish(false);
      resetWaiting(false);
      recording = false;
    } else if (intent === 'wrap') {
      finish(true);
      resetPass(false, player().playbackRange?.startTick ?? 0);
    } else finish(true);
  });
  stopListening = () => {
    unsubscribe();
    unlisten();
  };
}
export function disable(resume = true) {
  const held = feedback.waiting || resumePending;
  const s = player();
  stopListening?.();
  stopListening = null;
  input?.close();
  input = null;
  restoreMute();
  scoring = null;
  timeline = null;
  feedback.frame = null;
  feedback.target = null;
  feedback.waiting = false;
  feedback.grade = null;
  feedback.clip = 0;
  clicks = [];
  recording = resumePending = seekPending = stopIntent = haveFrames = false;
  update({
    monitor: false,
    status: 'off',
    stats: null,
    summary: null,
    waiting: false,
    empty: false,
    calibration: null,
  });
  if (resume && held && !s.trainer.isResting) {
    if (s.status === 'paused') s.engine?.play();
    else if (s.status === 'playing') {
      const engine = s.engine;
      const off = usePlayerStore.subscribe((next) => {
        if (next.status === 'playing' && next.engine === engine) return;
        off();
        if (next.status === 'paused' && next.engine === engine) engine?.play();
      });
      setTimeout(off, 500);
    }
  }
}
export async function devices() {
  try {
    const list = await navigator.mediaDevices?.enumerateDevices();
    update({ devices: (list ?? []).filter((d) => d.kind === 'audioinput') });
  } catch {
    /* default remains selectable */
  }
}
export async function enable() {
  disable();
  update({ status: 'pending' });
  let source: GuitarInput;
  try {
    source = new GuitarInput();
  } catch {
    update({ status: 'error' });
    return;
  }
  input = source;
  const failed = () => {
    if (input === source) {
      disable();
      update({ status: 'error' });
    }
  };
  try {
    await source.open(
      options(),
      (f) => {
        if (input === source) onFrame(f);
      },
      failed,
    );
    if (input !== source) return;
    listen();
    resetPass();
    applyMute();
    update({ status: 'on' });
    void devices();
  } catch {
    failed();
  }
}
export function configure(patch: Partial<Options>) {
  const next = { ...options(), ...patch };
  update({ options: next });
  save(prefsKey, next);
  if (!input) return;
  if ('deviceId' in patch || 'channel' in patch) {
    void enable();
    return;
  }
  if ('mute' in patch) applyMute();
  if ('mode' in patch || 'strictness' in patch) resetPass(true);
  else if (scoring) Object.assign(scoring.options, next);
  setTarget();
}
export function calibrate() {
  if (!input || clicks.length || player().status === 'playing' || feedback.waiting) return;
  lastClick = input.now;
  delays = [];
  clicks = input.clicks();
  update({ calibration: 0 });
}

export function monitor(enabled: boolean, preset: TonePresetId) {
  if (!input || useLive.getState().status !== 'on') return;
  input.setMonitor(enabled, preset);
  update({ monitor: enabled, monitorTone: preset });
}
