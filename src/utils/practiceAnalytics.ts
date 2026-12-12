import type { PracticeSessionRecord } from '@/types/practice';

export interface HeatmapDay {
  dateKey: string; // YYYY-MM-DD
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface PracticeAnalyticsSummary {
  todayMinutes: number;
  weekMinutes: number;
  monthMinutes: number;
  totalMinutes: number;
  totalSessions: number;
  currentStreakDays: number;
  heatmap: HeatmapDay[];
  songBpmProgress: Array<{
    tabTitle: string;
    sessionsCount: number;
    bestBpm: number;
    firstBpm: number;
    totalMinutes: number;
  }>;
}

export function toDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computePracticeAnalytics(
  sessions: readonly PracticeSessionRecord[],
  nowTs = Date.now(),
  heatmapDays = 84,
): PracticeAnalyticsSummary {
  const daySeconds = new Map<string, number>();
  let totalSeconds = 0;
  let weekSeconds = 0;
  let monthSeconds = 0;

  const todayKey = toDateKey(nowTs);
  const sevenDaysAgo = nowTs - 7 * 86_400_000;
  const thirtyDaysAgo = nowTs - 30 * 86_400_000;

  const songMap = new Map<
    string,
    { sessionsCount: number; bestBpm: number; firstBpm: number; oldestTs: number; totalSec: number }
  >();

  for (const s of sessions) {
    const sec = Math.max(0, s.durationSeconds);
    totalSeconds += sec;
    if (s.startedAt >= sevenDaysAgo) weekSeconds += sec;
    if (s.startedAt >= thirtyDaysAgo) monthSeconds += sec;

    const key = toDateKey(s.startedAt);
    daySeconds.set(key, (daySeconds.get(key) ?? 0) + sec);

    const existing = songMap.get(s.tabTitle);
    if (!existing) {
      songMap.set(s.tabTitle, {
        sessionsCount: 1,
        bestBpm: s.maxBpm,
        firstBpm: s.startBpm,
        oldestTs: s.startedAt,
        totalSec: sec,
      });
    } else {
      existing.sessionsCount += 1;
      existing.bestBpm = Math.max(existing.bestBpm, s.maxBpm);
      existing.totalSec += sec;
      if (s.startedAt < existing.oldestTs) {
        existing.oldestTs = s.startedAt;
        existing.firstBpm = s.startBpm;
      }
    }
  }

  // Compute current consecutive-day streak ending today (or yesterday if not practiced today yet)
  let streak = 0;
  const startOffset = (daySeconds.get(todayKey) ?? 0) > 0 ? 0 : 1;
  for (let offset = startOffset; offset < 365; offset += 1) {
    const key = toDateKey(nowTs - offset * 86_400_000);
    if ((daySeconds.get(key) ?? 0) > 0) {
      streak += 1;
    } else {
      break;
    }
  }

  // Build rolling heatmap ending today
  const heatmap: HeatmapDay[] = [];
  for (let i = heatmapDays - 1; i >= 0; i -= 1) {
    const key = toDateKey(nowTs - i * 86_400_000);
    const mins = Math.round((daySeconds.get(key) ?? 0) / 60);
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (mins >= 45) level = 4;
    else if (mins >= 25) level = 3;
    else if (mins >= 10) level = 2;
    else if (mins > 0) level = 1;
    heatmap.push({ dateKey: key, minutes: mins, level });
  }

  const songBpmProgress = [...songMap.entries()]
    .map(([tabTitle, v]) => ({
      tabTitle,
      sessionsCount: v.sessionsCount,
      bestBpm: v.bestBpm,
      firstBpm: v.firstBpm,
      totalMinutes: Math.max(1, Math.round(v.totalSec / 60)),
    }))
    .sort((a, b) => b.totalMinutes - a.totalMinutes);

  return {
    todayMinutes: Math.round((daySeconds.get(todayKey) ?? 0) / 60),
    weekMinutes: Math.round(weekSeconds / 60),
    monthMinutes: Math.round(monthSeconds / 60),
    totalMinutes: Math.round(totalSeconds / 60),
    totalSessions: sessions.length,
    currentStreakDays: streak,
    heatmap,
    songBpmProgress,
  };
}
