/**
 * Route-specific SEO metadata and structured data injected at Cloudflare Edge
 * via HTMLRewriter so every SPA landing page has unique title, description,
 * canonical URL, Open Graph tags, keywords, and crawler-readable noscript HTML.
 */

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  keywords: string;
  heading: string;
  bodySummary: string;
  jsonLd: Record<string, unknown>;
}

const SITE_ORIGIN = 'https://opentab.opentab-studio.workers.dev';

export const ROUTE_SEO_MAP: Readonly<Record<string, RouteSeoMeta>> = {
  '/': {
    path: '/',
    title: 'OpenTab — Free Songsterr Alternative & Online Guitar Pro Tab Player',
    description:
      'Free, open-source online Guitar Pro (GP3/GP4/GP5/GPX/GP) & MusicXML tab player — the local-first Songsterr alternative with zero paywalls. Play tabs with synchronized virtual fretboard, A–B loop, progressive BPM speed trainer, Studio HQ SoundFont, track mixer, tuner & metronome. 免费开源吉他六线谱播放器与练琴工作室。',
    keywords:
      'OpenTab, Songsterr alternative, free guitar tabs, online Guitar Pro player, GP5 player online, GPX viewer, GP7 tab player, MusicXML guitar player, interactive guitar tablature, virtual guitar fretboard, guitar speed trainer, A-B loop guitar practice, open source guitar app, 免费吉他谱, 开源六线谱播放器, 在线打开GP5吉他谱, Songsterr免费替代, 吉他练习软件',
    heading: 'OpenTab — Free Songsterr Alternative & Interactive Guitar Tab Player',
    bodySummary:
      'OpenTab is a free, open-source, local-first guitar tablature player and music practice studio. Open Guitar Pro (GP3, GP4, GP5, GPX, GP) and MusicXML files directly in your browser with synchronized playback, virtual fretboard, A–B looping, progressive BPM training, multi-track mixer, Studio HQ SoundFont, original backing audio sync, chromatic tuner, metronome, chord & scale explorer, and 3 bilingual English / 简体中文 heavy metal guitar workbooks.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'OpenTab',
          alternateName: ['OpenTab Guitar Tablature Studio', '开源吉他六线谱播放器'],
          url: `${SITE_ORIGIN}/`,
          applicationCategory: 'MusicApplication',
          operatingSystem: 'Web',
          inLanguage: ['en', 'zh-CN'],
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          featureList: [
            'Interactive Guitar Pro (GP3, GP4, GP5, GPX, GP) and MusicXML tab playback',
            'Synchronized virtual guitar fretboard with scale and chord overlays',
            'A–B measure looping and progressive BPM speed trainer',
            'Multi-track mixer with solo, mute, volume, and pitch transposition',
            'Studio HQ SoundFont, Web Audio amp/cabinet tone chain, and Original Audio sync',
            'Chromatic microphone guitar tuner, pro metronome, 828-chord library, and tab editor',
            '3 bilingual (English & Simplified Chinese) curated heavy metal guitar workbooks (96 exercises)',
          ],
          description:
            'Free, open-source, local-first Songsterr alternative and interactive Guitar Pro / MusicXML tablature player with virtual fretboard, speed trainer, track mixer, tuner, metronome, and bilingual guitar workbooks.',
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Is OpenTab a free Songsterr alternative without subscriptions or paywalls?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. OpenTab is 100% free and open-source with no subscriptions, ads, or paywalls. Playback speed control (25%–200%), A–B looping, progressive BPM training, track solo/mute, virtual fretboard, and local Guitar Pro import are all free.',
              },
            },
            {
              '@type': 'Question',
              name: 'Can I open Guitar Pro (GP3, GP4, GP5, GPX, GP) and MusicXML files online without uploading to a server?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. OpenTab is local-first: your imported Guitar Pro and MusicXML files are parsed in the browser using alphaTab and stored locally in IndexedDB without requiring an account or server upload.',
              },
            },
            {
              '@type': 'Question',
              name: 'Does OpenTab include a guitar tuner, metronome, chord finder, and tab editor?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. OpenTab includes a real-time microphone chromatic guitar tuner, a lookahead practice metronome with subdivisions and tap tempo, an 828-chord / 3,283-voicing guitar chord and scale explorer, Circle of Fifths, and an online Guitar Pro (.gp) tab editor.',
              },
            },
          ],
        },
      ],
    },
  },
  '/books': {
    path: '/books',
    title: 'Free Heavy Metal Guitar Workbooks & Interactive Tab Lessons — OpenTab',
    description:
      'Study 96 interactive Guitar Pro riffs, exercises, and multi-track solo studies across 3 bilingual (English & 简体中文) workbooks: Heavy Metal Rhythm Vol. 1 & 2 and Heavy Metal Lead Vol. 1. Master power chords, palm muting, Drop D, barre chords, pentatonics, bends, Dorian mode & two-hand tapping.',
    keywords:
      'heavy metal guitar lessons, free guitar workbook tabs, metal rhythm guitar exercises, heavy metal lead guitar tabs, power chords exercises, palm muting riffs, Drop D guitar tabs, minor pentatonic solo lessons, two-hand tapping exercises, 重金属节奏吉他教材, 重金属主奏吉他教程, 电吉他系统练习六线谱',
    heading: 'Curated Interactive Guitar Workbooks (English & 简体中文)',
    bodySummary:
      'Practice 18 chapters and 96 alphaTab-verified Guitar Pro exercises across Heavy Metal Rhythm Guitar Vol. 1 (31 riffs), Heavy Metal Rhythm Guitar Vol. 2 (32 riffs including Drop D, CAGED & odd meters), and Heavy Metal Lead Guitar Vol. 1 (33 multi-track Lead + Rhythm + Bass solo studies with bends, sequences, Aeolian, Dorian, harmonics, whammy & two-hand tapping).',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'OpenTab Curated Bilingual Guitar Workbooks',
      url: `${SITE_ORIGIN}/books`,
      numberOfItems: 3,
      itemListElement: [
        {
          '@type': 'Course',
          position: 1,
          name: 'Heavy Metal Rhythm Guitar — Vol. 1 (重金属节奏吉他 · 第一册)',
          description:
            '6 chapters and 31 interactive Guitar Pro exercises covering power chords, palm muting, left-hand muting, fourth dyads, syncopation, legato, rhythm bends, open chords, and blues-scale heavy riffs.',
          isAccessibleForFree: true,
          inLanguage: ['en', 'zh-CN'],
        },
        {
          '@type': 'Course',
          position: 2,
          name: 'Heavy Metal Rhythm Guitar — Vol. 2 (重金属节奏吉他 · 第二册)',
          description:
            '6 chapters and 32 interactive Guitar Pro exercises covering barre chords, major/minor rock harmony, 16th-note gallops, CAGED shapes, pinch harmonics, dissonant dyads, triplets, odd meters, and Drop D riffs.',
          isAccessibleForFree: true,
          inLanguage: ['en', 'zh-CN'],
        },
        {
          '@type': 'Course',
          position: 3,
          name: 'Heavy Metal Lead Guitar — Vol. 1 (重金属主奏吉他 · 第一册)',
          description:
            '6 chapters and 33 multi-track Lead + Rhythm + Bass exercises covering minor pentatonic, full/half/1.5-step bends, vibrato, 16th-note speed picking, blues phrasing, Natural Minor, Dorian mode, sequences, harmonics, whammy dips, and two-hand tapping.',
          isAccessibleForFree: true,
          inLanguage: ['en', 'zh-CN'],
        },
      ],
    },
  },
  '/library': {
    path: '/library',
    title: 'Open Guitar Tab Library — Play & Import Guitar Pro / MusicXML Tabs — OpenTab',
    description:
      'Search, filter, and play interactive guitar tablature online or import your own GP3, GP4, GP5, GPX, GP, and MusicXML files locally with zero account required. Filter by artist, difficulty, tuning, and genre. 免费吉他六线谱库，支持本地导入 Guitar Pro 与 MusicXML。',
    keywords:
      'guitar tab library, free guitar pro tabs, open guitar tabs, MusicXML guitar tabs, import GP5 online, alternate tuning guitar tabs, classical guitar tabs, rock guitar tabs, 吉他六线谱库, 免费吉他谱搜索, 本地GP5管理',
    heading: 'Open Guitar Tab Library & Local Guitar Pro Importer',
    bodySummary:
      'Browse and play interactive guitar scores by artist, genre, tuning, and difficulty, or drag-and-drop your local Guitar Pro (GP3–GP8) and MusicXML files into a private IndexedDB library with offline caching, favorites, and collections.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'OpenTab Guitar Tab Library',
      url: `${SITE_ORIGIN}/library`,
      description:
        'Searchable interactive guitar tablature library with local GP3/GP4/GP5/GPX/GP and MusicXML import.',
    },
  },
  '/tools': {
    path: '/tools',
    title: 'Free Online Guitar Tuner, Metronome, Chord & Scale Finder — OpenTab',
    description:
      'All-in-one free online guitar utilities: real-time microphone chromatic tuner (standard & Drop D/alternate tunings), precision practice metronome with tap tempo & subdivisions, 828-chord / 3,283-voicing guitar chord explorer, scale fretboard viewer & Circle of Fifths. 免费在线吉他调音器、节拍器、和弦与音阶查询工具。',
    keywords:
      'free online guitar tuner microphone, chromatic guitar tuner online, Drop D tuner online, online guitar metronome, tap tempo metronome, guitar chord finder, guitar chord diagrams, guitar scale fretboard explorer, circle of fifths guitar, 在线吉他调音器, 网页吉他节拍器, 吉他和弦指法查询, 吉他音阶指板图',
    heading: 'Free Online Guitar Tuner, Metronome, Chord & Scale Explorer',
    bodySummary:
      'Tune your guitar with a real-time microphone chromatic tuner (A4 calibration & alternate tunings), lock timing with a Web Audio metronome (accents, triplets, swing, silent bars, tempo ramp), explore 828 guitar chords / 3,283 voicings, visualize scales across the fretboard, and build progressions with the Circle of Fifths.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'OpenTab Guitar Utilities — Tuner, Metronome, Chords & Scales',
      url: `${SITE_ORIGIN}/tools`,
      applicationCategory: 'MusicApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  },
  '/practice': {
    path: '/practice',
    title: 'Guitar Practice Tracker, Activity Heatmap & Routine Planner — OpenTab',
    description:
      'Track daily guitar practice duration, streaks, BPM progression, song mastery, and custom timed practice routines locally in your browser with a GitHub-style activity heatmap. 吉他练琴记录、打卡热力图与自定义练琴计划工具。',
    keywords:
      'guitar practice tracker, guitar practice log app, guitar practice routine planner, BPM speed progression tracker, guitar practice streak heatmap, 吉他练琴打卡, 练琴计划表, 每日练琴记录',
    heading: 'Personal Guitar Practice Dashboard & Routine Planner',
    bodySummary:
      'Record real practice time, build daily streaks on a 12-week contribution heatmap, track BPM milestones across songs and workbook exercises, and run structured timed practice routines.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'OpenTab Guitar Practice Dashboard & Planner',
      url: `${SITE_ORIGIN}/practice`,
      applicationCategory: 'MusicApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
    },
  },
  '/editor': {
    path: '/editor',
    title: 'Free Online Guitar Tab Editor & Guitar Pro (.gp) Exporter — OpenTab',
    description:
      'Create, edit, and audition guitar tablature directly in your browser. Edit frets, strings, rests, note durations, tempo, tunings, and multiple tracks with undo/redo and real Guitar Pro (.gp) binary export. 免费在线吉他六线谱编辑器与打谱工具。',
    keywords:
      'free online guitar tab editor, online Guitar Pro editor, guitar tab creator browser, export gp file online, write guitar tabs free, 在线吉他谱编辑器, 网页免费打谱软件, 六线谱制作导出GP',
    heading: 'Free Online Guitar Tablature Editor & Guitar Pro (.gp) Exporter',
    bodySummary:
      'Compose and edit multi-track guitar tablature with interactive fret/string editing, duration controls, copy/paste measures, undo/redo, instant playback preview, and binary Guitar Pro (.gp) export.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'OpenTab Online Guitar Tab Editor',
      url: `${SITE_ORIGIN}/editor`,
      applicationCategory: 'MusicApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
    },
  },
  '/home': {
    path: '/home',
    title: 'Discover Interactive Guitar Tabs, Riffs & Practice Studio — OpenTab',
    description:
      'Discover interactive guitar tablature, curated heavy metal guitar workbooks, popular rock riffs, and free guitar practice utilities in OpenTab. 探索互动吉他六线谱、系统教材与免费吉他练习工具。',
    keywords:
      'discover guitar tabs, guitar riffs tabs, interactive guitar practice platform, OpenTab home, 吉他谱推荐, 热门吉他Riff六线谱',
    heading: 'OpenTab — Discover Guitar Tabs & Practice Resources',
    bodySummary:
      'Jump back into recent tabs, explore curated guitar workbooks, discover classic rock and metal riffs, and launch free browser-based guitar practice tools.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'OpenTab Discovery Home',
      url: `${SITE_ORIGIN}/home`,
    },
  },
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getRouteSeo(pathname: string): RouteSeoMeta | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '').toLowerCase() : '/';
  return ROUTE_SEO_MAP[normalized] ?? null;
}

export function rewriteHtmlForSeo(response: Response, seo: RouteSeoMeta): Response {
  const canonicalUrl = `${SITE_ORIGIN}${seo.path === '/' ? '/' : seo.path}`;
  const jsonLdString = JSON.stringify(seo.jsonLd);

  const noscriptHtml = `<main style="max-width:760px;margin:48px auto;padding:0 20px;font-family:system-ui,sans-serif;line-height:1.65;">
  <h1>${escapeHtml(seo.heading)}</h1>
  <p>${escapeHtml(seo.bodySummary)}</p>
  <nav aria-label="OpenTab sections">
    <ul>
      <li><a href="/">Interactive Guitar Tab Player (Guitar Pro &amp; MusicXML)</a></li>
      <li><a href="/books">Curated Heavy Metal Guitar Workbooks (96 Bilingual Lessons)</a></li>
      <li><a href="/library">Open Guitar Tab Library &amp; Local Importer</a></li>
      <li><a href="/tools">Free Online Guitar Tuner, Metronome, 828 Chords &amp; Scales</a></li>
      <li><a href="/practice">Guitar Practice Dashboard, Heatmap &amp; Routine Planner</a></li>
      <li><a href="/editor">Free Online Guitar Tab Editor (.gp Exporter)</a></li>
    </ul>
  </nav>
</main>`;

  return new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(seo.title);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', seo.description);
      },
    })
    .on('meta[name="keywords"]', {
      element(el) {
        el.setAttribute('content', seo.keywords);
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', canonicalUrl);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', seo.title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', seo.description);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', canonicalUrl);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', seo.title);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', seo.description);
      },
    })
    .on('script[type="application/ld+json"]', {
      element(el) {
        el.setInnerContent(jsonLdString);
      },
    })
    .on('noscript', {
      element(el) {
        el.setInnerContent(noscriptHtml, { html: true });
      },
    })
    .transform(response);
}
