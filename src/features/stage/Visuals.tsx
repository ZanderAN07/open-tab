import { useTranslation } from '@/i18n/useTranslation';
import { useUiStore } from '@/stores/uiStore';
import type { UserPreferences } from '@/types/settings';

export function Visuals() {
  const { t, isZh } = useTranslation();
  const p = useUiStore((s) => s.preferences),
    set = useUiStore((s) => s.updatePreferences);
  const sliders = [
    ['stageAngle', 'Camera angle', '镜头角度', 0, 35, 1],
    ['stageZoom', 'Zoom', '缩放', 0.55, 1.6, 0.05],
    ['stageIntensity', 'String motion', '琴弦动态', 0, 1.5, 0.05],
    ['stageBend', 'Bend displacement', '推弦幅度', 0, 1.5, 0.05],
    ['stageGlow', 'Note glow', '音符光晕', 0, 1.5, 0.05],
  ] as const;
  const switches = [
    ['stageTracking', 'Camera tracking', '镜头跟随'],
    ['stageVibrato', 'Vibrato motion', '揉弦动画'],
    ['stageGhost', t('stage.ghost'), t('stage.ghost')],
    ['stageNumbers', t('stage.numbers'), t('stage.numbers')],
    ['stageLabels', 'String labels', '弦名'],
    ['stageAnnotations', 'Technique annotations', '技巧标注'],
    ['fretboardLeftHanded', 'Left-handed', '左手模式'],
    ['stageVertical', 'Cinema · 9:16', '影院 · 9:16'],
    ['stageReduced', 'Reduce motion', '减少动态效果'],
  ] as const;
  return (
    <div className="visuals">
      <label>
        {t('stage.wood')}
        <select
          value={p.stageWood}
          onChange={(e) => set({ stageWood: e.target.value as UserPreferences['stageWood'] })}
        >
          {(['maple', 'ebony', 'rosewood'] as const).map((v) => (
            <option key={v} value={v}>
              {t(`stage.${v}`)}
            </option>
          ))}
        </select>
      </label>
      {sliders.map(([key, en, zh, min, max, step]) => (
        <label key={key}>
          {isZh ? zh : en}
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={p[key]}
            onChange={(e) => set({ [key]: +e.target.value })}
          />
          <output>{key === 'stageAngle' ? p[key] + '°' : Math.round(p[key] * 100) + '%'}</output>
        </label>
      ))}
      {switches.map(([key, en, zh]) => (
        <label key={key}>
          {isZh ? zh : en}
          <input type="checkbox" checked={p[key]} onChange={(e) => set({ [key]: e.target.checked })} />
        </label>
      ))}
    </div>
  );
}
