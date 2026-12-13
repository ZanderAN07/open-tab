/**
 * Heavy Metal Rhythm Guitar — Vol. 1 (Chapters 1–3, 16 exercises, EN + zh-CN)
 */

const mkTracks = (gtrTex, bassTex) => [
  { name: 'Rhythm Guitar', instrument: 30, tex: gtrTex },
  { name: 'Electric Bass', instrument: 34, isBass: true, tex: bassTex },
];

export const RHYTHM_VOL1_CH1_3 = [
  // ============================ CHAPTER 1 ============================
  {
    id: 'ch01',
    number: 1,
    en: {
      title: 'Chapter 1 — Power Chords & Basic Rhythms',
      summary:
        'Master 6th- and 5th-string power chords, whole/half/quarter/eighth rhythms, string transitions, clean rests, power-chord slides, and your first rock study.',
      overview:
        'Chapter 1 lays the physical and rhythmic foundation of heavy metal rhythm guitar. You will shape sturdy two-note power chords on the 6th and 5th strings, lock your picking hand to whole, half, quarter, and eighth-note pulses, jump cleanly between strings, silence rests on command, glide through power-chord slides, and combine every skill in your first 8-bar rhythm study.',
      keyConcepts: [
        'Build movable two-note power chords (root + perfect 5th) on the 6th and 5th strings using index + ring/pinky.',
        'Count whole (4 beats), half (2 beats), quarter (1 beat), and eighth (1/2 beat) note durations accurately with a metronome.',
        'Switch smoothly between 6th- and 5th-string roots while muting unused adjacent strings.',
        'Execute silent rests and clean power-chord slides to add articulation and movement to simple progressions.',
      ],
    },
    zh: {
      title: '第 1 章 — 强力和弦与基本节奏',
      summary:
        '掌握 6 弦与 5 弦强力和弦、全/二/四/八分音符拍感、跨弦切换、干脆休止、强力和弦滑奏与首支节奏实战曲。',
      overview:
        '第 1 章为你打下重金属节奏吉他的核心基本功。你将建立稳固的 6 弦与 5 弦两音强力和弦手型，跟随节拍器精准掌控全音符、二分音符、四分音符与八分下拨，熟练完成跨弦换把、静音休止与强力和弦滑奏，并在章末 8 小节综合练习曲中完成首次实战合奏。',
      keyConcepts: [
        '用食指配无名指（或小指）在 6 弦和 5 弦构建可移动强力和弦（根音 + 纯五度）。',
        '结合节拍器精准数拍：全音符（4 拍）、二分音符（2 拍）、四分音符（1 拍）与八分音符（半拍）。',
        '在 6 弦与 5 弦根音间流畅跨弦切换，同时护住相邻空弦避免杂音。',
        '通过干净的休止符制音与强力和弦滑奏，让基础进行立刻充满摇滚生命力。',
      ],
    },
    exercises: [
      {
        id: 'ch01-01-sixth-string-power-chords',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 88,
        tuning: 'E Standard',
        techniques: ['Power Chords', '6th-String Root'],
        tracks: mkTracks(
          `:1 (3.6 5.5) | :1 (5.6 7.5) | :2 (3.6 5.5) (5.6 7.5) | :2 (1.6 3.5) (0.6 2.5) |`,
          `:1 3.4 | :1 5.4 | :2 3.4 5.4 | :2 1.4 0.4 |`,
        ),
        en: {
          title: '6th-String Power Chords & Whole/Half Pulse',
          summary:
            'Shape clean two-note power chords (G5, A5, F5, E5) on strings 6 and 5 while sustaining whole and half notes cleanly.',
          theoryExplanation:
            'A power chord (labeled "5", such as G5 or A5) contains only a root note and a perfect fifth—no major or minor third. Because those two pitches reinforce each other harmonically without clashing overtones, power chords roar clearly through high-gain distortion anywhere along the 6th string.',
          mechanics: {
            frettingHand:
              'Place your index finger right behind the root fret on the 6th string and your ring finger (or pinky) two frets higher on the 5th string; let the underside of your index lightly mute strings 4–1.',
            pickingHand:
              'Use a single firm, relaxed downstroke strictly across strings 6 and 5 so only your two target pitches sound.',
          },
          practiceSteps: [
            'Start at 65 BPM and count "1-2-3-4" aloud on Bars 1–2 so each whole note sustains its full four beats.',
            'On Bars 3–4, shift your entire index + ring hand frame as one locked unit between G5 (3/5), A5 (5/7), F5 (1/3), and open E5 (0/2).',
            'Listen closely for unwanted open D or G string bleed—adjust your index finger angle to mute them passively.',
            'Use Ramp to Target (65 → 88 BPM) once every chord rings full and buzz-free.',
          ],
          commonMistakes: [
            {
              mistake: 'Picking through strings 4 and 3 accidentally, causing dissonant open-string ring.',
              fix: 'Rest the soft belly of your index finger lightly against strings 4–1 and keep your pick stroke focused tightly on the bottom two strings.',
            },
            {
              mistake: 'Rebuilding the chord finger by finger on every fret change.',
              fix: 'Keep the two-fret spacing frozen in mid-air while gliding smoothly along the 6th string.',
            },
          ],
          checklist: [
            'G5 (3/5), A5 (5/7), F5 (1/3), and E5 (0/2) ring cleanly with zero fret buzz',
            'Unused strings 4–1 stay completely quiet on every downstroke',
            'Whole notes (4 beats) and half notes (2 beats) hold accurately at 88 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Whole-note G5 (fret 3) and A5 (fret 5) — focus on steady grip and sustain.' },
            { bars: 'Bar 3', note: 'Half-note shifts G5 → A5 moving the locked two-finger frame.' },
            { bars: 'Bar 4', note: 'Half-note F5 (fret 1) resolving cleanly down to open E5 (0/2).' },
          ],
        },
        zh: {
          title: '6 弦强力和弦与全/二分音符拍感',
          summary: '在 6、5 弦上建立稳固的 G5、A5、F5、E5 强力和弦手型，并精准保持全音符与二分音符时值。',
          theoryExplanation:
            '强力和弦（记作“5”，如 G5、A5）仅由根音与纯五度组成，不含大小三度。在高增益失真下，这两个音的泛音高度协和不会发浑，因此成为重金属节奏吉他的核心基石。',
          mechanics: {
            frettingHand: '食指紧贴 6 弦根音品丝后方，无名指（或小指）按在 5 弦高两品处；食指指腹顺势轻触 4–1 弦完成被动护弦。',
            pickingHand: '用沉稳放松的单次下拨精准扫过 6、5 两根弦，避免无意扫到高音空弦。',
          },
          practiceSteps: [
            '在 65 BPM 下边弹边数“1-2-3-4”，确认第 1–2 小节全音符饱满延音满四拍。',
            '第 3–4 小节换把时将食指与无名指锁定为一个整体框架，在 3/5、5/7、1/3 与 0/2 间平移。',
            '仔细听辨有无 D 弦或 G 弦空弦串音，微调食指贴弦角度加以屏蔽。',
            '确认零打品、零杂音后开启渐进变速（65 → 88 BPM）。',
          ],
          commonMistakes: [
            {
              mistake: '扫弦幅度过大带响了 4 弦或 3 弦空弦。',
              fix: '保持食指指腹轻贴 4–1 弦护弦，同时缩小右手下拨范围只覆盖低音两弦。',
            },
            {
              mistake: '每次换把都松开手型逐根手指重新找品。',
              fix: '平移过程中保持两品间距不变，像滑块一样整体落位。',
            },
          ],
          checklist: [
            'G5（3/5）、A5（5/7）、F5（1/3）、E5（0/2）清晰饱满无打品',
            '每次下拨时 4–1 弦彻底静音无串音',
            '88 BPM 下全音符（4 拍）与二分音符（2 拍）时值精准',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '全音符 G5（3 品）与 A5（5 品），重点体会稳定按弦与延音。' },
            { bars: '第 3 小节', note: '二分音符 G5 → A5，保持两指锁定框整体平移。' },
            { bars: '第 4 小节', note: '二分音符 F5（1 品）干净落回开放 E5（0/2）。' },
          ],
        },
      },
      {
        id: 'ch01-02-fifth-string-power-chords-and-quarters',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 92,
        tuning: 'E Standard',
        techniques: ['Power Chords', '5th-String Root', 'Quarter Notes'],
        tracks: mkTracks(
          `:4 (3.5 5.4) (3.5 5.4) (5.5 7.4) (5.5 7.4) | :4 (7.5 9.4) (7.5 9.4) (5.5 7.4) (3.5 5.4) | :4 (2.5 4.4) (2.5 4.4) (3.5 5.4) (5.5 7.4) | :2 (0.5 2.4) (0.5 2.4) |`,
          `:4 3.3 3.3 5.3 5.3 | :4 7.3 7.3 5.3 3.3 | :4 2.3 2.3 3.3 5.3 | :2 0.3 0.3 |`,
        ),
        en: {
          title: '5th-String Power Chords & Quarter-Note Drive',
          summary:
            'Move your power-chord shape onto strings 5 and 4 (C5, D5, E5, B5, A5) with steady quarter-note downstrokes and silent 6th-string muting.',
          theoryExplanation:
            'Because the 5th and 4th strings are tuned a perfect fourth apart just like strings 6 and 5, the exact same two-finger shape works on the 5th string (fret 2 = B5, fret 3 = C5, fret 5 = D5, fret 7 = E5, open = A5). Mastering 5th-string roots doubles your chord reach while keeping hand movement compact.',
          mechanics: {
            frettingHand:
              'Nudge the very tip of your index finger gently against the underside of the 6th string so it cannot drone open while you strum strings 5 and 4.',
            pickingHand:
              'Lock firm, consistent downstrokes directly onto every metronome quarter-note click (1–2–3–4).',
          },
          practiceSteps: [
            'Start at 65 BPM and test your 6th-string mute by lightly brushing the low E string—it should sound completely dead.',
            'Loop Bars 1–2 (C5 → D5 → E5 → D5 → C5) keeping every quarter note uniform in volume.',
            'Drill Bar 3’s climbing walk (B5 → C5 → D5) resolving into open A5 in Bar 4.',
            'Ramp cleanly from 65 to 92 BPM without rushing between chord shifts.',
          ],
          commonMistakes: [
            {
              mistake: 'Open 6th string rings underneath C5 and D5, muddying the bass note.',
              fix: 'Slide your index fingertip 2 mm higher across the A string until it touches the side of the low E string.',
            },
            {
              mistake: 'Quarter notes speed up on easier repeated chords.',
              fix: 'Keep the Metronome enabled and sink each downstroke squarely on the click.',
            },
          ],
          checklist: [
            'Low E string remains completely muted across every 5th-string power chord',
            'Clean, even quarter-note pulse across C5, D5, E5, B5, and open A5',
            'Smooth fret shifts across frets 0–7 at 92 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Steady quarter-note C5 (fret 3) stepping up to D5 (fret 5).' },
            { bars: 'Bar 2', note: 'Peak at E5 (fret 7) walking cleanly back through D5 and C5.' },
            { bars: 'Bars 3–4', note: 'B5 → C5 → D5 climb resolving cleanly to open A5 (0/2).' },
          ],
        },
        zh: {
          title: '5 弦强力和弦与四分音符推进',
          summary: '将强力和弦移至 5、4 弦（C5、D5、E5、B5、A5），配合稳健四分下拨与彻底的 6 弦指尖护弦。',
          theoryExplanation:
            '由于 5 弦与 4 弦之间同样是纯四度定弦，完全相同的两指指型可直接套用在 5 弦根音上（2 品 = B5、3 品 = C5、5 品 = D5、7 品 = E5、空弦 = A5），大幅减少大幅度换把。',
          mechanics: {
            frettingHand: '让食指指尖顶住 6 弦下缘实现自动静音，避免弹 5、4 弦时 6 弦空弦跟着轰鸣。',
            pickingHand: '用力度均一、干净利落的下拨严丝合缝咬住节拍器的每一拍（1–2–3–4）。',
          },
          practiceSteps: [
            '65 BPM 起步，刻意轻碰 6 弦检验指尖护弦是否完全闷死。',
            '循环第 1–2 小节（C5 → D5 → E5 → D5 → C5），保证每一拍音量均衡。',
            '练顺第 3 小节 B5 → C5 → D5 爬升并落入第 4 小节开放 A5。',
            '逐步渐进提速至 92 BPM，避免在重复和弦上抢拍。',
          ],
          commonMistakes: [
            {
              mistake: '弹 C5、D5 时 6 弦空弦 E 混入导致低音发浑。',
              fix: '把食指再往上微探 2 毫米，让指尖肉垫始终贴住 6 弦侧面。',
            },
            {
              mistake: '遇到连续相同和弦时下拨越弹越快。',
              fix: '打开节拍器，让每一声下拨死死钉在拍点上。',
            },
          ],
          checklist: [
            '全部 5 弦强力和弦演奏期间 6 弦彻底静音无杂音',
            'C5、D5、E5、B5 与开放 A5 四分下拨稳健均衡',
            '92 BPM 下 0–7 品间流畅换把无卡顿',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '稳健四分 C5（3 品）上行推进至 D5（5 品）。' },
            { bars: '第 2 小节', note: '攀至 7 品 E5 后经 D5、C5 顺滑回落。' },
            { bars: '第 3–4 小节', note: 'B5 → C5 → D5 上行，落定第 4 小节开放 A5。' },
          ],
        },
      },
      {
        id: 'ch01-03-string-crossing-power-chords',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 96,
        tuning: 'E Standard',
        techniques: ['String Crossing', 'Power Chords'],
        tracks: mkTracks(
          `:4 (3.6 5.5) (3.6 5.5) (3.5 5.4) (3.5 5.4) | :4 (5.6 7.5) (5.6 7.5) (5.5 7.4) (5.5 7.4) | :4 (3.6 5.5) (3.5 5.4) (5.6 7.5) (5.5 7.4) | :2 (3.5 5.4) (0.6 2.5) |`,
          `:4 3.4 3.4 3.3 3.3 | :4 5.4 5.4 5.3 5.3 | :4 3.4 3.3 5.4 5.3 | :2 3.3 0.4 |`,
        ),
        en: {
          title: '6th-to-5th String Power-Chord Transitions',
          summary:
            'Jump cleanly across strings at the same fret (G5 ↔ C5 at fret 3, A5 ↔ D5 at fret 5) without dragging finger noise or hitting open strings.',
          theoryExplanation:
            'Classic rock progressions constantly pair a chord on the 6th string with the chord directly underneath it on the 5th string (a fourth higher: G5 → C5 at fret 3, A5 → D5 at fret 5). Crossing strings vertically saves massive distance compared to sliding up and down a single string.',
          mechanics: {
            frettingHand:
              'Lift both fingers together just 2 mm off the strings and drop straight onto the next string pair—never roll sluggishly one finger at a time.',
            pickingHand:
              'Shift your wrist anchor down one string spacing when moving from strings 6–5 to strings 5–4 so pick accuracy stays effortless.',
          },
          practiceSteps: [
            'Loop Bar 1 at 68 BPM focusing strictly on hopping cleanly from G5 (3.6/5.5) down to C5 (3.5/5.4) right on beat 3.',
            'Add Bar 2 (A5 → D5 at fret 5) and check that the 6th string stops ringing the instant C5 or D5 lands.',
            'Isolate Bar 3 where every single quarter note crosses strings (G5 → C5 → A5 → D5).',
            'Ramp smoothly from 70 to 96 BPM with crisp, silent string changes.',
          ],
          commonMistakes: [
            {
              mistake: 'Old 6th-string root keeps ringing after crossing to the 5th string.',
              fix: 'Let your index fingertip kiss the 6th string immediately upon landing on the 5th string to silence it cleanly.',
            },
            {
              mistake: 'Pick hits the 6th string by mistake on Bar 3’s rapid string hops.',
              fix: 'Watch your picking hand during a slow 65 BPM pass until the small 6–5 ↔ 5–4 wrist shift becomes automatic.',
            },
          ],
          checklist: [
            'Clean simultaneous two-finger hops between G5↔C5 (fret 3) and A5↔D5 (fret 5)',
            'Zero lingering 6th-string bleed during 5th-string chords',
            'Bar 3 rapid beat-by-beat string crossings stay locked at 96 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Two beats per chord: fret-3 hop (G5 → C5) and fret-5 hop (A5 → D5).' },
            { bars: 'Bar 3', note: 'One beat per chord crossing strings continuously: G5 → C5 → A5 → D5.' },
            { bars: 'Bar 4', note: 'C5 resolving cleanly down to open low E5.' },
          ],
        },
        zh: {
          title: '6 弦与 5 弦强力和弦跨弦转换',
          summary: '在同品位垂直跨弦切换（3 品 G5 ↔ C5、5 品 A5 ↔ D5），做到无拖音、无杂音、精准落弦。',
          theoryExplanation:
            '经典摇滚进行经常把 6 弦和弦与它正下方 5 弦上的纯四度和弦配对使用（如 3 品 G5→C5、5 品 A5→D5）。垂直跨弦比在单弦上长距离滑行更省力、衔接更快。',
          mechanics: {
            frettingHand: '两指同步微抬约 2 毫米整体垂直落到下一对琴弦，切忌一根一根慢吞吞挪过去。',
            pickingHand: '从 6–5 弦切到 5–4 弦时右手手腕顺势下移一根弦距，保持同等拨弦手感。',
          },
          practiceSteps: [
            '68 BPM 下循环第 1 小节，专练第 3 拍从 G5（3/5）垂直干脆落至 C5（3/5 下一弦）。',
            '加入第 2 小节（5 品 A5 → D5），确认落至 5 弦瞬间 6 弦立即静音。',
            '重点攻克第 3 小节每拍都跨弦的高频切换（G5 → C5 → A5 → D5）。',
            '从 70 BPM 稳步渐进提速至 96 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '切到 5 弦和弦后，上一个 6 弦根音还在嗡嗡延音。',
              fix: '食指落到 5 弦的瞬间指尖顺势轻碰 6 弦，立即截断余音。',
            },
            {
              mistake: '第 3 小节高频跨弦时右手拨片屡屡打错弦。',
              fix: '65 BPM 下低头盯住右手，把 6–5 与 5–4 两组小幅度落点刻入肌肉记忆。',
            },
          ],
          checklist: [
            '3 品（G5↔C5）与 5 品（A5↔D5）两指同步垂直切换干净利落',
            '切至 5 弦和弦时 6 弦零残留串音',
            '96 BPM 下第 3 小节逐拍跨弦稳准无误',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '每两拍换弦：3 品跨弦（G5 → C5）与 5 品跨弦（A5 → D5）。' },
            { bars: '第 3 小节', note: '每拍跨弦连续交替：G5 → C5 → A5 → D5。' },
            { bars: '第 4 小节', note: 'C5 干净回落至开放 E5。' },
          ],
        },
      },
      {
        id: 'ch01-04-eighth-notes-and-rests',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 104,
        tuning: 'E Standard',
        techniques: ['Eighth Notes', 'Rests', 'Downpicking'],
        tracks: mkTracks(
          `:8 (0.6 2.5) (0.6 2.5) (0.6 2.5) (0.6 2.5) (3.6 5.5) (3.6 5.5) (5.6 7.5) (5.6 7.5) | :4 (3.5 5.4) r (5.5 7.4) r | :8 (0.6 2.5) (0.6 2.5) r (3.6 5.5) (5.6 7.5) (5.6 7.5) r (3.6 5.5) | :4 (5.5 7.4) (3.5 5.4) (0.6 2.5) r |`,
          `:8 0.4 0.4 0.4 0.4 3.4 3.4 5.4 5.4 | :4 3.3 r 5.3 r | :8 0.4 0.4 r 3.4 5.4 5.4 r 3.4 | :4 5.3 3.3 0.4 r |`,
        ),
        en: {
          title: 'Driving 8th-Note Downpicking & Crisp Rests',
          summary:
            'Build steady eighth-note downpicking drive ("1 & 2 & 3 & 4 &") contrasted with dead-silent quarter and eighth rests.',
          theoryExplanation:
            'Steady eighth-note downpicking is the heartbeat of classic heavy metal and punk rhythm guitar. Pairing continuous eighth notes (Bar 1) with bold silent rests (Bars 2–4) gives riffs punch and dramatic breathing room—silence is just as musical as the notes you strike.',
          mechanics: {
            frettingHand:
              'On every rest, relax fretting pressure instantly while keeping your fingers resting across the strings so they stop dead without harmonic noise.',
            pickingHand:
              'Use compact, wrist-driven downstrokes on every eighth note, and drop the side of your picking palm flat onto the strings right on every written rest.',
          },
          practiceSteps: [
            'Turn on the Metronome at 75 BPM and count "1 & 2 & 3 & 4 &" steadily through Bar 1’s unbroken eighth notes.',
            'Loop Bar 2 (C5 – rest – D5 – rest) and practice killing each chord sharply on beats 2 and 4.',
            'Isolate Bar 3 where short eighth-note rests open sudden pockets right before G5 on the "&" of beats 2 and 4.',
            'Ramp smoothly from 75 to 104 BPM while keeping every rest razor-clean.',
          ],
          commonMistakes: [
            {
              mistake: 'Chords ring softly through the written rests under distortion.',
              fix: 'Combine both hands on every rest: relax fretting grip AND touch the strings with your picking palm simultaneously.',
            },
            {
              mistake: 'Arm tenses up during Bar 1’s eight consecutive downstrokes.',
              fix: 'Keep strokes small (4–5 mm) pivoting from the wrist rather than swinging from the elbow.',
            },
          ],
          checklist: [
            'Bar 1 eighth-note downstrokes sound completely even in spacing and attack',
            'Quarter rests (Bar 2) and eighth rests (Bar 3) stop dead silent immediately',
            'Played cleanly through all 4 bars at 104 BPM with relaxed picking wrist',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Continuous driving eighth-note downpicking across E5, G5, and A5.' },
            { bars: 'Bar 2', note: 'Punchy quarter-note stabs (C5, D5) separated by sharp silent rests on beats 2 and 4.' },
            { bars: 'Bars 3–4', note: 'Syncopated eighth-note rests leading into a crisp D5–C5–E5 closing stop.' },
          ],
        },
        zh: {
          title: '八分音符稳定下拨与干脆休止',
          summary: '建立均速有力的八分全下拨推进（“1 & 2 & 3 & 4 &”），并结合瞬间静音的四分与八分休止符。',
          theoryExplanation:
            '均匀紧凑的八分下拨是传统重金属与朋克节奏的心跳。在连续八分音符（第 1 小节）后穿插果断的静音休止（第 2–4 小节），能让 Riff 瞬间充满呼吸感与爆发力——休止和音符同样重要。',
          mechanics: {
            frettingHand: '每逢休止符立刻放松按弦力度，但手指继续轻贴琴弦防止空弦发声。',
            pickingHand: '手腕小幅发力演奏连续八分下拨；休止拍右手掌侧同步轻压琴弦实现双重锁死静音。',
          },
          practiceSteps: [
            '打开节拍器设至 75 BPM，口念“1 & 2 & 3 & 4 &”均匀弹完第 1 小节。',
            '循环第 2 小节（C5 – 休止 – D5 – 休止），在第 2、4 拍干净利落地切断余音。',
            '攻克第 3 小节短促的八分休止，稳稳抢入 2-& 与 4-& 反拍上的 G5。',
            '从 75 BPM 渐进提速至 104 BPM，保持手腕轻松不僵硬。',
          ],
          commonMistakes: [
            {
              mistake: '失真音色下休止符处仍有明显余音拖尾。',
              fix: '休止瞬间养成双手联动制音习惯：左手松压护弦 + 右手掌侧落弦。',
            },
            {
              mistake: '第 1 小节连续八个下拨导致整条手臂紧绷。',
              fix: '缩小拨幅至 4–5 毫米，纯用手腕小幅轻弹而非大臂挥动。',
            },
          ],
          checklist: [
            '第 1 小节八分下拨颗粒均匀、节奏不抢不拖',
            '第 2 小节四分休止与第 3 小节八分休止瞬间彻底静音',
            '104 BPM 下手腕放松流畅完成全部 4 小节',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: 'E5、G5、A5 连续八分全下拨强劲推进。' },
            { bars: '第 2 小节', note: 'C5 与 D5 重击配第 2、4 拍干脆四分休止。' },
            { bars: '第 3–4 小节', note: '八分切分休止引出 D5–C5–E5 利落收束。' },
          ],
        },
      },
      {
        id: 'ch01-05-power-chord-slides',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Slides', 'Power Chords'],
        tracks: mkTracks(
          `:4 (3.6{sl} 5.5{sl}) (5.6 7.5) (5.6 7.5) (3.6 5.5) | :4 (5.6{sl} 7.5{sl}) (7.6 9.5) (5.6{sl} 7.5{sl}) (3.6 5.5) | :4 (3.5{sl} 5.4{sl}) (5.5 7.4) (5.5{sl} 7.4{sl}) (7.5 9.4) | :4 (5.5{sl} 7.4{sl}) (3.5 5.4) :2 (0.6 2.5) |`,
          `:4 3.4{sl} 5.4 5.4 3.4 | :4 5.4{sl} 7.4 5.4{sl} 3.4 | :4 3.3{sl} 5.3 5.3{sl} 7.3 | :4 5.3{sl} 3.3 :2 0.4 |`,
        ),
        en: {
          title: 'Power-Chord Slides & Articulation',
          summary:
            'Connect power chords smoothly across the 6th and 5th strings using continuous-pressure ascending and descending slides.',
          theoryExplanation:
            'A legato power-chord slide connects two chords with a single pick stroke: you pick the starting chord and glide your locked two-finger shape directly to the destination fret without re-picking. Slides add vocal weight and slick studio momentum to simple rock chord progressions.',
          mechanics: {
            frettingHand:
              'Maintain steady, unbroken downward pressure on both strings while sliding so the chord never dies mid-flight; look directly at your destination fret before moving so you stop on a dime.',
            pickingHand:
              'Pick the starting chord decisively and let the slide carry the second chord—only pick again on the next unslid beat.',
          },
          practiceSteps: [
            'Start at 75 BPM and loop Bar 1’s G5 → A5 slide (fret 3 → 5) until the destination A5 rings clearly without re-picking.',
            'Loop Bar 2 to master both ascending (5 → 7) and descending (5 → 3) slides cleanly on the beat.',
            'Move to the 5th string in Bars 3–4 (C5 → D5 → E5 → C5) while keeping your 6th-string index mute active throughout the slide.',
            'Ramp cleanly from 75 to 108 BPM with crisp rhythmic arrivals.',
          ],
          commonMistakes: [
            {
              mistake: 'Chord cuts out halfway through the slide.',
              fix: 'Keep consistent fingertip pressure against the fretboard during the entire glide—don’t lighten up until you reach a rest.',
            },
            {
              mistake: 'Sliding past fret 5 or fret 7 by one fret.',
              fix: 'Fix your eyes on the target fret wire (never stare at your sliding fingers) and your hand will naturally brake right on target.',
            },
          ],
          checklist: [
            'Destination chords ring clearly after every ascending and descending slide without re-picking',
            'Slides land squarely on the target fret and beat with zero overshooting',
            'Clean 6th-string muting maintained throughout 5th-string slides in Bars 3–4 at 108 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Ascending G5 → A5 slide (frets 3 → 5) establishing the sliding feel.' },
            { bars: 'Bar 2', note: 'Back-to-back ascending (A5 → B5) and descending (A5 → G5) slides.' },
            { bars: 'Bars 3–4', note: '5th-string slides climbing C5 → D5 → E5 and gliding back to open E5.' },
          ],
        },
        zh: {
          title: '强力和弦滑奏与连贯衔接',
          summary: '在 6 弦与 5 弦上保持稳定按弦压力，完成干脆利落的强力和弦上滑与下滑连奏。',
          theoryExplanation:
            '强力和弦连音滑奏仅需拨弦一次：拨响起始和弦后，锁死两指框架顺着琴弦滑向目标品格而不再次拨弦。滑奏能让简单的强力和弦立刻拥有厚重的推进力与经典摇滚质感。',
          mechanics: {
            frettingHand: '滑行全程保持两根弦均匀向下的按弦压力，避免滑到一半断音；出发前眼睛先盯紧目标品格即可精准急停。',
            pickingHand: '果断拨响起始和弦，让滑奏自然带出目标和弦的音量，切勿多余补拨。',
          },
          practiceSteps: [
            '75 BPM 下循环第 1 小节 G5 → A5（3 品滑 5 品），确认不补拨时目标 A5 依然响亮清晰。',
            '循环第 2 小节，兼练上滑（5 → 7 品）与下滑（5 → 3 品）准时落拍。',
            '第 3–4 小节切到 5 弦滑奏（C5 → D5 → E5 → C5），滑行途中依然用食指尖轻触护住 6 弦。',
            '稳步渐进提速至 108 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '滑奏到一半声音骤然中断消失。',
              fix: '滑行过程中切忌卸力抬指，保持扎实贴弦压力直达终点。',
            },
            {
              mistake: '滑奏刹不住车，常滑过目标品格一品。',
              fix: '视线提前锁定终点品丝而非盯着手指移动，大脑会自动精准刹车。',
            },
          ],
          checklist: [
            '每次上滑与下滑不补拨都能让目标强力和弦饱满发声',
            '精准停在目标品位与拍点上，不滑偏不抢拍',
            '108 BPM 下 5 弦滑奏全程保持 6 弦静音无杂音',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '3 品 G5 上滑至 5 品 A5，建立滑奏手感。' },
            { bars: '第 2 小节', note: '连续上滑（5→7）接下滑（5→3）双向控制。' },
            { bars: '第 3–4 小节', note: '5 弦连滑（C5→D5→E5→C5）最终落回低音 E5。' },
          ],
        },
      },
      {
        id: 'ch01-06-steel-chains-etude',
        type: 'etude',
        difficulty: 'Beginner',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Power Chords', 'Eighth Notes', 'Rests', 'Slides'],
        tracks: mkTracks(
          `:8 (0.6 2.5) (0.6 2.5) (0.6 2.5) (0.6 2.5) :4 (3.6{sl} 5.5{sl}) (5.6 7.5) | :8 (5.6 7.5) (5.6 7.5) r (3.6 5.5) :4 (0.6 2.5) r | :8 (0.6 2.5) (0.6 2.5) (0.6 2.5) (0.6 2.5) :4 (3.5{sl} 5.4{sl}) (5.5 7.4) | :4 (5.5 7.4) (3.5 5.4) (3.6 5.5) (5.6 7.5) | :8 (3.5 5.4) (3.5 5.4) (3.5 5.4) (3.5 5.4) (5.5 7.4) (5.5 7.4) (5.5 7.4) (5.5 7.4) | :4 (7.5{sl} 9.4{sl}) (5.5 7.4) (3.5 5.4) r | :8 (3.6 5.5) (3.6 5.5) (5.6 7.5) (5.6 7.5) (3.5 5.4) (3.5 5.4) (5.5 7.4) (5.5 7.4) | :2 (0.6 2.5) (0.6 2.5) |`,
          `:8 0.4 0.4 0.4 0.4 :4 3.4{sl} 5.4 | :8 5.4 5.4 r 3.4 :4 0.4 r | :8 0.4 0.4 0.4 0.4 :4 3.3{sl} 5.3 | :4 5.3 3.3 3.4 5.4 | :8 3.3 3.3 3.3 3.3 5.3 5.3 5.3 5.3 | :4 7.3{sl} 5.3 3.3 r | :8 3.4 3.4 5.4 5.4 3.3 3.3 5.3 5.3 | :2 0.4 0.4 |`,
        ),
        en: {
          title: 'Iron Chains — Chapter 1 Rhythm Study',
          summary:
            'Combine 6th- and 5th-string power chords, driving eighth notes, silent rests, and slides in your first complete 8-bar metal song study.',
          theoryExplanation:
            'Iron Chains puts every Chapter 1 tool into a classic two-part metal song form: Bars 1–4 introduce a sliding E5 main verse riff with dramatic rests, while Bars 5–8 lift into a driving C5–D5–E5 chorus before locking into a climbing Bar 7 turnaround.',
          mechanics: {
            frettingHand:
              'Keep your locked two-finger power-chord frame ready as you move smoothly between open E5, sliding 6th-string chords (Bar 1), and 5th-string chorus chords (Bars 3–6).',
            pickingHand:
              'Maintain strong, even downstrokes across every eighth-note burst and mute dead-quiet on the Bar 2 and Bar 6 rests.',
          },
          practiceSteps: [
            'Use Measure Loop on Bars 1–4 at 80 BPM until the G5→A5 slide and Bar 2 rest feel completely natural.',
            'Loop Bars 5–8 separately to nail the driving C5–D5 chorus, E5→D5 descending slide, and Bar 7 string-crossing climb.',
            'Play all 8 bars straight through with the companion bass track to feel the full band groove.',
            'Use Ramp to Target (80 → 112 BPM) to complete Chapter 1 cleanly.',
          ],
          commonMistakes: [
            {
              mistake: 'Missing the string cross from Bar 3’s open E5 (6th string) straight onto C5 (5th string).',
              fix: 'Look at fret 3 on the A string during beat 2 of Bar 3 so your index lands cleanly with the low E muted.',
            },
            {
              mistake: 'Rushing the final half-note E5 hits in Bar 8.',
              fix: 'Count "1–2, 3–4" firmly through the closing bar so the ending feels heavy and authoritative.',
            },
          ],
          checklist: [
            'Verse (Bars 1–4): crisp eighth notes, clean slides (G5→A5 and C5→D5), and silent Bar 2 rest',
            'Chorus (Bars 5–8): confident 5th-string drive, descending E5→D5 slide, and Bar 7 string crossings',
            'Played all 8 bars cleanly twice in a row at 112 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Main verse hook: E5 eighth-note drive → G5→A5 slide → sharp rest turnaround.' },
            { bars: 'Bars 3–4', note: 'Verse answer climbing onto 5th-string C5→D5 and cycling back.' },
            { bars: 'Bars 5–6', note: 'Chorus lift: driving C5–D5 eighth notes into an E5→D5 slide and beat-4 stop.' },
            { bars: 'Bars 7–8', note: 'G5–A5–C5–D5 string-crossing climb resolving into bold E5 half notes.' },
          ],
        },
        zh: {
          title: '铁链轰鸣 — 第 1 章综合节奏曲',
          summary: '在你的第一首 8 小节重金属实战曲中，完整融合 6/5 弦强力和弦、八分下拨、干脆休止与滑奏。',
          theoryExplanation:
            '《铁链轰鸣》采用经典主副歌结构：第 1–4 小节以 E5 八分推进、滑奏和重拍休止建立主歌律动，第 5–8 小节切换至 C5–D5–E5 副歌拉升气势，并在第 7 小节以跨弦爬升强势回归 E5。',
          mechanics: {
            frettingHand: '保持稳固的两指强力和弦框架，在开放 E5、6 弦滑奏（第 1 小节）与 5 弦副歌（第 3–6 小节）间流畅游走。',
            pickingHand: '八分段落保持饱满均匀的下拨驱动力，第 2、6 小节休止拍双手配合彻底静音。',
          },
          practiceSteps: [
            '80 BPM 下先循环第 1–4 小节，打磨 G5→A5 滑奏与第 2 小节干脆停顿。',
            '单独循环第 5–8 小节，攻克副歌 C5–D5 推进、E5→D5 下滑以及第 7 小节跨弦上行。',
            '跟着伴奏贝斯整曲连贯合奏，体会乐队整体咬合感。',
            '开启渐进变速（80 → 112 BPM），高质量通关第 1 章。',
          ],
          commonMistakes: [
            {
              mistake: '第 3 小节从 6 弦 E5 直接跳往 5 弦 C5 滑奏时按偏弦。',
              fix: '第 3 小节第 2 拍提前盯准 5 弦 3 品，食指落地顺带护住 6 弦。',
            },
            {
              mistake: '第 8 小节结尾两下二分 E5 急着收尾抢拍。',
              fix: '稳稳数满“1-2、3-4”，让尾音厚重定格。',
            },
          ],
          checklist: [
            '主歌（1–4 小节）八分推进稳健、滑奏连贯、第 2 小节休止干净',
            '副歌（5–8 小节）5 弦推进饱满、E5→D5 下滑清晰、第 7 小节跨弦精准',
            '以 112 BPM 连续两遍流畅完整演奏全曲',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '主歌动机：E5 八分推进接 G5→A5 滑奏与停顿回转。' },
            { bars: '第 3–4 小节', note: '主歌应答切入 5 弦 C5→D5 滑奏与四分转折。' },
            { bars: '第 5–6 小节', note: '副歌爆发：C5–D5 密集八分接 E5→D5 下滑并第 4 拍骤停。' },
            { bars: '第 7–8 小节', note: 'G5–A5–C5–D5 跨弦爬升，宏大收束于二分 E5。' },
          ],
        },
      },
    ],
  },

  // ============================ CHAPTER 2 ============================
  {
    id: 'ch02',
    number: 2,
    en: {
      title: 'Chapter 2 — Extended Power Chords, Fingering & Palm Muting',
      summary:
        'Thicken your sound with 3-note extended power chords, streamline fret shifts with economy fingering, navigate chromatic sharps/flats, and unlock heavy palm-muted pedal riffs.',
      overview:
        'Chapter 2 transforms basic chords into a genuine heavy metal rhythm tone. You will add the octave to create massive 3-note power chords, eliminate wasted motion with economy fingering, map chromatic sharps and flats along the low strings, and master the single most defining technique in metal guitar: tight right-hand palm muting over open pedal tones.',
      keyConcepts: [
        'Add the octave root on the third string of a power chord (root–5th–octave) for richer, fuller studio weight.',
        'Use economy fingering (pinky/ring anchoring and minimal finger lift) to keep rapid transitions smooth and quiet.',
        'Locate chromatic sharp/flat roots (F#5, G#5, Bb5, C#5) along strings 6 and 5 for darker rock/metal movement.',
        'Rest the side of your picking palm gently over the bridge saddles to produce tight, chunky palm-muted pedal riffs.',
      ],
    },
    zh: {
      title: '第 2 章 — 扩展强力和弦、经济指法与掌心闷音',
      summary:
        '用三音扩展强力和弦加厚音墙，运用经济指法减少换把多余动作，熟悉低音弦升降号，并彻底掌握重金属标志性的掌心闷音与持续音。',
      overview:
        '第 2 章让你的音色从“基础伴奏”真正蜕变为纯正重金属节奏吉他。你将叠加高八度根音构建厚实的三音扩展强力和弦，通过经济指法消除多余抬指，熟记 6/5 弦上的升降号半音位置，并攻克重金属最核心的灵魂技巧——紧致有力的右手掌心闷音与空弦持续音 Riff。',
      keyConcepts: [
        '在基础两音强力和弦上叠加高八度根音（根—五—八度），获得更饱满厚重的录音室音墙。',
        '善用经济指法（手指最小位移、就近换把）消除杂音并大幅提升衔接速度。',
        '熟练定位 6/5 弦升降号半音根音（F#5、G#5、Bb5、C#5），拓宽暗黑和声色彩。',
        '将右手掌侧轻贴琴桥弦鞍，奏出颗粒紧致、低频爆裂的掌心闷音持续音 Riff。',
      ],
    },
    exercises: [
      {
        id: 'ch02-01-extended-three-note-power-chords',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 96,
        tuning: 'E Standard',
        techniques: ['Extended Power Chords', '3-Note Voicings'],
        tracks: mkTracks(
          `:4 (3.6 5.5 5.4) (3.6 5.5 5.4) (5.6 7.5 7.4) (5.6 7.5 7.4) | :4 (3.5 5.4 5.3) (3.5 5.4 5.3) (5.5 7.4 7.3) (5.5 7.4 7.3) | :4 (7.5 9.4 9.3) (5.5 7.4 7.3) (3.5 5.4 5.3) (5.6 7.5 7.4) | :2 (3.6 5.5 5.4) (0.6 2.5 2.4) |`,
          `:2 3.4 5.4 | :2 3.3 5.3 | :4 7.3 5.3 3.3 5.4 | :2 3.4 0.4 |`,
        ),
        en: {
          title: '3-Note Extended Power Chords (Root–5th–Octave)',
          summary:
            'Add the octave root with your pinky to transform 2-note power chords into thick, roaring 3-note voicings across strings 6–4 and 5–3.',
          theoryExplanation:
            'Adding the octave above the root (e.g., G–D–G on frets 3–5–5) doubles the fundamental pitch an octave higher, giving your rhythm guitar bright midrange cut without sacrificing the neutral power-chord punch. It also bridges smoothly toward full barre chords later.',
          mechanics: {
            frettingHand:
              'Use index on the root, ring on the 5th, and pinky tucked directly beneath your ring finger on the octave (same fret, next string). For open E5 (0-2-2), flatten your index cleanly across frets 2–2.',
            pickingHand:
              'Sweep cleanly across all three strings of each power chord so the high octave rings equally alongside the low root.',
          },
          practiceSteps: [
            'Start at 68 BPM and arpeggiate each 3-note shape (3-5-5, 5-7-7, 7-9-9) string by string to verify the pinky octave rings clear.',
            'Loop Bars 1–2 shifting between 6th-string roots (G5, A5) and 5th-string roots (C5, D5).',
            'Drill Bar 3’s rapid E5 → D5 → C5 → A5 descent without letting your pinky lift off the fretboard.',
            'Ramp cleanly from 70 to 96 BPM with full three-string body.',
          ],
          commonMistakes: [
            {
              mistake: 'Pinky octave sounds dull or muted behind the ring finger.',
              fix: 'Tuck your ring finger slightly back by 1 mm so your pinky fits right up next to the metal fret wire.',
            },
            {
              mistake: 'Pick only catches the lowest two strings, leaving the octave unheard.',
              fix: 'Extend your downstroke follow-through slightly to sweep smoothly through all three strings.',
            },
          ],
          checklist: [
            'All three strings (root, 5th, octave) ring cleanly on every 6th- and 5th-string chord',
            'Pinky stays aligned tightly with the ring finger during shifts across frets 3–9',
            'Played smoothly with full studio weight at 96 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: '6th-string 3-note G5 (3-5-5) stepping up to A5 (5-7-7).' },
            { bars: 'Bar 2', note: '5th-string 3-note C5 (3-5-5) and D5 (5-7-7) with muted 6th string.' },
            { bars: 'Bars 3–4', note: 'Descending E5–D5–C5–A5–G5 resolving into fat open 3-note E5 (0-2-2).' },
          ],
        },
        zh: {
          title: '三音扩展强力和弦（根—五—八度）',
          summary: '加入小指按住高八度根音，将基础两音强力和弦升级为厚实饱满的三音扩展强力和弦。',
          theoryExplanation:
            '在根音与五度之上叠加高八度根音（如 G5：3-5-5），既保留了强力和弦零杂音的爆发力，又增添了清亮的中频厚度，同时也是迈向完整大横按的绝佳过渡。',
          mechanics: {
            frettingHand: '食指按根音、无名指按五度、小指紧贴无名指下方按同品高八度；开放 E5（0-2-2）用食指一指平压 5、4 弦 2 品。',
            pickingHand: '下拨干脆穿透三根弦，确保小指按住的高八度清晰发声而非只扫到最粗两弦。',
          },
          practiceSteps: [
            '68 BPM 下先对 3-5-5、5-7-7、7-9-9 逐根琶音检查，确认小指八度饱满无打品。',
            '循环第 1–2 小节，体会 6 弦根音（G5、A5）与 5 弦根音（C5、D5）的三音跨弦切换。',
            '攻克第 3 小节 E5 → D5 → C5 → A5 下行，换把途中保持三指锁定框架。',
            '稳步提速至 96 BPM，弹出饱满厚重的音墙。',
          ],
          commonMistakes: [
            {
              mistake: '小指被无名指挤到品格后方，导致八度音发闷或打品。',
              fix: '无名指略微往后让出 1 毫米空间，让小指紧贴金属品丝落弦。',
            },
            {
              mistake: '右手只扫到最低两弦，听不出三音厚度。',
              fix: '适当放宽下拨扫幅，确保均匀穿透三根目标弦。',
            },
          ],
          checklist: [
            '全部 6 弦与 5 弦三音强力和弦的根音、五度与八度均衡清晰',
            '3–9 品换把期间小指与无名指紧凑同步不散架',
            '96 BPM 下稳定奏出厚实的录音室三音音墙',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '6 弦三音 G5（3-5-5）推进至 A5（5-7-7）。' },
            { bars: '第 2 小节', note: '5 弦三音 C5 与 D5，注意 6 弦护弦。' },
            { bars: '第 3–4 小节', note: 'E5–D5–C5–A5–G5 下行落入厚重开放三音 E5（0-2-2）。' },
          ],
        },
      },
      {
        id: 'ch02-02-economy-fingering-and-chromatics',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 102,
        tuning: 'E Standard',
        techniques: ['Economy Fingering', 'Chromatic Roots', 'Power Chords'],
        tracks: mkTracks(
          `:8 (0.6 2.5) (0.6 2.5) (2.6 4.5) (2.6 4.5) (3.6 5.5) (3.6 5.5) (4.6 6.5) (4.6 6.5) | :4 (5.6 7.5) (6.6 8.5) (5.6 7.5) (3.6 5.5) | :8 (2.5 4.4) (2.5 4.4) (3.5 5.4) (3.5 5.4) (4.5 6.4) (4.5 6.4) (5.5 7.4) (5.5 7.4) | :4 (6.5 8.4) (5.5 7.4) (2.6 4.5) (0.6 2.5) |`,
          `:8 0.4 0.4 2.4 2.4 3.4 3.4 4.4 4.4 | :4 5.4 6.4 5.4 3.4 | :8 2.3 2.3 3.3 3.3 4.3 4.3 5.3 5.3 | :4 6.3 5.3 2.4 0.4 |`,
        ),
        en: {
          title: 'Economy Fingering & Chromatic Sharps/Flats',
          summary:
            'Navigate sharp and flat power chords (F#5, G#5, Bb5, C#5, Eb5) smoothly with zero wasted finger lift.',
          theoryExplanation:
            'Between natural notes like F–G, G–A, A–B, C–D, and D–E sit chromatic sharp/flat frets (F#/Gb at fret 2, G#/Ab at fret 4, Bb/A# at fret 6, C#/Db at fret 4 A-string, Eb/D# at fret 6 A-string). Economy fingering glides one fret at a time with minimal finger height so chromatic heavy metal climbs stay razor-clean.',
          mechanics: {
            frettingHand:
              'Keep your fingers hovering right above the strings during open E5 → F#5 (fret 2), then glide 1-fret increments smoothly (2 → 3 → 4 → 5 → 6) without lifting off the string winding.',
            pickingHand:
              'Keep consistent downstrokes across both the eighth-note climbs (Bars 1 & 3) and quarter-note pivots (Bars 2 & 4).',
          },
          practiceSteps: [
            'At 70 BPM, name each chromatic root aloud as you play: E → F# (2) → G (3) → G# (4) → A (5) → Bb (6).',
            'Loop Bar 3–4 on the 5th string and name B (2) → C (3) → C# (4) → D (5) → Eb (6) → D (5) → F# (2) → E (0).',
            'Minimize string-squeak by relaxing fingertip pressure slightly on the exact split-second of each fret glide.',
            'Ramp steadily from 72 to 102 BPM with zero jerky hand hops.',
          ],
          commonMistakes: [
            {
              mistake: 'Lifting fingers high off the fretboard between adjacent frets 2, 3, and 4.',
              fix: 'Slide silently along the strings with relaxed pressure—never bounce your hand off the neck.',
            },
            {
              mistake: 'Forgetting there is no sharp/flat between B–C or E–F.',
              fix: 'Verify Bar 3 moves directly from B (fret 2) to C (fret 3), and remember E (open) to F (fret 1) is also one half-step.',
            },
          ],
          checklist: [
            'Can accurately name F#, G#, Bb (6th string) and C#, Eb (5th string) while playing',
            'One-fret chromatic shifts stay quiet, compact, and free of excessive finger lift',
            'Clean execution across all 4 bars at 102 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: '6th-string chromatic climb: E5 → F#5 → G5 → G#5 → A5 → Bb5 → A5 → G5.' },
            { bars: 'Bars 3–4', note: '5th-string climb: B5 → C5 → C#5 → D5 → Eb5 → D5 stepping down to F#5 → E5.' },
          ],
        },
        zh: {
          title: '经济指法与低音弦升降号半音推进',
          summary: '用最小位移的经济指法流畅演奏 F#5、G#5、Bb5、C#5、Eb5 等升降号强力和弦。',
          theoryExplanation:
            '自然音 F–G、G–A、A–B、C–D、D–E 之间隔着升降号半音品格（如 6 弦 2 品 F#、4 品 G#、6 品 Bb，5 弦 4 品 C#、6 品 Eb）。经济指法要求手指紧贴弦面以极小高度逐品滑动，让暗黑半音爬升既安静又迅速。',
          mechanics: {
            frettingHand: '保持手型紧贴琴弦逐品平移（2→3→4→5→6 品），绝不高高抬指再砸弦，换品瞬间略微泄力即可减少摩擦杂音。',
            pickingHand: '八分半音爬升（第 1、3 小节）与四分折返（第 2、4 小节）全程保持沉稳下拨。',
          },
          practiceSteps: [
            '70 BPM 下边弹第 1–2 小节边念出根音：E → F#(2) → G(3) → G#(4) → A(5) → Bb(6)。',
            '循环第 3–4 小节念出 5 弦根音：B(2) → C(3) → C#(4) → D(5) → Eb(6) → D(5) → F#(2) → E(0)。',
            '刻意控制换品时的擦弦杂音，做到轻、快、准。',
            '从 72 BPM 平稳提速至 102 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '在相邻的 2、3、4 品间反复高抬手指导致手型散乱。',
              fix: '让指尖始终轻贴弦面滑移，把多余垂直动作减到零。',
            },
            {
              mistake: '混淆 B–C 与 E–F 之间没有黑键/升降号（仅隔一品）。',
              fix: '牢记第 3 小节 2 品 B 直接邻接 3 品 C，空弦 E 直接邻接 1 品 F。',
            },
          ],
          checklist: [
            '能准确说出并定位 6 弦 F#/G#/Bb 与 5 弦 C#/Eb 的品格',
            '逐品半音换把紧贴弦面、安静省力无多余跳跃',
            '102 BPM 下流畅完成全部 4 小节升降号推进',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '6 弦半音爬升：E5 → F#5 → G5 → G#5 → A5 → Bb5 → A5 → G5。' },
            { bars: '第 3–4 小节', note: '5 弦爬升：B5 → C5 → C#5 → D5 → Eb5 → D5 落回 F#5 → E5。' },
          ],
        },
      },
      {
        id: 'ch02-03-right-hand-palm-muting',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 110,
        tuning: 'E Standard',
        techniques: ['Palm Muting', 'Downpicking'],
        tracks: mkTracks(
          `:8 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} (3.6 5.5) (5.6 7.5) | :8 0.6{pm} 0.6{pm} 0.6{pm} 0.6{pm} (5.6 7.5) (3.6 5.5) (2.6 4.5) 0.6{pm} | :8 0.5{pm} 0.5{pm} 0.5{pm} 0.5{pm} 0.5{pm} 0.5{pm} (3.5 5.4) (5.5 7.4) | :8 0.5{pm} 0.5{pm} (5.5 7.4) (3.5 5.4) :4 (0.6 2.5 2.4) r |`,
          `:8 0.4 0.4 0.4 0.4 0.4 0.4 3.4 5.4 | :8 0.4 0.4 0.4 0.4 5.4 3.4 2.4 0.4 | :8 0.3 0.3 0.3 0.3 0.3 0.3 3.3 5.3 | :8 0.3 0.3 5.3 3.3 :4 0.4 r |`,
        ),
        en: {
          title: 'Right-Hand Palm Muting & Dynamic Contrast',
          summary:
            'Find the exact bridge sweet spot for chunky heavy-metal palm mutes and explode cleanly into unmuted power-chord accents.',
          theoryExplanation:
            'Palm muting (marked P.M.) is the signature sound of heavy metal rhythm guitar. Lightly damping the strings right where they meet the bridge saddles strips away unruly treble wash while amplifying a tight, percussive low-end "chug" that makes unmuted chords burst out like thunder.',
          mechanics: {
            frettingHand:
              'Keep your fretting fingers relaxed above frets 2, 3, and 5 during open-string chugs so every accented chord snaps into place immediately.',
            pickingHand:
              'Lay the karate-chop outer edge of your picking palm directly over the metal bridge saddles—too far forward kills the pitch, too far back removes the mute. Lift your palm 1 cm cleanly on unmuted chords.',
          },
          practiceSteps: [
            'Before pressing Play, strike open low E repeatedly while sliding your palm millimeter by millimeter forward from the bridge until you hear a thick, resonant "chug".',
            'Loop Bars 1–2 at 80 BPM focusing on the sharp contrast between six tight muted E strokes and the loud G5–A5 accent.',
            'Move to the open A string in Bars 3–4—notice your palm drops slightly lower to mute string 5 cleanly without letting string 6 ring.',
            'Ramp smoothly from 80 to 110 BPM with uniform chug volume.',
          ],
          commonMistakes: [
            {
              mistake: 'Muted notes sound like dead lifeless clicks with no bass pitch.',
              fix: 'Your palm is too far toward the neck—pull back ~5 mm directly onto the bridge saddles.',
            },
            {
              mistake: 'Forgetting to lift the palm on the accented G5, A5, C5, and D5 chords.',
              fix: 'Exaggerate lifting your palm slightly on unmuted chords at 80 BPM so the dynamic pop becomes unmistakable.',
            },
          ],
          checklist: [
            'Found the exact bridge sweet spot delivering tight, pitched low-end chugs on strings 6 and 5',
            'Unmuted power-chord accents burst out dramatically louder and brighter than muted chugs',
            'Consistent eighth-note downpicking locked cleanly at 110 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Open low-E palm-muted chugs punctuated by unmuted G5, A5, and F#5 accents.' },
            { bars: 'Bars 3–4', note: 'Open A-string palm-muted chugs answered by C5–D5 and a closing 3-note E5 stop.' },
          ],
        },
        zh: {
          title: '右手掌心闷音（P.M.）与强弱动态对比',
          summary: '找到琴桥弦鞍处的黄金闷音甜点位，奏出紧致爆裂的低音闷音并与全开强力和弦形成震撼反差。',
          theoryExplanation:
            '右手掌心闷音（记作 P.M.）是重金属节奏吉他的灵魂音色。用掌缘轻贴琴弦离开琴桥弦鞍的位置，可以滤掉散乱高频并压缩出极其紧实有力的低频“哒哒”颗粒感，使随后的未闷音和弦如惊雷般炸开。',
          mechanics: {
            frettingHand: '空弦闷音期间左手轻悬于 2、3、5 品上方待命，遇到重音和弦瞬间果断落位。',
            pickingHand: '右手小指侧掌缘精准轻搭琴桥金属弦鞍上——太靠琴颈会哑掉音高，太靠后则闷不住；遇到未闷音和弦时干脆抬掌约 1 厘米。',
          },
          practiceSteps: [
            '先不跟伴奏，连续下拨 6 弦空弦并将右手掌缘从琴桥后方向前逐毫米微移，锁定最具低频肉感的甜点位。',
            '80 BPM 下循环第 1–2 小节，刻意拉开前六声低音闷音与响亮 G5–A5 的音量差。',
            '第 3–4 小节切至 5 弦空弦 A 闷音，右手掌顺势微降并防 6 弦串音。',
            '从 80 BPM 渐进提速至 110 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '闷音发死像敲木头，听不出低音 E 的音高。',
              fix: '右手掌太靠琴颈了，往琴桥弦鞍方向退回约 5 毫米即可恢复饱满低频。',
            },
            {
              mistake: '弹到未闷音和弦 G5、A5、C5、D5 时忘了抬手掌，导致整曲发闷。',
              fix: '80 BPM 慢练时刻意夸张抬掌动作，让未闷音和弦瞬间破壁炸响。',
            },
          ],
          checklist: [
            '在 6 弦与 5 弦精准锁定琴桥甜点位，闷音紧致且有明确音高',
            '未闷音和弦与掌心闷音形成极强动态反差',
            '110 BPM 下八分全下拨颗粒均匀稳健',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '6 弦空弦掌心闷音穿插全开 G5、A5、F#5 重音。' },
            { bars: '第 3–4 小节', note: '5 弦空弦 A 掌心闷音接 C5–D5，以三音 E5 干脆收尾。' },
          ],
        },
      },
      {
        id: 'ch02-04-open-string-pedal-tone-riffs',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 116,
        tuning: 'E Standard',
        techniques: ['Pedal Tone', 'Palm Muting', 'Power Chords'],
        tracks: mkTracks(
          `:8 0.6{pm} 0.6{pm} (5.5 7.4) 0.6{pm} 0.6{pm} (7.5 9.4) 0.6{pm} (5.5 7.4) | :8 0.6{pm} 0.6{pm} (3.5 5.4) 0.6{pm} (5.5 7.4) 0.6{pm} (2.5 4.4) 0.6{pm} | :8 0.6{pm} 0.6{pm} (5.5 7.4) 0.6{pm} 0.6{pm} (7.5 9.4) 0.6{pm} (8.5 10.4) | :8 (7.5 9.4) 0.6{pm} (5.5 7.4) 0.6{pm} (3.5 5.4) (2.5 4.4) (0.6 2.5) 0.6{pm} |`,
          `:8 0.4 0.4 5.3 0.4 0.4 7.3 0.4 5.3 | :8 0.4 0.4 3.3 0.4 5.3 0.4 2.3 0.4 | :8 0.4 0.4 5.3 0.4 0.4 7.3 0.4 8.3 | :8 7.3 0.4 5.3 0.4 3.3 2.3 0.4 0.4 |`,
        ),
        en: {
          title: 'Open-String Pedal-Tone Heavy Metal Riffs',
          summary:
            'Weave moving A-string power chords (D5, E5, F5, C5, B5) around a relentless palm-muted low-E pedal tone.',
          theoryExplanation:
            'A pedal tone is a repeating anchor pitch (here the palm-muted open 6th string E) that keeps pulsing beneath changing chords on an upper string. Because the bass note stays rooted on E while the upper chords climb D5 → E5 → F5 and descend through C5 → B5, the riff builds hypnotic heavy-metal drive.',
          mechanics: {
            frettingHand:
              'Keep your index finger gliding cleanly along the 5th string (frets 2, 3, 5, 7, 8) without ever touching or choking the open 6th string during the pedal strokes.',
            pickingHand:
              'Alternate effortlessly between palm-muted single-string strokes on string 6 and unmuted two-string power-chord stabs on strings 5–4.',
          },
          practiceSteps: [
            'Loop Bar 1 at 80 BPM focusing on rapid, clean switching between string 6 (muted) and strings 5–4 (unmuted D5 and E5).',
            'Check that your left index finger arches slightly off string 6 during the pedal notes so open E never gets choked.',
            'Isolate Bar 3–4’s dramatic climb up to F5 (fret 8) and cascading descent back to E5.',
            'Ramp from 85 to 116 BPM keeping every low-E pedal stroke crisp and machine-tight.',
          ],
          commonMistakes: [
            {
              mistake: 'Accidentally muting the open low E string with the tip of the fretting index finger.',
              fix: 'When playing a pedal-tone riff on the 5th string over an open 6th string, arch your index slightly downward away from string 6 while letting your picking palm control the 6th-string decay.',
            },
            {
              mistake: 'Pick accidentally hits the 6th string along with the 5th-string power chord.',
              fix: 'Practice the tiny vertical pick drop from string 6 down to strings 5–4 slowly at 75 BPM.',
            },
          ],
          checklist: [
            'Clean separation between muted open low-E pedal strokes and bright unmuted A-string chords',
            'Zero accidental choking of the open 6th string while fretting frets 2–8 on string 5',
            'Tight, driving pedal-tone groove across all 4 bars at 116 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Classic E-pedal riff weaving D5–E5–D5 and C5–D5–B5 above tight chugs.' },
            { bars: 'Bar 3', note: 'Raises tension by climbing to Phrygian-flavored F5 at fret 8.' },
            { bars: 'Bar 4', note: 'Cascading E5–D5–C5–B5 descent locking back into open E5.' },
          ],
        },
        zh: {
          title: '空弦持续音（Pedal Tone）重金属 Riff',
          summary: '以紧致闷音的低音 E 空弦持续音为底座，在 5 弦上灵活穿梭 D5、E5、F5、C5、B5 强力和弦。',
          theoryExplanation:
            '持续音（Pedal Tone）指在上方和弦不断变化时，低音始终重复同一根锚定音（这里是 6 弦空弦 E 闷音）。稳固的低音与上方流动的强力和弦交织，产生催眠且势不可挡的重金属推进感。',
          mechanics: {
            frettingHand: '左手沿 5 弦（2、3、5、7、8 品）敏捷滑行；弹持续音期间食指切勿碰哑 6 弦空弦。',
            pickingHand: '右手在 6 弦单弦掌心闷音与 5–4 弦全开双弦强力和弦之间高效垂直切换。',
          },
          practiceSteps: [
            '80 BPM 下循环第 1 小节，打磨 6 弦闷音与 5 弦全开 D5、E5 的干脆切换。',
            '确认左手按 5 弦时不误压 6 弦，让每个低音 E 持续音饱满清晰。',
            '专练第 3–4 小节冲上 8 品 F5 再级联下行回归 E5 的高潮乐句。',
            '从 85 BPM 渐进提速至 116 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '食指尖不慎顶哑了 6 弦空弦持续音。',
              fix: '在空弦持续音 Riff 中，左手食指微微向下避开 6 弦，由右手掌心专门控制 6 弦闷音与收尾。',
            },
            {
              mistake: '拨 5 弦和弦时顺带打响了 6 弦。',
              fix: '75 BPM 下专练右手拨片在 6 弦与 5–4 弦间的精准微小下移。',
            },
          ],
          checklist: [
            '6 弦单弦闷音持续音与 5–4 弦全开强力和弦层次清晰互不干扰',
            '按 5 弦 2–8 品期间绝不误哑 6 弦空弦',
            '116 BPM 下整段持续音 Riff 如引擎般紧凑推进',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '经典 E 持续音串联 D5–E5–D5 与 C5–D5–B5。' },
            { bars: '第 3 小节', note: '上探 8 品 F5 拉满弗里吉亚暗黑张力。' },
            { bars: '第 4 小节', note: 'E5–D5–C5–B5 下行回转稳落 E5。' },
          ],
        },
      },
      {
        id: 'ch02-05-crypt-keeper-etude',
        type: 'etude',
        difficulty: 'Beginner',
        targetBpm: 118,
        tuning: 'E Standard',
        techniques: ['Palm Muting', 'Pedal Tone', 'Extended Power Chords', 'Chromatic Roots'],
        tracks: mkTracks(
          `:8 0.6{pm} 0.6{pm} (3.6 5.5 5.4) 0.6{pm} 0.6{pm} (2.6 4.5 4.4) 0.6{pm} (1.6 3.5 3.4) | :8 0.6{pm} 0.6{pm} (0.6 2.5 2.4) 0.6{pm} (3.6 5.5 5.4) (5.6 7.5 7.4) 0.6{pm} 0.6{pm} | :8 0.6{pm} 0.6{pm} (6.6 8.5 8.4) 0.6{pm} (5.6 7.5 7.4) 0.6{pm} (3.6 5.5 5.4) 0.6{pm} | :4 (2.6 4.5 4.4) (1.6 3.5 3.4) :2 (0.6 2.5 2.4) | :8 0.5{pm} 0.5{pm} (5.5 7.4 7.3) 0.5{pm} (7.5 9.4 9.3) 0.5{pm} (5.5 7.4 7.3) 0.5{pm} | :8 0.5{pm} 0.5{pm} (3.5 5.4 5.3) 0.5{pm} (2.5 4.4 4.3) 0.5{pm} (3.5 5.4 5.3) (5.5 7.4 7.3) | :8 0.6{pm} 0.6{pm} (6.6 8.5) (5.6 7.5) (3.6 5.5) (2.6 4.5) (1.6 3.5) 0.6{pm} | :4 (0.6 2.5 2.4) (0.6 2.5 2.4) :2 (0.6 2.5 2.4) |`,
          `:8 0.4 0.4 3.4 0.4 0.4 2.4 0.4 1.4 | :8 0.4 0.4 0.4 0.4 3.4 5.4 0.4 0.4 | :8 0.4 0.4 6.4 0.4 5.4 0.4 3.4 0.4 | :4 2.4 1.4 :2 0.4 | :8 0.3 0.3 5.3 0.3 7.3 0.3 5.3 0.3 | :8 0.3 0.3 3.3 0.3 2.3 0.3 3.3 5.3 | :8 0.4 0.4 6.4 5.4 3.4 2.4 1.4 0.4 | :4 0.4 0.4 :2 0.4 |`,
        ),
        en: {
          title: 'Crypt Echoes — Chapter 2 Rhythm Study',
          summary:
            'Unite 3-note extended power chords, dark chromatic roots (Bb5, F#5, F5), tight palm muting, and A/E pedal tones in an 8-bar doom-metal study.',
          theoryExplanation:
            'Crypt Echoes channels classic gothic/traditional metal storytelling: Bars 1–4 stalk through dark chromatic descents (G5–F#5–F5 and Bb5–A5–G5–F#5–F5–E5) over a tight low-E pedal, while Bars 5–6 lift the energy onto an open A-string pedal before the final chromatic plunge.',
          mechanics: {
            frettingHand:
              'Keep your 3-note extended power-chord grip compact so rapid chromatic descents (6 → 5 → 3 → 2 → 1) stay smooth and effortless.',
            pickingHand:
              'Shift cleanly between low-E bridge mutes (Bars 1–4, 7–8) and open-A bridge mutes (Bars 5–6) without letting unwanted strings hum.',
          },
          practiceSteps: [
            'Loop Bars 1–4 at 85 BPM focusing on the menacing G5–F#5–F5 and Bb5–A5–G5 chromatic drops.',
            'Loop Bars 5–6 separately to master the open-A pedal transition across D5, E5, C5, and B5.',
            'Isolate Bar 7’s continuous chromatic cascade (Bb5–A5–G5–F#5–F5) into Bar 8’s heavy E5 finish.',
            'Stitch all 8 bars together and ramp from 85 → 118 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Losing palm-mute tightness during the shift from low-E pedal (Bar 4) to open-A pedal (Bar 5).',
              fix: 'Drop your palm 1 string lower during beat 4 of Bar 4 so Bar 5 starts tight and dry on beat 1.',
            },
            {
              mistake: 'Fingers spread out during Bar 7’s rapid chromatic run.',
              fix: 'Simplify to tight 2-note shapes on Bar 7 (as tabbed) so every single eighth note lands razor-sharp.',
            },
          ],
          checklist: [
            '3-note extended power chords ring thick and authoritative over tight muted pedals',
            'Clean transition between low-E pedal (Bars 1–4) and open-A pedal (Bars 5–6)',
            'Full 8-bar study played cleanly twice through at 118 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Dark chromatic G5 → F#5 → F5 descent over tight low-E chugs.' },
            { bars: 'Bars 3–4', note: 'Tritone Bb5 entry descending chromatically into a heavy E5 half note.' },
            { bars: 'Bars 5–6', note: 'Bridge section lifts onto an open-A palm-muted pedal.' },
            { bars: 'Bars 7–8', note: 'Full chromatic cascade (6–5–3–2–1) slamming into three closing E5 strikes.' },
          ],
        },
        zh: {
          title: '古墓回响 — 第 2 章综合节奏曲',
          summary: '在 8 小节暗黑厄运金属练习曲中，融汇三音扩展强力和弦、半音根音、紧致掌心闷音与 E/A 双弦持续音。',
          theoryExplanation:
            '《古墓回响》充满经典传统重金属的哥特张力：第 1–4 小节在紧致 E 持续音上走出 G5–F#5–F5 与 Bb5–A5–G5 暗黑半音下行，第 5–6 小节切换至空弦 A 持续音桥段推升情绪，最后以高速半音级联砸回 E5。',
          mechanics: {
            frettingHand: '保持紧凑的三音扩展强力和弦手型，让 6→5→3→2→1 品半音下行顺滑安静。',
            pickingHand: '熟练完成 6 弦闷音（1–4、7–8 小节）与 5 弦闷音（5–6 小节）的掌位切换，严防串音。',
          },
          practiceSteps: [
            '85 BPM 下循环第 1–4 小节，打磨极具压迫感的 G5–F#5–F5 与 Bb5 半音下落。',
            '单独循环第 5–6 小节，掌握 5 弦空弦 A 持续音衔接 D5、E5、C5、B5。',
            '专练第 7 小节密集半音下行（Bb5–A5–G5–F#5–F5）切入第 8 小节重锤收尾。',
            '串联全部 8 小节，开启渐进变速从 85 BPM 冲刺至 118 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '第 4 小节切往第 5 小节空弦 A 持续音时闷音发虚或带响 6 弦。',
              fix: '第 4 小节末尾提前微调右手掌位下移一弦，第 5 小节首拍即紧实出声。',
            },
            {
              mistake: '第 7 小节快速半音下行时手指僵硬赶不上。',
              fix: '按照谱面在第 7 小节切回紧凑两音强力和弦，轻松确保每个八分音符干脆精准。',
            },
          ],
          checklist: [
            '三音扩展强力和弦厚重饱满，与低音闷音形成鲜明反差',
            '低音 E 持续音与空弦 A 持续音段落切换顺滑无杂音',
            '以 118 BPM 连续两遍完整演奏全部 8 小节',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '低音 E 闷音持续音衬托暗黑 G5 → F#5 → F5 半音下行。' },
            { bars: '第 3–4 小节', note: '6 品三全音 Bb5 切入，一路半音收束于厚重 E5。' },
            { bars: '第 5–6 小节', note: '桥段切换至 5 弦空弦 A 掌心闷音持续音。' },
            { bars: '第 7–8 小节', note: '6–5–3–2–1 满载半音级联，重击三声 E5 震撼落幕。' },
          ],
        },
      },
    ],
  },

  // ============================ CHAPTER 3 ============================
  {
    id: 'ch03',
    number: 3,
    en: {
      title: 'Chapter 3 — Left-Hand Muting, Open Power Chords & Upbeat Accents',
      summary:
        'Add percussive left-hand scratch mutes, master open E5/A5/D5 voicings, fire offbeat upbeat accents, explore rhythmic displacement, and sing on rhythm vibrato.',
      overview:
        'Chapter 3 injects groove, swagger, and expressive articulation into your rhythm playing. You will learn percussive left-hand scratch muting (marked "x"), harness huge open-position E5, A5, and D5 power chords, pop offbeat "&" upbeat accents, rearrange identical chords into fresh rhythmic variations, and add controlled finger vibrato to sustaining rhythm notes.',
      keyConcepts: [
        'Use light multi-finger left-hand touch across the strings ("x") to produce crisp percussive scratch mutes without harmonic squeaks.',
        'Unlock thunderous open-position E5, A5, and D5 power chords for effortless classic rock riffing.',
        'Place punchy accents on weak "&" upbeats to create forward momentum and groove displacement.',
        'Apply controlled, steady finger vibrato on sustaining rhythm notes so long tones sing rather than go flat.',
      ],
    },
    zh: {
      title: '第 3 章 — 左手制音、开放强力和弦与上拍重音',
      summary:
        '解锁打击感十足的左手护弦切音（x）、驾驭厚重开放 E5/A5/D5、引爆反拍上拍重音、玩转节奏变奏与节奏揉弦。',
      overview:
        '第 3 章为你的节奏吉他注入律动感、冲击力与歌唱性表情。你将掌握标志性的左手护弦切音（谱面记作 x），充分发挥开放把位 E5、A5、D5 的宽广共鸣，精准引爆反拍（“&”）上拍重音，学习用同一组和弦变化出截然不同的节奏形态，并在长音上施以沉稳的手指揉弦。',
      keyConcepts: [
        '用左手多指轻触琴弦奏出干脆无泛音的打击切音（x），极大增强律动颗粒感。',
        '熟练运用低把位开放 E5、A5、D5 强力和弦，弹出厚重霸气的经典硬摇滚 Riff。',
        '将重音精准放置在反拍“&”上（上拍重音），彻底激活前推律动与节奏错位。',
        '在节奏长音上加入稳定可控的手指揉弦（Vibrato），让延音充满生命力。',
      ],
    },
    exercises: [
      {
        id: 'ch03-01-left-hand-percussive-muting',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Left-Hand Muting', 'Power Chords'],
        tracks: mkTracks(
          `:8 (3.6 5.5) (x.6 x.5) (3.6 5.5) (x.6 x.5) (5.6 7.5) (x.6 x.5) (5.6 7.5) (x.6 x.5) | :8 (3.5 5.4) (x.5 x.4) (x.5 x.4) (5.5 7.4) (x.5 x.4) (x.5 x.4) (3.6 5.5) (x.6 x.5) | :8 (5.6 7.5) (x.6 x.5) (3.6 5.5) (x.6 x.5) (5.5 7.4) (x.5 x.4) (3.5 5.4) (x.5 x.4) | :4 (0.6 2.5 2.4) (x.6 x.5) :2 (0.6 2.5 2.4) |`,
          `:8 3.4 r 3.4 r 5.4 r 5.4 r | :8 3.3 r r 5.3 r r 3.4 r | :8 5.4 r 3.4 r 5.3 r 3.3 r | :4 0.4 r :2 0.4 |`,
        ),
        en: {
          title: 'Percussive Left-Hand Scratch Muting ("x")',
          summary:
            'Turn your guitar into a tight rhythm-section percussion instrument by alternating punchy chords with crisp dead-note scratches.',
          theoryExplanation:
            'Unlike right-hand palm muting (which keeps a low resonant pitch), left-hand muting (notated as "x") cancels pitch completely to produce a sharp, snare-like percussive "chk" sound. Using at least two or three lightly resting fretting fingers prevents accidental natural harmonics from ringing out.',
          mechanics: {
            frettingHand:
              'Release downward pressure right after each chord and drape your index, middle, and ring fingers gently across the strings (never press to the fret, and never rest just one finger over fret 5 or 7).',
            pickingHand:
              'Keep brisk, confident alternate picking (down on chord, up on "x", or down-up on consecutive scratches in Bar 2) so the groove feels electric.',
          },
          practiceSteps: [
            'Start at 75 BPM and test your left-hand mute alone: strum down-up across deadened strings until you hear only a crisp dry "chk-chk" with zero pitch.',
            'Loop Bar 1 alternating G5 – chk – G5 – chk – A5 – chk – A5 – chk cleanly.',
            'Loop Bar 2 where double scratches ("x x") separate C5, D5, and G5 for funky hard-rock bounce.',
            'Ramp cleanly from 75 to 108 BPM keeping every chord crisp and every scratch tight.',
          ],
          commonMistakes: [
            {
              mistake: 'A high harmonic squeak rings out during the "x" scratches at fret 5 or 7.',
              fix: 'Drape two or three fretting fingers across the strings simultaneously—multi-finger touch kills every harmonic node instantly.',
            },
            {
              mistake: 'Pressing too firmly on the "x" beats, creating muffled chord notes.',
              fix: 'Touch the strings with feather-light skin contact only—your strings should not touch the fret wires at all.',
            },
          ],
          checklist: [
            'All "x" scratch mutes sound completely dry and percussive with zero accidental harmonics',
            'Sharp contrast between ringing power chords and crisp dead-note scratches',
            'Locked groove across single and double scratches at 108 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Alternating chord/scratch groove across G5 and A5.' },
            { bars: 'Bar 2', note: 'Double scratches ("x x") adding bouncy funk-rock space between C5, D5, and G5.' },
            { bars: 'Bars 3–4', note: 'Descending A5–G5–D5–C5 scratch riff resolving into open E5.' },
          ],
        },
        zh: {
          title: '左手护弦切音（x）打击律动',
          summary: '将强力和弦与干脆利落的左手护弦切音（x）交替组合，让电吉他弹出军鼓般的打击律动。',
          theoryExplanation:
            '与保留低音音高的右手掌心闷音不同，左手切音（记作 x）彻底消除音高，只发出干脆清脆的“嚓”声打击音。务必同时用两三根手指轻贴琴弦，防止在 5 品或 7 品误触出自然泛音。',
          mechanics: {
            frettingHand: '每个和弦弹完立即松压，同时用食指、中指、无名指多指轻敷在弦面上（绝不压到品丝，也绝不只放一根手指）。',
            pickingHand: '保持脆爽有弹性的交替拨弦（正拍下、反拍上），尤其第 2 小节连续双切音“x x”顺滑下上扫过。',
          },
          practiceSteps: [
            '75 BPM 起步，先单独练习左手轻敷闷弦并上下扫弦，确认只有纯打击“嚓嚓”声而无音高或泛音。',
            '循环第 1 小节，打磨“G5 – 嚓 – G5 – 嚓 – A5 – 嚓”的脆爽弹性。',
            '循环第 2 小节，攻克双切音“x x”串联 C5、D5、G5 的放克硬摇滚律动。',
            '稳步提速至 108 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '在 5 品或 7 品切音时冒出尖锐的自然泛音。',
              fix: '确保至少两到三根左手手指同时轻贴弦面，多点接触可瞬间消灭一切泛音。',
            },
            {
              mistake: '切音时左手按得太重，闷出了带音高的糊音。',
              fix: '手指仅以皮肤轻触弦面，让琴弦悬在品丝上方不碰品丝。',
            },
          ],
          checklist: [
            '所有“x”切音干脆清脆，彻底无泛音、无残余音高',
            '饱满强力和弦与短促切音对比鲜明',
            '108 BPM 下单切音与双切音律动流畅充满弹性',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: 'G5 与 A5 交替单切音建立脆爽打击感。' },
            { bars: '第 2 小节', note: '双切音“x x”在 C5、D5、G5 之间制造摇滚弹跳空间。' },
            { bars: '第 3–4 小节', note: 'A5–G5–D5–C5 下行切音律动落定开放 E5。' },
          ],
        },
      },
      {
        id: 'ch03-02-open-e5-a5-d5-power-chords',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Open Power Chords', 'Palm Muting'],
        tracks: mkTracks(
          `:4 (0.6 2.5 2.4) (0.6 2.5 2.4) (0.5 2.4 2.3) (0.4 2.3 3.2) | :8 (0.4 2.3 3.2) (0.4 2.3 3.2) (0.5 2.4 2.3) (0.5 2.4 2.3) :4 (0.6 2.5 2.4) r | :8 0.5{pm} 0.5{pm} (0.4 2.3 3.2) 0.5{pm} (0.5 2.4 2.3) 0.5{pm} (0.6 2.5 2.4) 0.5{pm} | :4 (0.4 2.3 3.2) (0.5 2.4 2.3) :2 (0.6 2.5 2.4) |`,
          `:4 0.4 0.4 0.3 0.2 | :8 0.2 0.2 0.3 0.3 :4 0.4 r | :8 0.3 0.3 0.2 0.3 0.3 0.3 0.4 0.3 | :4 0.2 0.3 :2 0.4 |`,
        ),
        en: {
          title: 'Thunderous Open E5, A5 & D5 Power Chords',
          summary:
            'Harness the massive open-string resonance of open E5 (0-2-2), A5 (0-2-2), and D5 (0-2-3) in classic hard-rock riffing.',
          theoryExplanation:
            'Open-position E5, A5, and D5 ring louder and wider than fretted power chords because their open root strings vibrate freely from the nut. Notice D5 (open D, 2nd fret G, 3rd fret B—omitting the high E string) uses the exact same Root–5th–Octave formula adapted for the G-to-B string tuning shift.',
          mechanics: {
            frettingHand:
              'Use a single flat index finger at fret 2 for open E5 and A5, then pivot your index to 2nd fret G + ring finger to 3rd fret B for open D5 while keeping the high E string muted.',
            pickingHand:
              'Aim accurately at strings 6–4 for E5, strings 5–3 for A5, and strings 4–2 for D5 so low unused open strings never muddy D5.',
          },
          practiceSteps: [
            'Loop Bar 1 at 78 BPM to master smooth transitions between E5, A5, and D5 (0-2-3) without hitting open low E on D5.',
            'Loop Bar 3 where palm-muted open A pedal strokes link D5, A5, and E5 together.',
            'Make sure the high E string stays silent on D5 so it sounds like a pure heavy power chord instead of a bright D major chord.',
            'Ramp cleanly from 80 to 112 BPM with huge classic-rock authority.',
          ],
          commonMistakes: [
            {
              mistake: 'Hitting the 2nd fret high E string (F#) on D5, turning a heavy D5 into a bright D major.',
              fix: 'Let the underside of your ring finger (on 3rd fret B) gently mute the high E string.',
            },
            {
              mistake: 'Open low E keeps ringing when shifting up to A5 and D5.',
              fix: 'Lightly touch the low E string with your thumb tip or picking palm heel whenever playing A5 and D5.',
            },
          ],
          checklist: [
            'Clean, massive open E5, A5, and D5 (0-2-3) voicings with zero unintended open-string bleed',
            'High E string stays muted on D5 for pure rock power-chord punch',
            'Smooth transition through Bar 3’s muted open-A pedal riff at 112 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Open E5 → A5 → D5 classic rock triad of open power chords.' },
            { bars: 'Bar 2', note: 'Driving eighth-note D5 → A5 answer slamming into a crisp E5 stop.' },
            { bars: 'Bars 3–4', note: 'Open-A palm-muted pedal weaving D5–A5–E5 back home.' },
          ],
        },
        zh: {
          title: '开放把位 E5 / A5 / D5 重型强力和弦',
          summary: '充分释放开放把位 E5（0-2-2）、A5（0-2-2）与 D5（0-2-3）的宽广空弦共鸣，奏出经典硬摇滚咆哮。',
          theoryExplanation:
            '开放把位 E5、A5、D5 因为根音由空弦直连琴枕自由振动，声音比高把位强力和弦更宏亮宽广。留意 D5（4 弦空弦、3 弦 2 品、2 弦 3 品，不弹 1 弦）因 3–2 弦为大三度定弦，八度音向高一品移至 2 弦 3 品。',
          mechanics: {
            frettingHand: 'E5 与 A5 用食指一指平压 2 品即可；切至 D5 时食指按 3 弦 2 品、无名指按 2 弦 3 品，并顺势用无名指指腹轻触静音 1 弦。',
            pickingHand: '精准控制落弦区间：E5 扫 6–4 弦、A5 扫 5–3 弦、D5 扫 4–2 弦，严防低音空弦混入 D5。',
          },
          practiceSteps: [
            '78 BPM 下循环第 1 小节，练熟 E5 → A5 → D5（0-2-3）且弹 D5 时 6 弦安静。',
            '循环第 3 小节，打磨 5 弦空弦 A 闷音串联 D5、A5、E5 的摇滚推进。',
            '确认 D5 不带响 1 弦空弦 E 或 2 品 F#，保留纯正冷硬的强力和弦味。',
            '逐步渐进提速至 112 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '弹 D5 时蹭响 1 弦，变成明亮的 D 大三或 Dsus2，失去重型冲击力。',
              fix: '让 2 弦 3 品无名指的下缘轻轻搭在 1 弦上做护弦。',
            },
            {
              mistake: '从 E5 切往 A5、D5 时 6 弦空弦余音不断。',
              fix: '用右手掌跟或左手拇指微触 6 弦及时止音。',
            },
          ],
          checklist: [
            '开放 E5、A5、D5 饱满洪亮，彼此切换无多余空弦串音',
            'D5 严格屏蔽 1 弦，呈现纯正重型强力和弦音色',
            '112 BPM 下第 3 小节开放 A 闷音律动干净利落',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '开放 E5 → A5 → D5 经典硬摇滚三剑客。' },
            { bars: '第 2 小节', note: 'D5–A5 八分下拨回击，E5 干脆停顿。' },
            { bars: '第 3–4 小节', note: '空弦 A 掌心闷音穿针引线，D5–A5–E5 厚重收尾。' },
          ],
        },
      },
      {
        id: 'ch03-03-upbeat-accent-riffs',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 114,
        tuning: 'E Standard',
        techniques: ['Upbeat Accents', 'Syncopation', 'Palm Muting'],
        tracks: mkTracks(
          `:8 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} (3.6 5.5) 0.6{pm} (0.6 2.5) | :8 0.6{pm} (5.5 7.4) 0.6{pm} (3.5 5.4) 0.6{pm} (2.5 4.4) 0.6{pm} (0.6 2.5) | :8 0.6{pm} (3.6 5.5) (x.6 x.5) (5.6 7.5) 0.6{pm} (7.5 9.4) (x.5 x.4) (5.5 7.4) | :8 0.6{pm} (3.5 5.4) 0.6{pm} (2.5 4.4) :4 (0.6 2.5 2.4) r |`,
          `:8 0.4 3.4 0.4 5.4 0.4 3.4 0.4 0.4 | :8 0.4 5.3 0.4 3.3 0.4 2.3 0.4 0.4 | :8 0.4 3.4 r 5.4 0.4 7.3 r 5.3 | :8 0.4 3.3 0.4 2.3 :4 0.4 r |`,
        ),
        en: {
          title: 'Upbeat Accent Riffs & Offbeat Push',
          summary:
            'Flip traditional downbeat weight onto every "&" upbeat to give heavy riffs urgent forward propulsion.',
          theoryExplanation:
            'When the quiet palm-muted note sits on the numbered beat (1, 2, 3, 4) and the loud power chord explodes on every "&" upbeat, the riff feels like it is leaning forward eagerly. Mastering upbeat accents unlocks energetic thrash, punk-metal, and classic arena grooves.',
          mechanics: {
            frettingHand:
              'Anticipate every offbeat chord so your fingers drop squarely onto the "&" without dragging late.',
            pickingHand:
              'Keep strict alternate picking (quiet downstroke on the muted beat, confident accented upstroke on every "&" power chord) so your wrist never fights the offbeat feel.',
          },
          practiceSteps: [
            'Turn on the Metronome at 75 BPM and count "1-AND, 2-AND, 3-AND, 4-AND" emphasizing every "AND".',
            'Loop Bar 1 forcing every muted beat to be a soft downstroke and every G5/A5/E5 upbeat to be a punchy upstroke.',
            'Add Bar 3’s left-hand scratch mutes on beats 2 and 4 to amplify the offbeat snap.',
            'Ramp smoothly from 80 to 114 BPM while keeping your foot tapping strictly on the quiet downbeats.',
          ],
          commonMistakes: [
            {
              mistake: 'Foot flips around and starts tapping on the loud "&" upbeats instead of the true beat.',
              fix: 'Keep the Metronome on and visually watch the bar/beat cursor—your foot MUST land on the muted low-E note.',
            },
            {
              mistake: 'Upbeat chord upstrokes sound weak compared to downstrokes.',
              fix: 'Angle the pick slightly and sweep upward firmly across both power-chord strings.',
            },
          ],
          checklist: [
            'Foot stays locked to the quiet downbeats while chords punch cleanly on every "&" upbeat',
            'Consistent down-muted / up-accented alternate picking across all 4 bars',
            'Groovy, driving offbeat feel maintained at 114 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Every "&" fires G5 → A5 → G5 → E5 over muted low-E downbeats.' },
            { bars: 'Bar 2', note: 'Offbeat 5th-string descent (D5 → C5 → B5 → E5).' },
            { bars: 'Bars 3–4', note: 'Scratch mutes tighten the offbeat bounce into a clean Bar 4 E5 stop.' },
          ],
        },
        zh: {
          title: '上拍重音（反拍切分）强劲 Riff',
          summary: '将重音从传统正拍翻转到每个“&”反拍上，赋予重型 Riff 极强的向前冲刺推力。',
          theoryExplanation:
            '当轻声低音闷音落在正拍（1、2、3、4），而响亮强力和弦在每个“&”反拍骤然爆发时，整段 Riff 会产生强烈的急迫推进感，这是无数经典硬摇滚与金属名曲的核心律动密码。',
          mechanics: {
            frettingHand: '提前预判反拍和弦品格，确保在每个“&”点位干脆落指不拖延。',
            pickingHand: '严格坚持交替拨弦：正拍轻下拨低音闷音，反拍“&”果断上拨强力和弦，手腕绝不拧巴。',
          },
          practiceSteps: [
            '开节拍器 75 BPM，口念“1-AND, 2-AND, 3-AND, 4-AND”，刻意重读每个 AND。',
            '循环第 1 小节，坚持正拍下拨闷音、反拍上拨 G5/A5/E5。',
            '加入第 3 小节正拍上的左手切音（x），让反拍重音更加跳跃锐利。',
            '从 80 BPM 渐进提速至 114 BPM，脚下始终死守轻声正拍。',
          ],
          commonMistakes: [
            {
              mistake: '脚打拍子被响亮的反拍带跑偏，打成了正拍。',
              fix: '开着节拍器并盯住小节光标，确保脚掌每次落地都对应低音 E 闷音。',
            },
            {
              mistake: '反拍上拨强力和弦力度绵软无力。',
              fix: '微倾拨片角度，反拍上挑时干脆扫透两根弦。',
            },
          ],
          checklist: [
            '脚踏稳锁轻声正拍，响亮强力和弦精准炸在每个“&”反拍',
            '全曲保持正拍下拨闷音 / 反拍上拨重音的规范交替拨弦',
            '114 BPM 下弹出极具前推力的上拍重音律动',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '四个反拍依次炸出 G5 → A5 → G5 → E5。' },
            { bars: '第 2 小节', note: '5 弦反拍重音下行：D5 → C5 → B5 → E5。' },
            { bars: '第 3–4 小节', note: '加入左手切音加倍反拍弹性，第 4 小节干净定音 E5。' },
          ],
        },
      },
      {
        id: 'ch03-04-rhythmic-variations-and-vibrato',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 106,
        tuning: 'E Standard',
        techniques: ['Rhythmic Displacement', 'Vibrato', 'Palm Muting'],
        tracks: mkTracks(
          `:8 (0.6 2.5) 0.6{pm} 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) :4 3.6{v} | :8 0.6{pm} (0.6 2.5) 0.6{pm} 0.6{pm} (3.6 5.5) (5.6 7.5) :4 5.6{v} | :8 (3.5 5.4) 0.6{pm} (5.5 7.4) 0.6{pm} (3.6 5.5) 0.6{pm} :4 2.5{v} | :4 (3.6 5.5) (5.6 7.5) :2 0.6{v} |`,
          `:8 0.4 0.4 0.4 3.4 0.4 5.4 :4 3.4 | :8 0.4 0.4 0.4 0.4 3.4 5.4 :4 5.4 | :8 3.3 0.4 5.3 0.4 3.4 0.4 :4 2.3 | :4 3.4 5.4 :2 0.4 |`,
        ),
        en: {
          title: 'Rhythmic Variations & Rhythm Finger Vibrato',
          summary:
            'Reshape one set of power chords into fresh grooves via rhythmic displacement, and give sustaining single-note bass endings singing finger vibrato.',
          theoryExplanation:
            'Shifting the exact same E5–G5–A5 chord sequence by a single eighth note (compare Bar 1’s downbeat E5 against Bar 2’s upbeat E5) creates an entirely new riff feel. Adding steady wrist-driven finger vibrato to the single-note quarter-note anchors (3.6, 5.6, 2.5) gives rhythm phrases human attitude and sustain.',
          mechanics: {
            frettingHand:
              'Pivot your forearm smoothly from the wrist (like turning a doorknob) to bend the single-note vibrato target gently downward and back to pitch at a calm, musical pace.',
            pickingHand:
              'Track the rhythmic shift cleanly between Bar 1 and Bar 2—mute the low E tightly and strike each vibrato note with solid tone.',
          },
          practiceSteps: [
            'Loop Bars 1–2 at 75 BPM and listen closely to how sliding E5 from beat 1 (Bar 1) to beat 1-& (Bar 2) transforms the groove.',
            'Isolate each single-note vibrato target (fret 3 low E, fret 5 low E, fret 2 A string) and practice 2–3 smooth, even oscillations per quarter note.',
            'Keep vibrato pitch centered cleanly—never yank the note sharply out of tune.',
            'Ramp smoothly from 78 to 106 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Nervous, fast "mosquito" vibrato driven by stiff finger wiggling.',
              fix: 'Lock your finger curved on the fret and rotate your wrist slowly and evenly like turning a key.',
            },
            {
              mistake: 'Playing Bar 2 with the exact same rhythm as Bar 1 out of habit.',
              fix: 'Count Bar 2 as "1 (chug) AND (E5)" so the displacement jumps out clearly.',
            },
          ],
          checklist: [
            'Clear rhythmic contrast between Bar 1 (downbeat entry) and Bar 2 (upbeat displacement)',
            'Warm, even wrist-driven finger vibrato on frets 3, 5, and 2 with centered intonation',
            'Cleanly performed across all 4 bars at 106 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Downbeat E5 motif closing on a singing 3rd-fret G vibrato.' },
            { bars: 'Bar 2', note: 'Displaced upbeat E5 variation closing on a 5th-fret A vibrato.' },
            { bars: 'Bars 3–4', note: 'C5–D5–G5 variation with 2nd-fret B vibrato resolving home to E.' },
          ],
        },
        zh: {
          title: '节奏变奏错位与节奏手指揉弦',
          summary: '用节奏错位把同一组和弦玩出全新律动，并在低音单音长音上施以沉稳富有歌唱性的手指揉弦。',
          theoryExplanation:
            '仅仅把 E5–G5–A5 的起拍往后错半拍（对比第 1 小节正拍 E5 与第 2 小节反拍 E5），就能瞬间诞生截然不同的 Riff 听感。在第 4 拍单音长音（3 品、5 品、2 品）上加入手腕驱动的均匀揉弦，能让重型节奏瞬间拥有灵魂。',
          mechanics: {
            frettingHand: '手腕像拧门把手一样匀速旋转，带动按弦手指将琴弦柔和下拉再回到原音高，幅度均匀切勿紧张乱抖。',
            pickingHand: '精准执行第 1、2 小节的重音错位，单音揉弦起音饱满果断。',
          },
          practiceSteps: [
            '75 BPM 下循环第 1–2 小节，细听第 2 小节反拍进入 E5 带来的新鲜感。',
            '单独练习每个单音揉弦（6 弦 3 品、6 弦 5 品、5 弦 2 品），每拍稳定摇动 2–3 次。',
            '注意揉弦音准回归原点，不要把音高拉歪。',
            '逐步提速至 106 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '只靠指尖僵硬快抖，弹出焦躁的“蚊子颤音”。',
              fix: '固定手指弯曲形态，完全交给手腕做沉稳缓慢的旋转发力。',
            },
            {
              mistake: '顺手把第 2 小节弹成和第 1 小节一模一样的节奏。',
              fix: '第 2 小节清晰口数“1（闷）AND（E5）”，把错位感放大。',
            },
          ],
          checklist: [
            '第 1 小节正拍与第 2 小节反拍错位律动对比清晰',
            '3 品、5 品、2 品单音手指揉弦温润均匀、音准稳固',
            '106 BPM 下流畅演绎全部 4 小节节奏变奏',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '正拍 E5 动机，尾音落于 6 弦 3 品 G 手指揉弦。' },
            { bars: '第 2 小节', note: '反拍错位变奏，尾音落于 6 弦 5 品 A 手指揉弦。' },
            { bars: '第 3–4 小节', note: 'C5–D5–G5 接 5 弦 2 品 B 揉弦，最终稳落低音 E。' },
          ],
        },
      },
      {
        id: 'ch03-05-way-of-metal-etude',
        type: 'etude',
        difficulty: 'Beginner',
        targetBpm: 116,
        tuning: 'E Standard',
        techniques: ['Left-Hand Muting', 'Open Power Chords', 'Upbeat Accents', 'Vibrato'],
        tracks: mkTracks(
          `:8 (0.6 2.5 2.4) (x.6 x.5) (0.6 2.5 2.4) (3.6 5.5) 0.6{pm} (5.6 7.5) :4 3.6{v} | :8 (0.6 2.5 2.4) (x.6 x.5) (0.5 2.4 2.3) (0.4 2.3 3.2) 0.5{pm} (0.5 2.4 2.3) :4 (0.6 2.5 2.4) | :8 0.6{pm} (3.6 5.5) (x.6 x.5) (5.6 7.5) 0.6{pm} (7.5 9.4) (x.5 x.4) (5.5 7.4) | :8 (3.5 5.4) (x.5 x.4) (2.5 4.4) (x.5 x.4) :4 (0.6 2.5 2.4) 3.6{v} | :8 (0.5 2.4 2.3) (x.5 x.4) (0.5 2.4 2.3) (0.4 2.3 3.2) (x.4 x.3) (0.4 2.3 3.2) (0.5 2.4 2.3) (0.4 2.3 3.2) | :8 (0.6 2.5 2.4) 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} :4 5.6{v} | :8 0.6{pm} (7.5 9.4) 0.6{pm} (5.5 7.4) 0.6{pm} (3.5 5.4) 0.6{pm} (2.5 4.4) | :4 (0.4 2.3 3.2) (0.5 2.4 2.3) :2 (0.6 2.5 2.4) |`,
          `:8 0.4 r 0.4 3.4 0.4 5.4 :4 3.4 | :8 0.4 r 0.3 0.2 0.3 0.3 :4 0.4 | :8 0.4 3.4 r 5.4 0.4 7.3 r 5.3 | :8 3.3 r 2.3 r :4 0.4 3.4 | :8 0.3 r 0.3 0.2 r 0.2 0.3 0.2 | :8 0.4 0.4 3.4 0.4 5.4 0.4 :4 5.4 | :8 0.4 7.3 0.4 5.3 0.4 3.3 0.4 2.3 | :4 0.2 0.3 :2 0.4 |`,
        ),
        en: {
          title: 'Way of Iron — Chapter 3 Rhythm Study',
          summary:
            'Fuse left-hand scratch mutes, open E5/A5/D5 chords, upbeat accents, and singing vibrato fills into an energetic 8-bar hard-rock etude.',
          theoryExplanation:
            'Way of Iron tests dynamic texture switching on the fly: you alternate percussive left-hand scratches, huge open A5/D5/E5 punches, driving offbeat riffs (Bars 3 & 7), and vocal single-note vibrato turns (Bars 1, 4, 6) into one seamless rock anthem.',
          mechanics: {
            frettingHand:
              'Keep transitions snappy between open-position power chords (E5, A5, D5), multi-finger scratch mutes, and wrist-driven vibrato notes.',
            pickingHand:
              'Switch cleanly between bouncy alternate picking on scratch/upbeat bars and bold open strums on the Bar 5 A5–D5 chorus.',
          },
          practiceSteps: [
            'Loop Bars 1–4 at 85 BPM to lock the verse’s scratch mutes, open A5–D5 punch, and Bar 3 upbeat bounce.',
            'Loop Bars 5–8 separately to nail the open A5–D5 chorus, Bar 6 vibrato, and Bar 7 offbeat descent.',
            'Play all 8 bars cleanly with the bass track before turning on Progressive BPM Ramp.',
            'Ramp cleanly from 85 to 116 BPM with high energy and zero accidental harmonics.',
          ],
          commonMistakes: [
            {
              mistake: 'Rushing out of the quarter-note vibrato fills in Bars 1, 4, and 6.',
              fix: 'Give every vibrato quarter note its full beat before snapping into the next bar’s downbeat.',
            },
            {
              mistake: 'Scratch mutes on open strings ring open pitches.',
              fix: 'Touch frets 2–4 lightly with three fingers on every "x" beat so the mute stays bone dry.',
            },
          ],
          checklist: [
            'Dry percussive scratches, open E5/A5/D5 resonance, and sharp upbeat accents all stand out clearly',
            'Warm, in-tune vibrato fills in Bars 1, 4, and 6',
            'Complete 8-bar etude played confidently twice through at 116 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Main verse hook combining scratch mutes, open A5/D5, and 3rd-fret vibrato.' },
            { bars: 'Bars 3–4', note: 'Offbeat upbeat groove climbing to E5/D5 and answering with C5–B5 scratches.' },
            { bars: 'Bars 5–6', note: 'Open A5–D5 chorus groove lifting into a singing 5th-fret A vibrato.' },
            { bars: 'Bars 7–8', note: 'Offbeat E5–D5–C5–B5 descent closing on massive open D5 → A5 → E5.' },
          ],
        },
        zh: {
          title: '钢铁之道 — 第 3 章综合节奏曲',
          summary: '将左手切音、开放 E5/A5/D5、上拍重音与手指揉弦熔铸成一首活力十足的 8 小节硬摇滚练习曲。',
          theoryExplanation:
            '《钢铁之道》考验即时音色与律动切换能力：在一气呵成的 8 小节中，你需要自如穿梭于干脆的左手切音、宏亮的开放和弦、前推上拍重音（第 3、7 小节）以及充满歌唱性的单音揉弦之间。',
          mechanics: {
            frettingHand: '在开放强力和弦（E5、A5、D5）、多指切音与手腕揉弦之间保持迅捷干净的手型切换。',
            pickingHand: '切音与上拍段落采用轻快交替拨弦，第 5 小节开放副歌则果断扫出饱满共鸣。',
          },
          practiceSteps: [
            '85 BPM 下循环第 1–4 小节，稳锁主歌切音、开放 A5–D5 与第 3 小节反拍重音。',
            '单独循环第 5–8 小节，攻克开放 A5–D5 副歌、第 6 小节揉弦与第 7 小节反拍下行。',
            '跟着伴奏贝斯完整连奏两遍确认无卡点。',
            '开启渐进变速（85 → 116 BPM）圆满通关第 3 章。',
          ],
          commonMistakes: [
            {
              mistake: '第 1、4、6 小节末尾四分揉弦赶拍，提前冲进下一小节。',
              fix: '稳稳数满揉弦整整一拍再精准落回下一小节重拍。',
            },
            {
              mistake: '开放和弦后的“x”切音不小心带出空弦余音。',
              fix: '切音瞬间左手三指迅速轻敷在 2–4 品弦面上彻底截断音高。',
            },
          ],
          checklist: [
            '干脆切音、开放 E5/A5/D5 厚重共鸣与上拍重音三大质感清晰分明',
            '第 1、4、6 小节单音揉弦圆润稳准',
            '116 BPM 下流畅充满张力地连奏全部 8 小节',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '主歌核心动机：切音、开放 A5/D5 与 3 品揉弦交织。' },
            { bars: '第 3–4 小节', note: '反拍上拍律动攀升至 E5/D5 并以切音回落。' },
            { bars: '第 5–6 小节', note: '开放 A5–D5 副歌律动推向 5 品 A 手指揉弦。' },
            { bars: '第 7–8 小节', note: '反拍 E5–D5–C5–B5 下行，以宏大开放 D5 → A5 → E5 定音。' },
          ],
        },
      },
    ],
  },
];
