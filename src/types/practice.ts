import type { PracticeStatus } from '@/types/library';

export interface SavedLoopSection {
  id: string;
  tabId: string;
  name: string;
  startBar: number;
  endBar: number;
  startTick: number;
  endTick: number;
  mastery: PracticeStatus;
  annotation: string;
  createdAt: number;
}

export interface ProgressiveTrainerConfig {
  enabled: boolean;
  startBpm: number;
  targetBpm: number;
  stepBpm: number;
  repsPerLevel: number;
  restSeconds: number;
  restUntil?: number;
  currentBpm: number;
  currentRep: number;
  completedLevels: number;
  isResting: boolean;
}

export interface PracticeSessionRecord {
  id: string;
  tabId: string | null;
  tabTitle: string;
  artist: string;
  startedAt: number;
  endedAt: number;
  durationSeconds: number;
  startBpm: number;
  maxBpm: number;
  practicedSections: string[];
  notes: string;
}

export interface PracticeGoal {
  id: string;
  title: string;
  dailyMinutesTarget: number;
  targetBpm?: number;
  tabId?: string;
  createdAt: number;
}

export interface RoutineStep {
  id: string;
  title: string;
  category: 'warmup' | 'technique' | 'song' | 'improvisation' | 'rest';
  durationMinutes: number;
  targetBpm?: number;
  notes?: string;
}

export interface PracticeRoutine {
  id: string;
  name: string;
  description: string;
  steps: RoutineStep[];
  createdAt: number;
  lastCompletedAt: number | null;
}
