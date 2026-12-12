import { describe, expect, it } from 'vitest';
import type { PracticeSessionRecord } from '@/types/practice';
import { computePracticeAnalytics } from '@/utils/practiceAnalytics';

describe('practiceAnalytics', () => {
  it('returns zeroed metrics for new users with no recorded sessions', () => {
    const result = computePracticeAnalytics([], Date.UTC(2026, 11, 11, 12, 0, 0));
    expect(result.todayMinutes).toBe(0);
    expect(result.weekMinutes).toBe(0);
    expect(result.totalMinutes).toBe(0);
    expect(result.currentStreakDays).toBe(0);
    expect(result.heatmap).toHaveLength(84);
    expect(result.songBpmProgress).toEqual([]);
  });

  it('computes real durations, consecutive day streak, and song BPM progress', () => {
    const now = new Date(2026, 11, 11, 14, 0, 0).getTime();
    const yesterday = now - 86_400_000;
    const sessions: PracticeSessionRecord[] = [
      {
        id: 's1',
        tabId: 'bundled-emerald-drive',
        tabTitle: 'Emerald Drive',
        artist: 'OpenTab Originals',
        startedAt: yesterday,
        endedAt: yesterday + 900_000,
        durationSeconds: 900,
        startBpm: 90,
        maxBpm: 105,
        practicedSections: [],
        notes: '',
      },
      {
        id: 's2',
        tabId: 'bundled-emerald-drive',
        tabTitle: 'Emerald Drive',
        artist: 'OpenTab Originals',
        startedAt: now - 1_200_000,
        endedAt: now,
        durationSeconds: 1200,
        startBpm: 105,
        maxBpm: 124,
        practicedSections: [],
        notes: '',
      },
    ];

    const summary = computePracticeAnalytics(sessions, now);
    expect(summary.todayMinutes).toBe(20);
    expect(summary.weekMinutes).toBe(35);
    expect(summary.totalMinutes).toBe(35);
    expect(summary.currentStreakDays).toBe(2);
    expect(summary.songBpmProgress[0]).toMatchObject({
      tabTitle: 'Emerald Drive',
      sessionsCount: 2,
      firstBpm: 90,
      bestBpm: 124,
    });
  });
});
