import type { TimelineNoteEvent, VibratoSettingsConfig } from '@/types/music';
import type { UserPreferences } from '@/types/settings';
import { evaluateBendEnvelope, evaluateVibrato, evaluateWhammy } from './physics';

export function expression(
  n: TimelineNoteEvent,
  tick: number,
  p: UserPreferences,
  v: VibratoSettingsConfig,
) {
  const bend = evaluateBendEnvelope(n, tick) * 2;
  const displacement = Math.min(bend, 6) * 0.21 + Math.max(0, bend - 6) * 0.15;
  let dy = displacement * p.stageBend + evaluateWhammy(n, tick) * 0.16;
  if (p.stageVibrato && !p.stageReduced) {
    dy += evaluateVibrato(n, tick, v);
  }
  return dy * p.stageIntensity;
}
