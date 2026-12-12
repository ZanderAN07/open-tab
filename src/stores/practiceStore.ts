import { create } from 'zustand';
import type { PracticeStatus } from '@/types/library';
import type {
  PracticeGoal,
  PracticeRoutine,
  PracticeSessionRecord,
  RoutineStep,
  SavedLoopSection,
} from '@/types/practice';

const SESSIONS_KEY = 'opentab.practice.sessions.v1';
const LOOPS_KEY = 'opentab.practice.loops.v1';
const GOALS_KEY = 'opentab.practice.goals.v1';
const ROUTINES_KEY = 'opentab.practice.routines.v1';

const STARTER_ROUTINES: PracticeRoutine[] = [
  {
    id: 'routine-starter-daily',
    name: 'Daily 30-Minute Guitar Routine',
    description: 'Balanced warm-up, picking precision, repertoire work, and free improvisation.',
    createdAt: 1700000000000,
    lastCompletedAt: null,
    steps: [
      { id: 's1', title: 'Chromatic Spider Warm-Up', category: 'warmup', durationMinutes: 5, targetBpm: 80 },
      { id: 's2', title: 'Alternate Picking & Palm Muting', category: 'technique', durationMinutes: 8, targetBpm: 110 },
      { id: 's3', title: 'Song Section Loop Practice', category: 'song', durationMinutes: 12 },
      { id: 's4', title: 'Scale / Chord Improvisation', category: 'improvisation', durationMinutes: 5 },
    ],
  },
  {
    id: 'routine-starter-speed',
    name: 'Speed & Precision Builder (20 min)',
    description: 'Focused progressive BPM blocks with scheduled rest intervals to avoid tension.',
    createdAt: 1700000001000,
    lastCompletedAt: null,
    steps: [
      { id: 'sp1', title: 'Finger Independence Stretch', category: 'warmup', durationMinutes: 4, targetBpm: 72 },
      { id: 'sp2', title: 'Legato (Hammer-Ons & Pull-Offs)', category: 'technique', durationMinutes: 6, targetBpm: 100 },
      { id: 'sp3', title: 'Hand Rest & Posture Check', category: 'rest', durationMinutes: 2 },
      { id: 'sp4', title: 'Progressive Tempo Riff Loop', category: 'song', durationMinutes: 8, targetBpm: 124 },
    ],
  },
];

function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export interface ActivePracticeSession {
  tabId: string | null;
  tabTitle: string;
  artist: string;
  startedAt: number;
  accumulatedSeconds: number;
  resumedAt: number | null;
  isPaused: boolean;
  startBpm: number;
  maxBpm: number;
  practicedSections: string[];
}

interface PracticeState {
  sessions: PracticeSessionRecord[];
  savedLoops: SavedLoopSection[];
  goals: PracticeGoal[];
  routines: PracticeRoutine[];
  activeSession: ActivePracticeSession | null;

  startSession: (params: { tabId: string | null; tabTitle: string; artist: string; bpm: number }) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  recordSessionBpm: (bpm: number) => void;
  recordSessionSection: (sectionLabel: string) => void;
  completeSession: (notes?: string) => PracticeSessionRecord | null;
  addCompletedSession: (session: Omit<PracticeSessionRecord, 'id'>) => PracticeSessionRecord;
  discardSession: () => void;

  saveLoopSection: (section: Omit<SavedLoopSection, 'id' | 'createdAt'>) => void;
  updateLoopSection: (
    id: string,
    patch: Partial<Pick<SavedLoopSection, 'name' | 'mastery' | 'annotation'>>,
  ) => void;
  deleteLoopSection: (id: string) => void;

  addGoal: (goal: Omit<PracticeGoal, 'id' | 'createdAt'>) => void;
  deleteGoal: (id: string) => void;

  createRoutine: (name: string, description: string, steps: RoutineStep[]) => string;
  updateRoutine: (id: string, patch: Partial<Pick<PracticeRoutine, 'name' | 'description' | 'steps'>>) => void;
  markRoutineCompleted: (id: string) => void;
  deleteRoutine: (id: string) => void;

  exportPracticeBackup: () => string;
  importPracticeBackup: (json: string) => boolean;
  clearAllPracticeData: () => void;
}

export const usePracticeStore = create<PracticeState>((set, get) => ({
  // Always starts empty for new users — zero fabricated statistics
  sessions: loadJson<PracticeSessionRecord[]>(SESSIONS_KEY, []),
  savedLoops: loadJson<SavedLoopSection[]>(LOOPS_KEY, []),
  goals: loadJson<PracticeGoal[]>(GOALS_KEY, []),
  routines: loadJson<PracticeRoutine[]>(ROUTINES_KEY, STARTER_ROUTINES),
  activeSession: null,

  startSession: ({ tabId, tabTitle, artist, bpm }) => {
    const now = Date.now();
    set({
      activeSession: {
        tabId,
        tabTitle,
        artist,
        startedAt: now,
        accumulatedSeconds: 0,
        resumedAt: now,
        isPaused: false,
        startBpm: bpm,
        maxBpm: bpm,
        practicedSections: [],
      },
    });
  },

  pauseSession: () => {
    const active = get().activeSession;
    if (!active || active.isPaused || !active.resumedAt) return;
    const elapsed = Math.max(0, Math.floor((Date.now() - active.resumedAt) / 1000));
    set({
      activeSession: {
        ...active,
        accumulatedSeconds: active.accumulatedSeconds + elapsed,
        resumedAt: null,
        isPaused: true,
      },
    });
  },

  resumeSession: () => {
    const active = get().activeSession;
    if (!active || !active.isPaused) return;
    set({
      activeSession: {
        ...active,
        resumedAt: Date.now(),
        isPaused: false,
      },
    });
  },

  recordSessionBpm: (bpm) => {
    const active = get().activeSession;
    if (!active || bpm <= active.maxBpm) return;
    set({
      activeSession: {
        ...active,
        maxBpm: Math.round(bpm),
      },
    });
  },

  recordSessionSection: (sectionLabel) => {
    const active = get().activeSession;
    if (!active || active.practicedSections.includes(sectionLabel)) return;
    set({
      activeSession: {
        ...active,
        practicedSections: [...active.practicedSections, sectionLabel],
      },
    });
  },

  completeSession: (notes = '') => {
    const active = get().activeSession;
    if (!active) return null;
    const now = Date.now();
    const running =
      !active.isPaused && active.resumedAt ? Math.floor((now - active.resumedAt) / 1000) : 0;
    const totalSeconds = Math.max(1, active.accumulatedSeconds + running);

    const record: PracticeSessionRecord = {
      id: `sess-${now}-${Math.random().toString(36).slice(2, 6)}`,
      tabId: active.tabId,
      tabTitle: active.tabTitle,
      artist: active.artist,
      startedAt: active.startedAt,
      endedAt: now,
      durationSeconds: totalSeconds,
      startBpm: active.startBpm,
      maxBpm: active.maxBpm,
      practicedSections: active.practicedSections,
      notes: notes.trim(),
    };

    const nextSessions = [record, ...get().sessions];
    saveJson(SESSIONS_KEY, nextSessions);
    set({ sessions: nextSessions, activeSession: null });
    return record;
  },

  addCompletedSession: (session) => {
    const record: PracticeSessionRecord = {
      ...session,
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const nextSessions = [record, ...get().sessions];
    saveJson(SESSIONS_KEY, nextSessions);
    set({ sessions: nextSessions });
    return record;
  },

  discardSession: () => set({ activeSession: null }),

  saveLoopSection: (section) => {
    const next: SavedLoopSection = {
      ...section,
      id: `loop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    const updated = [next, ...get().savedLoops];
    saveJson(LOOPS_KEY, updated);
    set({ savedLoops: updated });
  },

  updateLoopSection: (id, patch) => {
    const updated = get().savedLoops.map((item) => (item.id === id ? { ...item, ...patch } : item));
    saveJson(LOOPS_KEY, updated);
    set({ savedLoops: updated });
  },

  deleteLoopSection: (id) => {
    const updated = get().savedLoops.filter((item) => item.id !== id);
    saveJson(LOOPS_KEY, updated);
    set({ savedLoops: updated });
  },

  addGoal: (goal) => {
    const next: PracticeGoal = {
      ...goal,
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    const updated = [next, ...get().goals];
    saveJson(GOALS_KEY, updated);
    set({ goals: updated });
  },

  deleteGoal: (id) => {
    const updated = get().goals.filter((g) => g.id !== id);
    saveJson(GOALS_KEY, updated);
    set({ goals: updated });
  },

  createRoutine: (name, description, steps) => {
    const id = `routine-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const next: PracticeRoutine = {
      id,
      name: name.trim() || 'Custom Routine',
      description: description.trim(),
      steps,
      createdAt: Date.now(),
      lastCompletedAt: null,
    };
    const updated = [next, ...get().routines];
    saveJson(ROUTINES_KEY, updated);
    set({ routines: updated });
    return id;
  },

  updateRoutine: (id, patch) => {
    const updated = get().routines.map((r) => (r.id === id ? { ...r, ...patch } : r));
    saveJson(ROUTINES_KEY, updated);
    set({ routines: updated });
  },

  markRoutineCompleted: (id) => {
    const updated = get().routines.map((r) =>
      r.id === id ? { ...r, lastCompletedAt: Date.now() } : r,
    );
    saveJson(ROUTINES_KEY, updated);
    set({ routines: updated });
  },

  deleteRoutine: (id) => {
    const updated = get().routines.filter((r) => r.id !== id);
    saveJson(ROUTINES_KEY, updated);
    set({ routines: updated });
  },

  exportPracticeBackup: () => {
    const { sessions, savedLoops, goals, routines } = get();
    return JSON.stringify({ version: 1, exportedAt: Date.now(), sessions, savedLoops, goals, routines }, null, 2);
  },

  importPracticeBackup: (json) => {
    try {
      const parsed = JSON.parse(json) as {
        sessions?: PracticeSessionRecord[];
        savedLoops?: SavedLoopSection[];
        goals?: PracticeGoal[];
        routines?: PracticeRoutine[];
      };
      if (!parsed || typeof parsed !== 'object') return false;
      const sessions = Array.isArray(parsed.sessions) ? parsed.sessions : get().sessions;
      const savedLoops = Array.isArray(parsed.savedLoops) ? parsed.savedLoops : get().savedLoops;
      const goals = Array.isArray(parsed.goals) ? parsed.goals : get().goals;
      const routines = Array.isArray(parsed.routines) ? parsed.routines : get().routines;
      saveJson(SESSIONS_KEY, sessions);
      saveJson(LOOPS_KEY, savedLoops);
      saveJson(GOALS_KEY, goals);
      saveJson(ROUTINES_KEY, routines);
      set({ sessions, savedLoops, goals, routines });
      return true;
    } catch {
      return false;
    }
  },

  clearAllPracticeData: () => {
    saveJson(SESSIONS_KEY, []);
    saveJson(LOOPS_KEY, []);
    saveJson(GOALS_KEY, []);
    set({ sessions: [], savedLoops: [], goals: [], activeSession: null });
  },
}));

export const PRACTICE_STATUS_LABELS: Record<PracticeStatus, string> = {
  not_started: 'Not Started',
  learning: 'Learning',
  practicing: 'Practicing',
  comfortable: 'Comfortable',
  mastered: 'Mastered',
};
