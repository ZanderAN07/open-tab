import { useEffect } from 'react';
import { useBookStore } from '@/stores/bookStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import type { AppLanguage, AppRoute } from '@/types/settings';

const ROUTE_TITLES: Record<AppLanguage, Record<AppRoute, string>> = {
  en: {
    player: 'OpenTab — Free Songsterr Alternative & Online Guitar Pro Tab Player',
    home: 'Discover Guitar Tabs, Riffs & Practice Tools — OpenTab',
    books: 'Free Heavy Metal Guitar Workbooks & Interactive Tab Lessons — OpenTab',
    library: 'Open Guitar Tab Library — Guitar Pro & MusicXML — OpenTab',
    tools: 'Free Online Guitar Tuner, Metronome, Chord & Scale Finder — OpenTab',
    practice: 'Guitar Practice Tracker, Heatmap & Routine Planner — OpenTab',
    editor: 'Free Online Guitar Tab Editor & Guitar Pro (.gp) Exporter — OpenTab',
    settings: 'Studio Settings & SoundFont Preferences — OpenTab',
    song: 'Song Tablature Details — OpenTab',
  },
  'zh-CN': {
    player: 'OpenTab — 免费开源吉他六线谱播放器（在线 Guitar Pro / Songsterr 替代）',
    home: '探索吉他六线谱与练习工具 — OpenTab',
    books: '重金属节奏与主奏吉他教材 · 96 节双语互动六线谱课程 — OpenTab',
    library: '开源吉他六线谱库 · 在线播放与本地导入 GP5/GPX/GP — OpenTab',
    tools: '免费在线吉他调音器、节拍器、828 和弦与音阶指板查询 — OpenTab',
    practice: '吉他练琴打卡热力图、速度进阶与练琴计划 — OpenTab',
    editor: '免费在线吉他六线谱编辑器 · 支持导出 Guitar Pro (.gp) — OpenTab',
    settings: '工作室偏好与音源设置 — OpenTab',
    song: '曲目六线谱详情 — OpenTab',
  },
};

export function useRouteSeo(): void {
  const route = useUiStore((s) => s.route);
  const language = useUiStore((s) => s.language);
  const scoreTitle = usePlayerStore((s) => s.score?.title ?? '');
  const scoreArtist = usePlayerStore((s) => s.score?.artist ?? '');
  const activeStudyTitle = useBookStore((s) => s.activeStudy?.exercise.title ?? '');

  useEffect(() => {
    if (route === 'player' && activeStudyTitle) {
      document.title = `${activeStudyTitle} — OpenTab`;
      return;
    }
    if (route === 'player' && scoreTitle) {
      document.title = scoreArtist
        ? `${scoreTitle} · ${scoreArtist} — OpenTab`
        : `${scoreTitle} — OpenTab`;
      return;
    }
    const title = ROUTE_TITLES[language]?.[route] ?? ROUTE_TITLES.en.player;
    document.title = title;
  }, [route, language, scoreTitle, scoreArtist, activeStudyTitle]);
}
