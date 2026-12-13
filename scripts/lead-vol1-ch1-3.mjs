/**
 * Heavy Metal Lead Guitar — Vol. 1 (Chapters 1–3, 17 exercises, EN + zh-CN)
 * Every exercise includes Lead Guitar (primary track) + Rhythm Guitar + Electric Bass backing.
 */

const mkLeadTracks = (leadTex, rhyTex, bassTex) => [
  { name: 'Lead Guitar', instrument: 30, tex: leadTex },
  { name: 'Rhythm Guitar', instrument: 29, tex: rhyTex },
  { name: 'Electric Bass', instrument: 34, isBass: true, tex: bassTex },
];

export const LEAD_VOL1_CH1_3 = [
  // ============================ CHAPTER 1 ============================
  {
    id: 'ch01',
    number: 1,
    en: {
      title: 'Chapter 1 — Minor Pentatonic & Core Lead Techniques',
      summary:
        'Master Box-1 minor pentatonic, hammer-ons and pull-offs, full-step bends, classic rock clichés, controlled vibrato, phrasing rests, and your first lead solo study.',
      overview:
        'Chapter 1 equips you with the unmistakable voice of rock and heavy metal lead guitar. Starting from the classic Box-1 A minor pentatonic shape at the 5th fret, you will build fluid hammer-ons and pull-offs, pitch-accurate full-step bends, expressive finger vibrato, vocal phrasing with rests and slides, and fuse them into an 8-bar multi-track solo study.',
      keyConcepts: [
        'Memorize Box-1 A minor pentatonic (5–8, 5–7, 5–7, 5–7, 5–8, 5–8) with crisp alternate picking.',
        'Deliver smooth hammer-ons, pull-offs, and two-fret whole-step bends supported by multi-finger wrist rotation.',
        'Add singing finger vibrato and deliberate rests so lead lines breathe like a vocalist rather than running endlessly.',
        'Connect slides, palm-muted lead accents, and rhythmic motifs into your first full band solo study.',
      ],
    },
    zh: {
      title: '第 1 章 — 小调五声音阶与核心主奏技巧',
      summary:
        '掌握第一把位小调五声音阶、击勾弦连奏、全音推弦、经典摇滚套句、可控揉弦、留白分句与首支多轨独奏实战曲。',
      overview:
        '第 1 章为你塑造地道的摇滚与重金属主奏吉他之声。从第 5 品经典第一把位 A 小调五声音阶出发，你将系统训练流畅的击勾弦、音准精准的全音推弦、歌唱般的手指揉弦与富有呼吸感的休止分句，并在章末 8 小节多轨伴奏独奏曲中完成首次完整 Solo 实战。',
      keyConcepts: [
        '以清晰的交替拨弦熟记第 5 品 A 小调五声音阶第一把位（5–8、5–7、5–7、5–7、5–8、5–8）。',
        '用多指合力与手腕旋转完成音准精准的击勾弦连奏与两品全音推弦。',
        '善用稳定揉弦与刻意留白休止，让主奏旋律像人声一样有呼吸、有情绪。',
        '结合滑音、闷音重音与节奏动机，在完整节奏+贝斯伴奏上奏出你的第一段金属 Solo。',
      ],
    },
    exercises: [
      {
        id: 'ch01-01-minor-pentatonic-box1',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 96,
        tuning: 'E Standard',
        techniques: ['Minor Pentatonic', 'Box 1', 'Alternate Picking'],
        tracks: mkLeadTracks(
          `:8 5.6 8.6 5.5 7.5 5.4 7.4 5.3 7.3 | :8 5.2 8.2 5.1 8.1 5.1 8.2 5.2 7.3 | :8 5.3 7.4 5.4 7.5 5.5 8.6 :4 5.6 | :8 5.4 7.4 5.3 7.3 5.2 8.2 :4 5.1{v} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (5.6 7.5) | :2 (3.6 5.5) (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 5.4 | :2 3.4 5.4 |`,
        ),
        en: {
          title: 'A Minor Pentatonic Box 1 (5th Position)',
          summary:
            'Ascend and descend the essential 5th-fret A minor pentatonic box with strict alternate picking and clean root-note awareness.',
          theoryExplanation:
            'Box 1 of the A minor pentatonic scale holds five notes (A–C–D–E–G) arranged with exactly two notes per string across all six strings. Knowing where the three root notes live—6th string fret 5, 4th string fret 7, and 1st string fret 5—gives you instant home bases for landing memorable solo phrases.',
          mechanics: {
            frettingHand:
              'Assign index to fret 5, ring finger to fret 7, and pinky to fret 8; keep fingers curved and close to the fretboard for effortless vertical travel.',
            pickingHand:
              'Use strict alternate picking (down on downbeats, up on "&") with tiny wrist strokes and light palm resting near the bridge to quiet unused low strings.',
          },
          practiceSteps: [
            'Play Bars 1–3 slowly at 68 BPM while visualizing the three A root locations (6th-5, 4th-7, 1st-5).',
            'Keep your pinky firmly arched on fret 8 (strings 6, 2, and 1) rather than substituting your ring finger.',
            'In Bar 4, climb the upper four strings and hold the high A root (1st string fret 5) with subtle vibrato.',
            'Ramp smoothly from 68 BPM up to 96 BPM with crisp, even note spacing.',
          ],
          commonMistakes: [
            {
              mistake: 'Avoiding the pinky on fret 8 and stretching the ring finger clumsily instead.',
              fix: 'Commit early to pinky = fret 8 so your hand remains balanced for fast runs later in the book.',
            },
            {
              mistake: 'Letting the previous string ring after crossing to the next string.',
              fix: 'Slide your right palm gently downward as you ascend strings 6 → 1 to damp lower strings passively.',
            },
          ],
          checklist: [
            'Consistent finger assignment (index=5, ring=7, pinky=8) across all 6 strings',
            'Strict down-up alternate picking with zero accidental string noise',
            'Clean execution across all 4 bars at 96 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Full Box-1 ascent from low A (5.6) to high C (8.1) and initial turn downward.' },
            { bars: 'Bar 3', note: 'Complete descent resolving squarely onto the 6th-string A root.' },
            { bars: 'Bar 4', note: 'Upper-register climb landing with vibrato on the high A root (5.1).' },
          ],
        },
        zh: {
          title: 'A 小调五声音阶第一把位（第 5 品）',
          summary: '以严格交替拨弦熟练上下行第 5 品 A 小调五声音阶核心把位，并建立清晰的根音坐标感。',
          theoryExplanation:
            'A 小调五声音阶（A–C–D–E–G）第一把位每根弦恰好分布两个音，是摇滚与金属 Solo 最核心的指板地图。牢记其中三个根音 A 的位置——6 弦 5 品、4 弦 7 品与 1 弦 5 品，能让你在即兴与演奏时随时找到稳定的落脚点。',
          mechanics: {
            frettingHand: '食指守 5 品、无名指按 7 品、小指按 8 品；各指自然弯曲贴近指板，减少跨弦多余动作。',
            pickingHand: '严格交替拨弦（正拍下拨、反拍上拨），小幅手腕发力，掌缘轻贴琴桥逐弦护住已弹过的低音弦。',
          },
          practiceSteps: [
            '在 68 BPM 下慢练第 1–3 小节，脑海中同步点亮三个 A 根音坐标（6 弦 5 品、4 弦 7 品、1 弦 5 品）。',
            '在 6、2、1 弦的 8 品坚持使用小指立起按弦，不要偷懒用无名指硬扯。',
            '第 4 小节攀升至高音 1 弦 5 品根音 A，并辅以平稳柔和的揉弦收尾。',
            '确认颗颗清晰无杂音后，用渐进变速从 68 BPM 提速至 96 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '嫌小指无力而用无名指跨去按 8 品，导致手型扭曲失去速度上限。',
              fix: '从第一课起就坚持小指负责 8 品，为后续速弹与连奏打下科学手型基础。',
            },
            {
              mistake: '上行换弦时前一根低音弦继续嗡鸣串音。',
              fix: '随上行同步将右手掌缘向下微移，自然阻尼低音弦余音。',
            },
          ],
          checklist: [
            '6 根弦全程保持标准指法分工（食指 5、无名指 7、小指 8）',
            '严格下上交替拨弦，跨弦无多余空弦杂音',
            '96 BPM 下 4 小节音阶颗粒均匀流畅',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '由低音 A（6 弦 5 品）完整上行至高音 C（1 弦 8 品）并折返。' },
            { bars: '第 3 小节', note: '下行稳健落回 6 弦 5 品根音 A。' },
            { bars: '第 4 小节', note: '中高音弦攀升并在 1 弦 5 品根音加上揉弦收束。' },
          ],
        },
      },
      {
        id: 'ch01-02-lead-hammer-ons-pull-offs',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 100,
        tuning: 'E Standard',
        techniques: ['Hammer-On', 'Pull-Off', 'Legato'],
        tracks: mkLeadTracks(
          `:8 5.3{h} 7.3 5.2{h} 8.2 5.1{h} 8.1 8.1{h} 5.1 | :8 8.2{h} 5.2 7.3{h} 5.3 7.4{h} 5.4 :4 7.4{v} | :8 5.3{h} 7.3 5.2 8.2{h} 5.2 7.3{h} 5.3 7.4 | :8 5.3{h} 7.3 5.3 7.4{h} 5.4 :4 7.4{v} r |`,
          `:2 (5.6 7.5) (5.6 7.5) | :2 (3.6 5.5) (5.6 7.5) | :2 (1.6 3.5) (3.6 5.5) | :2 (5.6 7.5) (5.6 7.5) |`,
          `:2 5.4 5.4 | :2 3.4 5.4 | :2 1.4 3.4 | :2 5.4 5.4 |`,
        ),
        en: {
          title: 'Pentatonic Hammer-Ons & Pull-Offs',
          summary:
            'Build fluid, singing lead lines by chaining crisp Box-1 hammer-ons and snap pull-offs across the top four strings.',
          theoryExplanation:
            'Legato (hammer-ons and pull-offs) softens the sharp pick attack into a vocal, liquid tone that lets lead guitarists glide effortlessly through fast pentatonic figures. Equalizing the volume between your picked first note and unpicked second note is the hallmark of a pro lead touch.',
          mechanics: {
            frettingHand:
              'Keep your index finger anchored at fret 5 before executing pull-offs (8p5 and 7p5); pull slightly downward across the string so your pinky and ring finger pluck the string with authority.',
            pickingHand:
              'Pick only the first note of each slurred pair cleanly; hover relaxed over the strings without extra tension.',
          },
          practiceSteps: [
            'Practice Bar 1 ascending hammer-ons (5h7 on G, 5h8 on B, 5h8 on high E) at 70 BPM focusing on pinky accuracy at fret 8.',
            'In Bar 2, pre-anchor your index finger on fret 5 BEFORE picking fret 8 so the pull-off snaps cleanly onto a firmly fretted note.',
            'In Bars 3–4, combine legato pairs with single picked notes into a melodic phrase ending on the 4th-string A root (7.4).',
            'Ramp from 70 BPM to 100 BPM until every slurred note matches picked volume.',
          ],
          commonMistakes: [
            {
              mistake: 'Weak pinky hammer-ons/pull-offs on 5h8 and 8p5.',
              fix: 'Curl the pinky slightly and strike squarely with the tip right behind the 8th fret wire.',
            },
            {
              mistake: 'Accidentally bending the string sharp during downward pull-offs.',
              fix: 'Anchor the index finger firmly at fret 5 and snap off the string in one quick micro-motion without dragging it sideways.',
            },
          ],
          checklist: [
            'Pinky 5h8 hammer-ons and 8p5 pull-offs ring at full volume',
            'Every legato pair sits strictly in even eighth-note rhythm',
            'Clean vibrato resolution on the 4th-string A root (7.4) at 100 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Systematic ascending hammer-ons and descending pull-offs across strings 3–1.' },
            { bars: 'Bars 3–4', note: 'Melodic pentatonic legato motif resolving smoothly to the A root.' },
          ],
        },
        zh: {
          title: '五声音阶击弦与勾弦连奏',
          summary: '在高音四根弦上串联干脆利落的五声音阶击弦与勾弦，打造丝滑歌唱般的主奏线条。',
          theoryExplanation:
            '击勾弦连奏（Legato）能够柔化拨片敲击感，赋予主奏吉他流畅如人声般的流动性。让未拨弦的第二个音拥有与拨弦音同等的音量与饱满度，是职业主奏手的重要标志。',
          mechanics: {
            frettingHand: '做 8p5、7p5 勾弦前食指务必提前稳按在 5 品；小指与无名指略微向下方轻勾拨弦，发力干脆利落。',
            pickingHand: '每组连奏只清晰拨响第一个音，右手保持松弛贴近琴弦，切忌僵硬蓄力。',
          },
          practiceSteps: [
            '在 70 BPM 下精练第 1 小节上行击弦（G 弦 5h7、B 弦 5h8、E 弦 5h8），重点强化小指 8 品精准落点。',
            '第 2 小节勾弦前先让食指牢牢按好 5 品，再果断向下勾响 8p5 与 7p5。',
            '第 3–4 小节将击勾弦与拨弦音编织成歌唱乐句，稳健收束于 4 弦 7 品根音 A。',
            '逐步提速至 100 BPM，监听每个连奏音是否与拨弦音等响均匀。',
          ],
          commonMistakes: [
            {
              mistake: '小指做 5h8 击弦或 8p5 勾弦时声音发虚偏小。',
              fix: '微曲小指立起指尖，垂直果断砸在 8 品品丝后缘。',
            },
            {
              mistake: '向下勾弦拉扯过度把音拉高跑调。',
              fix: '食指稳稳钉住 5 品，勾弦手指用极短促的轻拨动作瞬间离弦。',
            },
          ],
          checklist: [
            '小指 5h8 击弦与 8p5 勾弦饱满响亮',
            '每组连奏严格契合均匀的八分音符节拍',
            '100 BPM 下流畅落回 4 弦 7 品 A 根音并辅以柔和揉弦',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '高音 3–1 弦系统化上行击弦与下行勾弦训练。' },
            { bars: '第 3–4 小节', note: '融入实音乐句的五声连奏动机收束于根音 A。' },
          ],
        },
      },
      {
        id: 'ch01-03-full-step-bends',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 92,
        tuning: 'E Standard',
        techniques: ['Full-Step Bend', 'Bend & Release', 'Intonation'],
        tracks: mkLeadTracks(
          `:4 7.3{b (0 4)} 7.3{b (0 4)} :8 5.2 5.1 :4 8.2{v} | :4 8.2{b (0 4)} 8.2{b (0 4)} :8 8.1 5.1 :4 8.1{b (0 4)} | :4 7.3{b (0 4 0)} :8 5.3 7.4 :4 7.3{b (0 4)} 5.2 | :4 8.2{b (0 4 0)} :8 5.2 7.3 :2 5.3{v} |`,
          `:2 (5.6 7.5) (5.6 7.5) | :2 (3.6 5.5) (1.6 3.5) | :2 (5.6 7.5) (3.6 5.5) | :2 (5.6 7.5) (5.6 7.5) |`,
          `:2 5.4 5.4 | :2 3.4 1.4 | :2 5.4 3.4 | :2 5.4 5.4 |`,
        ),
        en: {
          title: 'Pitch-Accurate Full-Step (2-Fret) Bends',
          summary:
            'Nail the three cornerstone rock guitar bends—G-string fret 7, B-string fret 8, and high-E fret 8—both ascending and with controlled bend-and-release.',
          theoryExplanation:
            'Nothing screams rock guitar faster than an in-tune full-step (two-fret) bend—and nothing breaks a solo faster than a flat bend. Bending G-string fret 7 (D) up to E, B-string fret 8 (G) up to A, and E-string fret 8 (C) up to D puts the most dramatic notes in A minor right under your ring finger.',
          mechanics: {
            frettingHand:
              'Never bend with one finger alone! Anchor your thumb over the top edge of the neck as a fulcrum, stack index + middle behind your ring finger on the same string, and rotate your forearm like turning a doorknob.',
            pickingHand:
              'Lightly touch the neighboring lower string with the side of your pick or thumb edge so adjacent strings never twang as you push across them.',
          },
          practiceSteps: [
            'Play the unbent reference note first (G-string fret 9, B-string fret 10, high-E fret 10), then bend two frets lower until the pitch matches identically.',
            'Practice Bar 1 at 65 BPM: bend G-string fret 7 up a full step, silence it briefly at the peak before striking it again or releasing.',
            'In Bars 3–4, control the bend-and-release `{b (0 4 0)}` smoothly on the way down without letting the string snap back uncontrollably.',
            'Bring all 4 bars up to 92 BPM with rock-solid intonation on every peak.',
          ],
          commonMistakes: [
            {
              mistake: 'Pushing only with finger muscles instead of rotating the wrist/forearm, resulting in flat pitch and sore fingertips.',
              fix: 'Hook your thumb over the neck and twist your wrist smoothly upward—let leverage do the heavy lifting.',
            },
            {
              mistake: 'Hearing the adjacent D or G string pop noisily when releasing a bend.',
              fix: 'Let the tip of your index finger lightly touch the adjacent lower string to keep it completely muted during the push and release.',
            },
          ],
          checklist: [
            'G-7 (D→E), B-8 (G→A), and E-8 (C→D) full-step bends lock cleanly onto exact target pitch',
            'Multi-finger support + wrist rotation used on every bend with zero adjacent string bleed',
            'Smooth controlled bend-and-release phrasing in Bars 3–4 at 92 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'G-string fret 7 full-step bends answered by Box-1 upper notes.' },
            { bars: 'Bar 2', note: 'B-string fret 8 and high-E fret 8 screaming full-step peaks.' },
            { bars: 'Bars 3–4', note: 'Controlled bend-and-release arcs resolving gracefully into Box-1 vibrato.' },
          ],
        },
        zh: {
          title: '精准两品全音推弦（推起与还原）',
          summary: '攻克摇滚主奏三大黄金全音推弦点——G 弦 7 品、B 弦 8 品与 1 弦 8 品，并掌握顺滑的推弦还原控制。',
          theoryExplanation:
            '音准到位的全音（两品）推弦是摇滚吉他的灵魂标志，而推不到位跑调则会瞬间毁掉整段 Solo。将 G 弦 7 品（D→E）、B 弦 8 品（G→A）与 1 弦 8 品（C→D）精准推高两品，能把 A 小调最具爆发力的情感高音尽收指下。',
          mechanics: {
            frettingHand: '切忌单指蛮推！拇指轻扣琴颈上缘作杠杆支点，食指与中指紧贴无名指后方在同一根弦上三指并力，借助前臂/手腕旋拧向上推弦。',
            pickingHand: '拨片边缘或右手掌侧轻护上方邻弦，避免推弦横推经过邻弦时带出杂音。',
          },
          practiceSteps: [
            '先直接弹响目标参照音（G 弦 9 品、B 弦 10 品、1 弦 10 品），再从低两品处推至完全同音高。',
            '在 65 BPM 下打磨第 1 小节 G 弦 7 品全音推弦，到达顶点稳住音高，再衔接后续音符。',
            '第 3–4 小节练习推起并可控回落还原（Bend & Release），回落过程保持均匀张力不任由琴弦弹回。',
            '确保每次推弦音准丝毫不差后，逐步提速至 92 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '只靠手指伸直硬顶，不仅指尖剧痛而且音准偏低。',
              fix: '拇指上扣琴颈边缘形成支点，用拧门把手般的手腕旋转发力轻松推满两品。',
            },
            {
              mistake: '推弦回落时碰到上方相邻琴弦发出刺耳弹响。',
              fix: '用助推的食指指尖微微抵住上方邻弦将其全程静音。',
            },
          ],
          checklist: [
            'G 弦 7 品、B 弦 8 品、1 弦 8 品全音推弦音准完全精准',
            '全程三指并力+手腕杠杆发力，无邻弦串音',
            '92 BPM 下第 3–4 小节推起与还原如人声般顺滑可控',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: 'G 弦 7 品全音推弦接高把位呼应乐句。' },
            { bars: '第 2 小节', note: 'B 弦 8 品与 1 弦 8 品高音飙升推弦。' },
            { bars: '第 3–4 小节', note: '细腻的推弦还原弧线收束于五声揉弦。' },
          ],
        },
      },
      {
        id: 'ch01-04-rock-cliches-and-vibrato',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 100,
        tuning: 'E Standard',
        techniques: ['Rock Clichés', 'Vibrato', 'Full-Step Bend'],
        tracks: mkLeadTracks(
          `:8 7.3{b (0 4)} 5.2 5.1 7.3{b (0 4)} 5.2 5.1 :4 8.2{v} | :8 7.3{b (0 4)} 5.2 8.2{h} 5.2 7.3{b (0 4)} 5.2 :4 5.1{v} | :8 8.2{b (0 4)} 8.1 5.1 8.2{h} 5.2 :4 7.3{v} 5.3 | :8 7.4 5.3 7.3{b (0 4)} 5.2 :2 8.2{b (0 4)} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :2 (3.6 5.5) (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :2 3.4 5.4 |`,
        ),
        en: {
          title: 'Classic Rock Lead Clichés & Singing Vibrato',
          summary:
            'Internalize timeless Chuck Berry / hard-rock pentatonic bend clichés and finish every phrase with wide, even finger vibrato.',
          theoryExplanation:
            'Classic rock and metal lead vocabulary shares iconic repeating shapes—most famously bending G-string fret 7 up a full step and rolling your index finger cleanly across B-string fret 5 and high-E fret 5. Finishing each phrase with rhythmic wrist vibrato turns simple notes into a signature personal voice.',
          mechanics: {
            frettingHand:
              'Roll your index finger slightly from the B string to the high E string on the 5–5 double-stop so the two notes separate crisply rather than blurring together; for vibrato, pivot from your thumb knuckle in even, unhurried pitch waves.',
            pickingHand:
              'Use crisp down-up-down (or down-down-up) strokes through the bend → 5.2 → 5.1 three-note cycle so the rhythm locks tightly to the groove.',
          },
          practiceSteps: [
            'Loop Bar 1 at 70 BPM, separating the 5.2 and 5.1 notes cleanly by rolling your index finger pad rather than barring them flat.',
            'On every sustained note with vibrato (`8.2{v}`, `5.1{v}`, `7.3{v}`), let the straight pitch ring briefly before oscillating in steady waves.',
            'Practice Bar 2’s classic pull-off turnaround (7b9 → 5.2 → 8p5) until it rolls effortlessly.',
            'Ramp smoothly to 100 BPM and savor the sustained B-string bend climax at the end of Bar 4.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing erratic, nervous "mosquito vibrato" that wobbles wildly sharp and out of time.',
              fix: 'Slow your vibrato pulse down to match eighth notes or triplets, pulling cleanly downward and returning accurately to center pitch.',
            },
            {
              mistake: 'Letting the bent G-string note bleed over the 5.2 and 5.1 notes.',
              fix: 'Mute the G string with your pick hand or index fingertip the instant you land on B-string fret 5.',
            },
          ],
          checklist: [
            'G-7 bend → B-5 → E-5 classic cliché plays cleanly with zero string bleed',
            'Finger vibrato sounds controlled, even, and musical rather than hurried',
            'All 4 bars groove cleanly over the Am–G–F–G–Am backing at 100 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Signature 3-note rock bend cliché (7b9 → 5.2 → 5.1) ending on vibrato G (8.2).' },
            { bars: 'Bar 2', note: 'Bend-to-pull-off cliché resolving brightly onto high A (5.1).' },
            { bars: 'Bars 3–4', note: 'High-register cliché descending and launching into a sustained B-8 full-step bend.' },
          ],
        },
        zh: {
          title: '经典摇滚主奏套句与歌唱般揉弦',
          summary: '掌握摇滚与金属史上最经典的五声推弦套句，并在每句落音上注入沉稳宽广的手指揉弦。',
          theoryExplanation:
            '摇滚与重金属独奏中有一批百听不厌的标志性乐汇——其中最经典莫过于 G 弦 7 品全音推弦后，食指迅速滚指衔接 B 弦 5 品与 1 弦 5 品。在每段乐句的收尾长音施以有节奏的手腕揉弦，即可让简单音符焕发出极具辨识度的个人音色。',
          mechanics: {
            frettingHand: 'B 弦 5 品到 1 弦 5 品采用食指滚指分离发音，避免两弦糊成和弦；揉弦以拇指关节为支点做均匀舒展的周期性拉回，避免急促颤抖。',
            pickingHand: '三音套句（推弦 → 5.2 → 5.1）保持轻快连贯的下-上-下或交替拨弦，死死锁住节拍器。',
          },
          practiceSteps: [
            '在 70 BPM 下循环精练第 1 小节，专注食指滚指将 5.2 与 5.1 颗粒分明地分开。',
            '每逢带揉弦长音（8.2、5.1、7.3），先让纯净原音稳住半瞬，再引入均匀从容的波动。',
            '打磨第 2 小节的推弦接勾弦套句（7b9 → 5.2 → 8p5），做到顺滑流畅。',
            '提速至 100 BPM，并在第 4 小节结尾饱满推满 B 弦 8 品高潮长音。',
          ],
          commonMistakes: [
            {
              mistake: '揉弦像受惊般高频抖动（“蚊子颤音”），既没节奏感又偏高跑调。',
              fix: '放慢揉弦频率与八分或三连音拍子呼应，每次下拉后都精准回到原音中心线。',
            },
            {
              mistake: 'G 弦推弦余音盖住了随后的 5.2 与 5.1。',
              fix: '食指落向 5.2 瞬间用指尖微触 G 弦止音，确保套句干净透亮。',
            },
          ],
          checklist: [
            'G-7 推弦 → B-5 → E-5 经典三音套句颗粒分明无粘连',
            '每个收尾长音的揉弦均匀宽广、音准稳健',
            '100 BPM 下 4 小节套句与和声伴奏默契律动',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '标志性摇滚三音推弦套句（7b9→5.2→5.1）落于揉弦 G。' },
            { bars: '第 2 小节', note: '推弦接 8p5 勾弦经典套句明亮收束于高音 A。' },
            { bars: '第 3–4 小节', note: '高把位呼应套句铺垫并推向 B 弦 8 品长音高潮。' },
          ],
        },
      },
      {
        id: 'ch01-05-phrasing-rests-and-accents',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 102,
        tuning: 'E Standard',
        techniques: ['Phrasing', 'Slides', 'Rests', 'Palm Muting'],
        tracks: mkLeadTracks(
          `:8 5.4{pm} 7.4{pm} 5.3{sl} 7.3 :4 7.3{v} r | :8 r 8.2 7.3 5.3 :4 7.4{v} r | :8 5.3{sl} 7.3 5.2 8.2 :4 8.2{sl} 10.2 :4 10.2{v} | :8 8.2{sl} 5.2 7.3 5.3 :4 7.4{v} r |`,
          `:8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (3.6 5.5) 5.6{pm} | :8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (1.6 3.5) (3.6 5.5) | :8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (3.6 5.5) 5.6{pm} | :8 (1.6 3.5) 1.6{pm} (3.6 5.5) 3.6{pm} :2 (5.6 7.5) |`,
          `:8 5.4 5.4 5.4 5.4 5.4 5.4 3.4 5.4 | :8 5.4 5.4 5.4 5.4 5.4 5.4 1.4 3.4 | :8 5.4 5.4 5.4 5.4 5.4 5.4 3.4 5.4 | :8 1.4 1.4 3.4 3.4 :2 5.4 |`,
        ),
        en: {
          title: 'Rests, Slides & Lead Phrasing Dynamics',
          summary:
            'Shape memorable lead sentences by pairing palm-muted pickups, expressive slides, sustained vibrato, and intentional silent rests.',
          theoryExplanation:
            'Beginner soloists often play nonstop strings of notes; veteran guitarists use silence as their sharpest expressive tool. Leaving deliberate rests at the end of Bars 1, 2, and 4—and launching Bar 2 on the "&" of beat 1—lets each melodic motif breathe and land with dramatic weight.',
          mechanics: {
            frettingHand:
              'Maintain steady fingertip pressure throughout every slide (`5.3{sl} 7.3`, `8.2{sl} 10.2`, `8.2{sl} 5.2`) so the pitch glides seamlessly without dying out halfway.',
            pickingHand:
              'Mute the first two pickup notes in Bar 1 (`5.4{pm} 7.4{pm}`) lightly at the bridge, then open up dynamically into the ringing slide and silence rests cleanly with your palm.',
          },
          practiceSteps: [
            'Listen to how the rhythm guitar fills the empty beat-4 rests in Bars 1 and 2—treat your solo like a conversation with the band.',
            'Practice Bar 2’s upbeat entry (`:8 r 8.2`) at 72 BPM so you enter confidently on the "&" of beat 1 instead of beat 1.',
            'In Bar 3, glide cleanly from B-string fret 8 up to the A root at fret 10 and hold steady vibrato.',
            'Ramp smoothly to 102 BPM focusing on dynamic storytelling rather than raw speed.',
          ],
          commonMistakes: [
            {
              mistake: 'Letting notes ring right through the quarter-note rests on beat 4.',
              fix: 'Drop both your fretting hand (light release) and picking palm onto the strings right on beat 4 for total silence.',
            },
            {
              mistake: 'Overshooting the 8 → 10 slide on the B string in Bar 3.',
              fix: 'Keep your eyes locked directly on fret 10 before you even begin sliding—your finger will stop automatically where your eyes look.',
            },
          ],
          checklist: [
            'Clear dynamic contrast between palm-muted pickup notes and singing slides',
            'Beat-4 rests and Bar 2 beat-1 upbeat entry execute with crisp rhythmic poise',
            'Accurate 8→10 and 8→5 slides in Bars 3–4 at 102 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Call phrase with muted pickup + slide, answered by an upbeat entry after a crisp rest.' },
            { bars: 'Bars 3–4', note: 'Climactic slide up to the B-10 A root and smooth downward slide home to 7.4.' },
          ],
        },
        zh: {
          title: '休止留白、滑音与主奏乐句呼吸',
          summary: '将微闷音起句、歌唱滑音、饱满揉弦与刻意休止结合，学会像歌手一样组织主奏乐句。',
          theoryExplanation:
            '初学者常犯的错是从头到尾塞满音符，而大师深知“留白”才是最锐利的表现手段。在第 1、2、4 小节尾拍果断留出休止，并在第 2 小节第 1 拍反拍切入，能让每句旋律像与乐队对话般极具戏剧张力。',
          mechanics: {
            frettingHand: '滑音（5→7、8→10、8→5）全程保持均匀按弦压力，避免滑到半途断音，同时眼睛提前盯死目标品位。',
            pickingHand: '第 1 小节开头两音轻贴琴桥做微闷音起势，随即完全放开迎接滑音；每逢休止符立刻掌心止音归零。',
          },
          practiceSteps: [
            '在 72 BPM 下聆听节奏吉他是如何填补你第 4 拍留白空间的，感受独奏与伴奏的呼应。',
            '重点练熟第 2 小节反拍起句（先空半拍再切入 8.2），摆脱永远从第 1 拍起奏的习惯。',
            '第 3 小节从 B 弦 8 品果断滑至 10 品 A 根音并施加从容揉弦。',
            '逐步提速至 102 BPM，把注意力放在讲故事般的强弱起伏而非单纯快慢。',
          ],
          commonMistakes: [
            {
              mistake: '第 4 拍休止符没有真正静音，余音继续拖泥带水。',
              fix: '第 4 拍正拍瞬间左手微松、右手掌心轻盖，做出彻底干脆的休止断口。',
            },
            {
              mistake: '第 3 小节 8→10 滑音刹不住车冲过 10 品。',
              fix: '起滑前眼神提前锁定 10 品位置，手指自然精准停靠。',
            },
          ],
          checklist: [
            '微闷音起句与明亮滑音间强弱反差鲜明',
            '第 4 拍休止干净利落，第 2 小节反拍切入精准自然',
            '102 BPM 下第 3–4 小节 8→10 与 8→5 滑音零偏位',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '闷音起句+滑音呼唤，留白后以反拍答句回应。' },
            { bars: '第 3–4 小节', note: '高潮滑上 B 弦 10 品根音 A，再顺滑下行落回 4 弦 7 品。' },
          ],
        },
      },
      {
        id: 'ch01-06-ch01-solo-study',
        type: 'etude',
        difficulty: 'Beginner',
        targetBpm: 104,
        tuning: 'E Standard',
        techniques: ['Minor Pentatonic', 'Full-Step Bend', 'Vibrato', 'Legato', 'Solo Etude'],
        tracks: mkLeadTracks(
          `:8 5.4{pm} 7.4{pm} 5.3{sl} 7.3 :4 7.3{v} r | :8 5.3{h} 7.3 5.2 8.2 :4 7.3{b (0 4)} 5.2 | :8 7.3{b (0 4)} 5.2 5.1 7.3{b (0 4)} 5.2 5.1 :4 8.2{v} | :8 8.2{h} 5.2 7.3{h} 5.3 :4 7.4{v} r | :8 r 5.3 7.3 5.2 :4 8.2{b (0 4)} 8.2{b (0 4)} | :8 8.1 5.1 8.2{h} 5.2 7.3{h} 5.3 :4 7.4{v} | :8 5.3{h} 7.3 5.2{h} 8.2 5.1{h} 8.1 :4 8.1{b (0 4)} | :4 8.1{b (0 4 0)} :8 5.1 8.2 :2 10.2{v} |`,
          `:8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) 3.6{pm} | :8 (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} | :8 (0.6 2.5) 0.6{pm} 0.6{pm} (0.6 2.5) :2 (0.6 2.5) | :8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) 3.6{pm} | :8 (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) | :1 (5.6 7.5) |`,
          `:8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 3.4 3.4 3.4 3.4 3.4 3.4 3.4 3.4 | :8 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 | :8 0.4 0.4 0.4 0.4 :2 0.4 | :8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 3.4 3.4 3.4 3.4 3.4 3.4 3.4 3.4 | :8 1.4 1.4 1.4 1.4 3.4 3.4 3.4 3.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Chapter 1 Solo Study: Midnight Spark',
          summary:
            'Perform a complete 8-bar A-minor heavy metal solo uniting Box-1 pentatonic phrasing, legato, rock bend clichés, rests, and a soaring high-register finish over Rhythm Guitar + Electric Bass.',
          theoryExplanation:
            'Built over the classic heavy metal descending chord progression Am → G → F → E, this 8-bar study follows a real solo arc: Bars 1–2 open low and melodic, Bars 3–4 fire classic rock bend clichés and breathe on beat 4, Bars 5–6 lift into screaming B-string bends, and Bars 7–8 climb via hammer-ons to a high-E bend climax resolving on the 10th-fret A root.',
          mechanics: {
            frettingHand:
              'Stay anchored in 5th-position Box 1 throughout Bars 1–7, then glide smoothly up to fret 10 on the B string for the triumphant final vibrato in Bar 8.',
            pickingHand:
              'Balance crisp picking on bends and clichés with relaxed restraint on legato bars; try switching tracks in the Mixer to hear the Rhythm Guitar and Bass backing too!',
          },
          practiceSteps: [
            'Learn Bars 1–4 first at 76 BPM using A–B loop, making sure Bar 3’s classic rock bend cliché locks tightly over the F5 backing.',
            'Isolate Bars 5–8 at 76 BPM, focusing on pitch accuracy on both B-8 and high-E 8 full-step bends.',
            'Chain all 8 bars together and listen to how your lead phrasing builds energy from Bar 1 to Bar 8.',
            'Ramp smoothly from 76 BPM to 104 BPM—try muting the Lead track in the Mixer once memorized to jam live over the backing band!',
          ],
          commonMistakes: [
            {
              mistake: 'Playing Bar 1 at full maximum intensity, leaving no emotional room to climb in Bars 7–8.',
              fix: 'Start warm and controlled in Bars 1–2, then dig in progressively harder on Bars 5–8.',
            },
            {
              mistake: 'Rushing the hammer-on climb in Bar 7 and arriving early at the high-E bend.',
              fix: 'Keep each 5h7 / 5h8 pair strictly in eighth-note time so beat 4’s bend explodes right on the beat.',
            },
          ],
          checklist: [
            'Every full-step bend (G-7, B-8, E-8) hits exact pitch with clean muting',
            'Deliberate rests in Bars 1, 4, and 5 give the solo clear vocal breathing room',
            'Full 8-bar solo flows effortlessly over Rhythm + Bass at 104 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Melodic opening with muted pickup, slide, legato, and G-7 bend.' },
            { bars: 'Bars 3–4', note: 'Classic rock bend clichés cascading via pull-offs to a clean rest.' },
            { bars: 'Bars 5–6', note: 'Upbeat re-entry launching twin B-string bends and descending legato.' },
            { bars: 'Bars 7–8', note: 'Ascending hammer-on surge into high-E bend-and-release climax onto B-10 A.' },
          ],
        },
        zh: {
          title: '第 1 章独奏练习曲：午夜火花',
          summary: '在完整节奏吉他与电贝斯伴奏之上，演奏融合第一把位五声分句、连奏、摇滚套句与高音推弦高潮的 8 小节 A 小调金属独奏。',
          theoryExplanation:
            '建立在经典重金属下行进行 Am → G → F → E 之上，这首 8 小节独奏遵循真实演出的情绪曲线：第 1–2 小节沉稳铺垫，第 3–4 小节甩出经典推弦套句并留白呼吸，第 5–6 小节推升至高亢 B 弦双推弦，第 7–8 小节以击弦爬升引爆 1 弦高音推弦并华丽收束于 B 弦 10 品根音 A。',
          mechanics: {
            frettingHand: '前 7 小节稳守第 5 品第一把位，第 8 小节结尾顺势滑上 B 弦 10 品释放宽广收尾揉弦。',
            pickingHand: '推弦与套句触弦果断有力，连奏段落保持松弛；你还可在混音器里切换轨道听辨节奏与贝斯伴奏！',
          },
          practiceSteps: [
            '先在 76 BPM 下用 A–B 循环练熟第 1–4 小节，确保第 3 小节经典推弦套句与 F5 伴奏严密契合。',
            '单独精练第 5–8 小节，校准 B 弦 8 品与 1 弦 8 品全音推弦的准确音高。',
            '串联全部 8 小节，用心塑造从第 1 小节到第 8 小节层层递进的情绪曲线。',
            '从 76 BPM 渐进加速至 104 BPM——熟练后试试在混音器静音主奏轨，直接跟着节奏与贝斯现场即兴合奏！',
          ],
          commonMistakes: [
            {
              mistake: '第 1 小节就使出全部蛮力，导致后半段推到高潮时缺乏层次变化。',
              fix: '前 2 小节控制音量温暖铺陈，第 5–8 小节逐级加强拨弦动态与推弦张力。',
            },
            {
              mistake: '第 7 小节击弦爬升越弹越快，提前撞上第 4 拍高音推弦。',
              fix: '每组 5h7 / 5h8 严格卡准八分拍点，让第 4 拍 1 弦推弦准时炸裂。',
            },
          ],
          checklist: [
            'G-7、B-8、E-8 所有全音推弦音准精确且无邻弦杂音',
            '第 1、4、5 小节休止留白清晰自然，分句富有歌唱感',
            '104 BPM 下与节奏吉他+贝斯流畅完成全部 8 小节独奏',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '微闷音起句接滑音、连奏与 G 弦全音推弦铺垫主题。' },
            { bars: '第 3–4 小节', note: '经典摇滚推弦套句接下行勾弦并干脆休止呼吸。' },
            { bars: '第 5–6 小节', note: '反拍切入推响 B 弦双全音推弦并流畅下行。' },
            { bars: '第 7–8 小节', note: '击弦疾速攀升引爆 1 弦推弦还原，落定 B 弦 10 品根音 A。' },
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
      title: 'Chapter 2 — Fretboard Notes & Speed Building',
      summary:
        'Map 6th-string roots to transpose solos to any key, unlock the 12th-fret upper octave, slide through diagonal extended boxes, build 16th-note alternate-picking speed, and conquer the Chapter 2 solo study.',
      overview:
        'Chapter 2 breaks you out of a single 5th-fret cage and unlocks the entire neck. You will learn 6th-string root navigation to transpose Box-1 licks effortlessly across G, A, B, C, D, and E minor, scream in the 12th-fret upper octave, glide diagonally across three connected pentatonic zones, drill strict 16th-note alternate picking, and showcase every skill in an electrifying E-minor solo study.',
      keyConcepts: [
        'Locate every natural root on the 6th string (E=0/12, F=1, G=3, A=5, B=7, C=8, D=10) to move Box 1 into any key instantly.',
        'Adapt fretting spacing and finger precision to the narrower frets at the 12th-fret upper octave.',
        'Connect adjacent pentatonic positions smoothly along a diagonal path spanning frets 3 to 12.',
        'Synchronize left-hand fretting and right-hand alternate picking for clean 16th-note speed bursts.',
      ],
    },
    zh: {
      title: '第 2 章 — 指板音名与速弹提速训练',
      summary:
        '掌握 6 弦根音移调、解锁 12 品高八度尖啸音区、斜向扩展五声音阶串联、16 分音符交替拨弦速弹与第 2 章独奏练习曲。',
      overview:
        '第 2 章带你打破第 5 品单一把位牢笼，彻底打通整条指板。你将通过 6 弦根音定位瞬间将五声乐句移调至任意调性，驾驭 12 品高八度窄品距高音区，沿斜向通道串联三个把位，精雕 16 分音符严格交替拨弦提速，并在电光火石的 E 小调独奏练习曲中检验成果。',
      keyConcepts: [
        '熟记 6 弦全部自然音根音（E=0/12、F=1、G=3、A=5、B=7、C=8、D=10），随时随地移调演奏。',
        '适应 12 品以上更紧凑的品距与高音张力，保持推弦与连奏清晰不挤手。',
        '沿斜向路径流畅横跨 3 品至 12 品多个五声音阶扩展把位。',
        '严密同步左右手交替拨弦与按弦瞬间，打牢 16 分音符速弹根基。',
      ],
    },
    exercises: [
      {
        id: 'ch02-01-sixth-string-roots-transposing',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 98,
        tuning: 'E Standard',
        techniques: ['Transposing', 'Fretboard Mapping', 'Minor Pentatonic'],
        tracks: mkLeadTracks(
          `:8 3.6 6.6 3.5 5.5 3.4 5.4 :4 5.4{v} | :8 5.6 8.6 5.5 7.5 5.4 7.4 :4 7.4{v} | :8 7.6 10.6 7.5 9.5 7.4 9.4 :4 9.4{v} | :8 10.6 13.6 10.5 12.5 10.4 12.4 :4 12.4{v} |`,
          `:1 (3.6 5.5) | :1 (5.6 7.5) | :1 (7.6 9.5) | :1 (10.6 12.5) |`,
          `:1 3.4 | :1 5.4 | :1 7.4 | :1 10.4 |`,
        ),
        en: {
          title: '6th-String Root Mapping & Key Transposition',
          summary:
            'Transpose one identical Box-1 pentatonic riff cleanly through four keys—G minor (fret 3), A minor (fret 5), B minor (fret 7), and D minor (fret 10).',
          theoryExplanation:
            'Because the guitar fretboard is completely symmetric across frets, every single lick you learn in A minor works instantaneously in all 12 keys simply by anchoring your index finger on the new 6th-string root: fret 3 = G, fret 5 = A, fret 7 = B, fret 10 = D. Knowing these markers turns one lick into twelve.',
          mechanics: {
            frettingHand:
              'Keep your index-ring-pinky spacing proportional as frets narrow higher up the neck (from wide fret 3–6 stretch to compact fret 10–13 spacing).',
            pickingHand:
              'Maintain identical strict alternate picking across every transposition so your speed and tone feel completely consistent in every key.',
          },
          practiceSteps: [
            'Say each key name and 6th-string root fret aloud before playing its bar: "G minor = 3, A minor = 5, B minor = 7, D minor = 10".',
            'Practice at 70 BPM focusing on instant, decisive shifts from each bar’s beat-4 vibrato directly to the next key’s beat-1 root.',
            'Notice how the 4th-string octave root always lands two strings thinner and two frets higher than the 6th-string root!',
            'Ramp up to 98 BPM without looking down frantically—use the fretboard side dots (3, 5, 7, 9/10) as visual guides.',
          ],
          commonMistakes: [
            {
              mistake: 'Forgetting to compress finger spacing at fret 10, causing the pinky to land sharp on fret 14.',
              fix: 'Look ahead to the fret-12 double dot and let your hand naturally narrow as you enter the upper neck.',
            },
            {
              mistake: 'Cutting beat 4 short to panic-jump to the next key.',
              fix: 'Hold beat 4 cleanly for its full quarter note, then jump briskly during the final eighth of the pulse.',
            },
          ],
          checklist: [
            'Instant root identification on the 6th string (G=3, A=5, B=7, D=10)',
            'Identical phrasing and alternate picking across all four keys',
            'Clean octave-root vibrato resolutions on 4th-string frets 5, 7, 9, and 12 at 98 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'G minor (fret 3) shifting cleanly up a whole step to A minor (fret 5).' },
            { bars: 'Bars 3–4', note: 'B minor (fret 7) jumping smoothly up to D minor (fret 10).' },
          ],
        },
        zh: {
          title: '6 弦根音坐标与四调移调实战',
          summary: '将同一条第一把位五声乐句依次移调至 G 小调（3 品）、A 小调（5 品）、B 小调（7 品）与 D 小调（10 品）。',
          theoryExplanation:
            '吉他指板高度对称，你学会的每一条 A 小调乐句，只要把食指平移到 6 弦对应的新根音品位，即可瞬间通吃全部 12 个调：3 品=G、5 品=A、7 品=B、10 品=D。熟记 6 弦品点坐标，一条乐句立变十二条。',
          mechanics: {
            frettingHand: '随着把位上移品距变窄，手指间距自然收紧（从 3–6 品的较宽张开过渡到 10–13 品的紧凑收拢）。',
            pickingHand: '四个调性保持完全一致的严格交替拨弦节奏与触弦质感。',
          },
          practiceSteps: [
            '演奏每小节前默念调名与 6 弦品位：“G=3、A=5、B=7、D=10”。',
            '在 70 BPM 下练习每小节第 4 拍八度根音揉弦干脆跳向下个调第 1 拍根音。',
            '观察规律：4 弦高八度根音永远在 6 弦根音“高两弦、右两品”的位置！',
            '借助指板侧边品点标记引导视线，逐步加速至 98 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '移到 10 品时手指没收拢，小指误按到 14 品跑调。',
              fix: '以 12 品双点作为参照系，顺应高把位窄品距自然收紧指型。',
            },
            {
              mistake: '为了提前换把把第 4 拍长音截断得太短。',
              fix: '饱满保持第 4 拍揉弦时值，在换拍瞬间果断平移到位。',
            },
          ],
          checklist: [
            '脱口而出并瞬时定位 6 弦根音（G=3、A=5、B=7、D=10）',
            '四个调性交替拨弦均匀一致，音准精准',
            '98 BPM 下四个高八度根音（4 弦 5、7、9、12 品）揉弦饱满稳定',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: 'G 小调（3 品）顺移全音至 A 小调（5 品）。' },
            { bars: '第 3–4 小节', note: 'B 小调（7 品）大跨度移调至 D 小调（10 品）。' },
          ],
        },
      },
      {
        id: 'ch02-02-twelfth-fret-upper-octave',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 106,
        tuning: 'E Standard',
        techniques: ['Upper Octave', 'Full-Step Bend', 'Vibrato'],
        tracks: mkLeadTracks(
          `:8 12.3 14.3 12.2 15.2 :4 14.3{b (0 4)} 12.2 | :8 15.2{b (0 4)} 15.1 12.1 15.2{h} 12.2 :4 14.3{v} | :8 12.1 15.1 12.1 15.2{h} 12.2 14.3{h} 12.3 14.4 | :4 15.1{b (0 4)} 15.1{b (0 4 0)} :2 12.1{v} |`,
          `:1 (0.6 2.5) | :1 (3.6 5.5) | :1 (5.6 7.5) | :2 (3.6 5.5) (0.6 2.5) |`,
          `:1 0.4 | :1 3.4 | :1 5.4 | :2 3.4 0.4 |`,
        ),
        en: {
          title: '12th-Fret E Minor Upper-Octave Screaming Lead',
          summary:
            'Command the iconic 12th-fret E minor pentatonic register with razor-sharp bends, pull-offs, and a soaring high-E climax.',
          theoryExplanation:
            'Fret 12 is the exact octave of the open strings, making 12th-position E minor pentatonic (12–15, 12–14, 12–14, 12–14, 12–15, 12–15) the undisputed throne of heavy metal soloing. The higher string tension yields singing sustain and glass-cutting clarity over roaring low open E5 rhythm chords.',
          mechanics: {
            frettingHand:
              'Tuck your thumb comfortably near the heel/neck transition and keep fingertips compact—at frets 12–15, even a tiny sideways slip changes intonation.',
            pickingHand:
              'Pick slightly closer to the bridge pickup for singing harmonic bite while letting your palm edge silence strings 6–4 completely.',
          },
          practiceSteps: [
            'Map the E roots at 12th-fret position (4th string fret 14, 1st string fret 12) before starting at 74 BPM.',
            'Dial in your pitch on the high-register bends: G-14 (A→B), B-15 (D→E), and high-E 15 (G→A).',
            'Keep Bar 3’s rapid descending pentatonic cascade (15p12 → 14p12 → 14.4) razor clean.',
            'Ramp up to 106 BPM and ring out Bar 4’s high E root (`12.1{v}`) with confident vibrato.',
          ],
          commonMistakes: [
            {
              mistake: 'Cramming fingers clumsily in the narrow 12–15 fret space and choking adjacent strings.',
              fix: 'Angle your fingertips slightly steeper and use your ring finger + pinky cleanly without flattening.',
            },
            {
              mistake: 'Over-bending high-E fret 15 sharp because high frets require slightly less push distance.',
              fix: 'Check against fret 17 (high A) by ear so every bend stops right on the sweet spot.',
            },
          ],
          checklist: [
            'Comfortable, clean navigation inside the narrow 12–15 fret zone',
            'Accurate full-step bends on 14.3, 15.2, and 15.1 without going sharp',
            'Singing high-E resolution (`12.1{v}`) locked to the backing at 106 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: '12th-position E minor pentatonic bend phrases over E5 and G5.' },
            { bars: 'Bars 3–4', note: 'Fast descending legato cascade launching into twin high-E 15th-fret bends.' },
          ],
        },
        zh: {
          title: '12 品 E 小调高八度飙音主奏',
          summary: '驾驭金属独奏最具标志性的 12 品 E 小调高八度音区，练就穿透力极强的高音推弦与连奏。',
          theoryExplanation:
            '12 品是空弦的纯高八度，因此 12 品 E 小调五声音阶（12–15、12–14、12–14、12–14、12–15、12–15）堪称重金属主奏的王者领地。在厚重的空弦 E5 节奏铺底之上，高把位琴弦泛音丰沛、延音持久，极具穿透力。',
          mechanics: {
            frettingHand: '拇指顺势贴合琴颈与琴体衔接处，指尖紧凑立起；12–15 品品距较窄，落指需格外精准。',
            pickingHand: '拨弦位置略靠近琴桥拾音器增强金属咬合力，右手掌缘全程轻贴屏蔽 6–4 低音弦杂音。',
          },
          practiceSteps: [
            '在 74 BPM 下先认清 12 品区的 E 根音坐标（4 弦 14 品、1 弦 12 品）。',
            '逐一校准高把位三大推弦点音准：G 弦 14 品（A→B）、B 弦 15 品（D→E）与 1 弦 15 品（G→A）。',
            '精练第 3 小节连贯下行勾弦瀑布（15p12 → 14p12 → 14.4），保证颗颗清晰。',
            '提速至 106 BPM，在第 4 小节高音 1 弦 12 品（12.1）释放充满自信的长揉弦。',
          ],
          commonMistakes: [
            {
              mistake: '12–15 品空间变窄导致手指挤作一团碰哑邻弦。',
              fix: '略微立起指尖垂直落弦，收窄手指横截面避免挤压。',
            },
            {
              mistake: '高把位推弦行程略短，习惯性用力过猛导致 1 弦 15 品推高跑调。',
              fix: '先听 1 弦 17 品（高音 A）作参考，精准停在目标音高甜点。',
            },
          ],
          checklist: [
            '自如驾驭 12–15 品紧凑把位，无挤指打品',
            '14.3、15.2、15.1 高把位全音推弦音准精准不偏高',
            '106 BPM 下 1 弦 12 品高音 E 揉弦圆满收束',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '12 品把位 E 小调高音推弦主奏呼应 E5 与 G5。' },
            { bars: '第 3–4 小节', note: '下行连奏瀑布助跑，引爆 1 弦 15 品双推弦高潮并落回 12 品 E。' },
          ],
        },
      },
      {
        id: 'ch02-03-diagonal-extended-pentatonic',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Extended Pentatonic', 'Slides', 'Position Shifts'],
        tracks: mkLeadTracks(
          `:8 3.6 5.6 3.5 5.5{sl} 7.5 5.4 7.4 5.3 | :8 7.3{sl} 9.3 8.2 10.2 8.1 10.1{sl} 12.1 :4 12.1{v} | :8 12.1{sl} 10.1 8.1 10.2 8.2 9.3{sl} 7.3 5.3 | :8 7.4 5.4 7.5{sl} 5.5 3.5 :4 5.6{v} r |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Diagonal Extended Pentatonic Run (Frets 3 → 12)',
          summary:
            'Glide smoothly across three connected A minor pentatonic positions from fret 3 to fret 12 using seamless ring-finger position slides.',
          theoryExplanation:
            'Instead of staying trapped inside vertical box patterns, the "diagonal extended pentatonic" links three adjacent shapes using repeating 2-note + slide pairs (strings 6–5 frets 3–5–7, strings 4–3 frets 5–7–9, strings 2–1 frets 8–10–12). It covers nearly three octaves of neck territory effortlessly.',
          mechanics: {
            frettingHand:
              'Use your ring finger to execute every upward shift slide (`5.5{sl} 7.5`, `7.3{sl} 9.3`, `10.1{sl} 12.1`) so your index finger drops automatically onto the next string’s lower fret.',
            pickingHand:
              'Keep steady alternate picking moving smoothly across the strings; let the slide carry the second note naturally without double-picking it.',
          },
          practiceSteps: [
            'Memorize the three octave-identical mini-blocks: Low (3–5/3–5–7), Middle (5–7/5–7–9), High (8–10/8–10–12).',
            'Practice the upward journey (Bars 1–2) slowly at 72 BPM until every slide lands smoothly on pitch.',
            'Reverse the exact map on Bars 3–4 using downward slides (`12→10`, `9→7`, `7→5`) to return cleanly to the A root at 5.6.',
            'Ramp up to 108 BPM for a sweeping, liquid neck-spanning run.',
          ],
          commonMistakes: [
            {
              mistake: 'Pausing awkwardly after every slide to search for the next string’s fret.',
              fix: 'Notice the geometric pattern: after sliding up two frets on string 5 or 3, your index finger always lands two frets lower on the next string.',
            },
            {
              mistake: 'Forgetting the B-string tuning shift (jumping to fret 8 instead of fret 7 on string 2).',
              fix: 'Anchor the visual landmark: G-string slides 7→9, then B-string shifts up one fret to 8→10.',
            },
          ],
          checklist: [
            'Seamless ring-finger slides connect frets 3 → 5 → 7 → 9 → 10 → 12 with zero hesitation',
            'Clean B-string fret-8 adjustment both ascending and descending',
            'Smooth round-trip ascent and descent across all 4 bars at 108 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Diagonal ascent from low G (3.6) all the way to screaming high E (12.1).' },
            { bars: 'Bars 3–4', note: 'Reverse diagonal glide returning smoothly to low A root (5.6).' },
          ],
        },
        zh: {
          title: '斜向扩展五声音阶大跨度跑动（3 品 → 12 品）',
          summary: '利用无名指顺滑换把滑音，从 3 品一路斜向串联至 12 品横跨三个 A 小调五声把位。',
          theoryExplanation:
            '摆脱垂直方框把位束缚的最佳利器就是“斜向扩展五声音阶”：用对称的两音+滑音模块串联三个相邻把位（6–5 弦 3–5–7、4–3 弦 5–7–9、2–1 弦 8–10–12），轻松横跨近三个八度指板。',
          mechanics: {
            frettingHand: '全部上行换把滑音（5.5→7.5、7.3→9.3、10.1→12.1）统一由无名指完成，滑完后食指自然落位在下一根弦的起始品。',
            pickingHand: '保持稳定连贯的交替拨弦，滑音目标音靠左手滑响延续，不重复拨弦。',
          },
          practiceSteps: [
            '记住三组八度对称小模块：低音区（3–5 / 3–5–7）、中音区（5–7 / 5–7–9）、高音区（8–10 / 8–10–12）。',
            '在 72 BPM 下慢练第 1–2 小节上行，确保每次滑音流畅不断音。',
            '第 3–4 小节原路逆向滑回（12→10、9→7、7→5），稳稳落回 6 弦 5 品根音 A。',
            '逐步提速至 108 BPM，感受纵贯指板的华丽流畅线条。',
          ],
          commonMistakes: [
            {
              mistake: '每次滑音结束后卡顿半拍寻找下一根弦的位置。',
              fix: '记住几何规律：5 弦或 3 弦上滑两品后，食指永远落在高一根弦退后两品的位置。',
            },
            {
              mistake: '跨到 B 弦时忘记标准调弦大三度偏移，误按 7 品而非 8 品。',
              fix: '牢记路标：G 弦滑上 9 品后，B 弦顺势右移一品从 8–10 品起步。',
            },
          ],
          checklist: [
            '无名指滑音丝滑串联 3→5→7→9→10→12 品零卡顿',
            '上下行经过 B 弦 8–10 品补偿位移准确无误',
            '108 BPM 下完整往返流畅如水',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '从低音 G（6 弦 3 品）一路斜向奔袭至高音 E（1 弦 12 品）。' },
            { bars: '第 3–4 小节', note: '逆向斜滑折返并稳健落定低音根音 A（6 弦 5 品）。' },
          ],
        },
      },
      {
        id: 'ch02-04-alternate-picking-16th-drill',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['16th Notes', 'Alternate Picking', 'Speed Drill'],
        tracks: mkLeadTracks(
          `:16 5.3 7.3 5.2 8.2 5.3 7.3 5.2 8.2 5.2 8.2 5.1 8.1 5.2 8.2 5.1 8.1 | :16 8.1 5.1 8.2 5.2 8.1 5.1 8.2 5.2 8.2 5.2 7.3 5.3 8.2 5.2 7.3 5.3 | :16 5.4 7.4 5.3 7.3 5.3 7.3 5.2 8.2 5.2 8.2 5.1 8.1 8.1 5.1 8.2 5.2 | :16 7.3 5.3 7.4 5.4 7.5 5.5 8.6 5.6 :2 5.6{v} |`,
          `:2 (5.6 7.5) (5.6 7.5) | :2 (3.6 5.5) (3.6 5.5) | :2 (1.6 3.5) (3.6 5.5) | :1 (5.6 7.5) |`,
          `:2 5.4 5.4 | :2 3.4 3.4 | :2 1.4 3.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Strict Alternate-Picking 16th-Note Speed Drill',
          summary:
            'Lock left-hand fretting and right-hand down-up alternate picking together at four notes per beat to build effortless heavy metal lead speed.',
          theoryExplanation:
            'True guitar speed comes from synchronization and minimum motion, never brute force. Repeating crisp 4-note 16th-note chunks ("1-e-&-a") across adjacent pentatonic strings trains your picking wrist to cross strings cleanly while your left hand stays completely relaxed.',
          mechanics: {
            frettingHand:
              'Keep all fingertips hovering within 3 millimeters of the strings; lift fingers just enough to clear the fret rather than flailing outward.',
            pickingHand:
              'Angle your pick edge slightly (~20 degrees) so it slices cleanly across the string with tiny wrist rotations—never stiff elbow jerking. Accent beat 1, 2, 3, and 4 subtly to stay locked to the pulse.',
          },
          practiceSteps: [
            'Start at 72 BPM and count "1-e-&-a, 2-e-&-a, 3-e-&-a, 4-e-&-a" with strict down-up-down-up picking on every group of four.',
            'Loop Bar 1 until the G→B and B→E string crossings feel totally smooth and tension-free.',
            'In Bar 2, reverse the exact pattern descending so both upstroke and downstroke string crossings get equal workout.',
            'Use Progressive Speed Training (+4 BPM increments from 72 → 112 BPM); drop back 5 BPM immediately if tension creeps into your shoulder or forearm.',
          ],
          commonMistakes: [
            {
              mistake: 'Tensing the picking forearm and switching to frantic elbow tremolo above 95 BPM.',
              fix: 'Pause, shake out your wrist, shrink your pick movement to 2–3 mm, and let relaxed wrist pivot drive the motion.',
            },
            {
              mistake: 'Left hand arriving slightly ahead of or behind the right hand, producing muffled "clacks".',
              fix: 'Practice at 75% speed exaggerating crisp synchronization on the first note of every four-note beat.',
            },
          ],
          checklist: [
            'Strict D-U-D-U alternate picking maintained on every 16th-note group without breaking pattern',
            'Left and right hands remain completely synchronized and tension-free',
            'Four clean consecutive passes achieved at 112 BPM (448 notes/min)',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Ascending 4-note 16th-note loops climbing G/B then B/E string pairs.' },
            { bars: 'Bar 2', note: 'Descending 4-note 16th-note loops exercising reverse string crossings.' },
            { bars: 'Bars 3–4', note: 'Continuous multi-string 16th-note climb and descent resolving cleanly to low A.' },
          ],
        },
        zh: {
          title: '严格交替拨弦 16 分音符速弹训练',
          summary: '以每拍四个音的 16 分音符四连音组锻造左右手微米级同步，打下轻松高效的重金属速弹根基。',
          theoryExplanation:
            '真正的速弹绝非蛮力硬拼，而是源自左右手高度同步与极简运动幅度。在相邻五声弦上反复锤炼工整的 16 分音符四音小组（1-e-&-a），能迅速训练右手顺滑跨弦与左手放松贴弦的肌肉记忆。',
          mechanics: {
            frettingHand: '所有指尖始终保持在距离琴弦 3 毫米以内悬浮，抬指只离弦不外翘，杜绝任何多余飞行距离。',
            pickingHand: '拨片略倾斜约 20 度轻切琴弦，以小幅手腕转动发力（严禁僵硬甩小臂），在每拍第 1 个音施加轻微重音稳住拍点。',
          },
          practiceSteps: [
            '在 72 BPM 下心里默念“1-e-&-a、2-e-&-a”，每四个音严格执行下-上-下-上交替拨弦。',
            '循环打磨第 1 小节，直到 G→B 与 B→E 跨弦顺畅无挂弦感。',
            '第 2 小节反向练习下行四音小组，均衡锻炼上拨跨弦与下拨跨弦。',
            '开启渐进变速（72 → 112 BPM，每次 +4 BPM）；一旦肩膀或小臂发紧立刻退回 5 BPM 放松重练。',
          ],
          commonMistakes: [
            {
              mistake: '超过 95 BPM 后小臂僵硬，退化成僵直的肘部抖动。',
              fix: '停下来甩松手腕，将拨片行程缩小至 2–3 毫米，纯粹依靠手腕灵活轴转。',
            },
            {
              mistake: '左手按弦与右手拨弦错开毫秒，产生发闷的“哒哒”哑音。',
              fix: '降速至 75% 刻意强化每拍重音（第 1 个 16 分音符）的左右手精确对齐。',
            },
          ],
          checklist: [
            '全程严格维持下-上-下-上交替拨弦，无顺拨偷懒或错乱',
            '左右手高度同步且双肩、手腕全程松弛',
            '112 BPM 下连续四遍颗粒清晰均匀通关',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: 'G/B 与 B/E 双弦上行四音 16 分音符循环提速。' },
            { bars: '第 2 小节', note: 'E/B 与 B/G 双弦下行四音 16 分音符反向跨弦巩固。' },
            { bars: '第 3–4 小节', note: '连续跨弦 16 分音符冲刺攀升后疾速下行落回根音 A。' },
          ],
        },
      },
      {
        id: 'ch02-05-ch02-solo-study',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Upper Octave', 'Extended Pentatonic', '16th Notes', 'Solo Etude'],
        tracks: mkLeadTracks(
          `:8 7.6 10.6 7.5 9.5{sl} 10.5 9.4 12.4 9.3 | :8 12.3{sl} 14.3 12.2 15.2 :4 14.3{b (0 4)} 12.2 | :16 12.2 15.2 12.1 15.1 12.2 15.2 12.1 15.1 :4 15.1{b (0 4)} 15.1{v} | :8 15.1{h} 12.1 15.2{h} 12.2 14.3{h} 12.3 :4 14.4{v} | :16 12.3 14.3 12.2 15.2 12.2 15.2 12.1 15.1 :8 15.1 12.1 :4 15.2{b (0 4)} | :8 15.2{b (0 4 0)} 12.2 14.3 12.3 :4 14.4{v} r | :16 12.3 14.3 12.2 15.2 12.1 15.1 12.1 15.2 12.2 14.3 12.3 14.4 :4 15.1{b (0 4)} | :4 15.1{b (0 4)} 12.1 :2 17.2{v} |`,
          `:8 (0.6 2.5) 0.6{pm} 0.6{pm} (0.6 2.5) 0.6{pm} 0.6{pm} (0.6 2.5) 0.6{pm} | :8 (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} | :8 (3.5 5.4) 3.5{pm} 3.5{pm} (3.5 5.4) 3.5{pm} 3.5{pm} (3.5 5.4) 3.5{pm} | :8 (2.5 4.4) 2.5{pm} 2.5{pm} (2.5 4.4) :2 (2.5 4.4) | :8 (0.6 2.5) 0.6{pm} 0.6{pm} (0.6 2.5) 0.6{pm} 0.6{pm} (0.6 2.5) 0.6{pm} | :8 (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} | :8 (3.5 5.4) 3.5{pm} (5.5 7.4) 5.5{pm} (3.5 5.4) 3.5{pm} (5.5 7.4) 5.5{pm} | :1 (0.6 2.5) |`,
          `:8 0.4 0.4 0.4 0.4 0.4 0.4 0.4 0.4 | :8 5.3 5.3 5.3 5.3 5.3 5.3 5.3 5.3 | :8 3.3 3.3 3.3 3.3 3.3 3.3 3.3 3.3 | :8 2.3 2.3 2.3 2.3 :2 2.3 | :8 0.4 0.4 0.4 0.4 0.4 0.4 0.4 0.4 | :8 5.3 5.3 5.3 5.3 5.3 5.3 5.3 5.3 | :8 3.3 3.3 5.3 5.3 3.3 3.3 5.3 5.3 | :1 0.4 |`,
        ),
        en: {
          title: 'Chapter 2 Solo Study: High Voltage Ascent',
          summary:
            'Launch diagonally from fret 7 into the 12th-fret E minor octave, unleash 16th-note alternate-picking bursts, and finish on a blazing 17th-fret high E.',
          theoryExplanation:
            'Over a classic thrash-tinged E5 → D5 → C5 → B5 progression, this solo puts every Chapter 2 skill to work in real time: diagonal position climbing (Bars 1–2), 16th-note speed bursts exploding into high-E full-step bends (Bars 3, 5, 7), pull-off cooldowns (Bar 4), and a glorious 17th-fret B-string E-root finale (Bar 8).',
          mechanics: {
            frettingHand:
              'Glide effortlessly from 7th position up to 12th position across Bars 1–2 via the 9→10 and 12→14 slides, then keep your fingertips compact for high-speed 16th runs.',
            pickingHand:
              'Shift gears cleanly between eighth-note melodic phrasing and tight, minimal-motion 16th-note alternate picking without losing beat 1.',
          },
          practiceSteps: [
            'Loop Bars 1–2 at 78 BPM to nail the diagonal journey from fret 7 into the 12th-fret E minor box.',
            'Isolate Bar 3 and Bar 7 at 80 BPM to master the instant switch from 16th-note bursts directly into screaming 15th-fret bends.',
            'Practice the final leap from 12.1 to the singing E root at 17.2 in Bar 8 so it lands dead on beat 3.',
            'Ramp all 8 bars cleanly from 78 BPM up to 112 BPM with full band backing.',
          ],
          commonMistakes: [
            {
              mistake: 'Rushing the eighth-note passages right after finishing a fast 16th-note flurry.',
              fix: 'Anchor your internal beat on the bass/rhythm quarter-note pulse whenever switching back from 16ths to 8ths.',
            },
            {
              mistake: 'Snagging on the 12-note 16th-note burst in Bar 7.',
              fix: 'Chunk Bar 7 mentally into three 4-note beats (`12-14-12-15 | 12-15-12-15 | 12-14-12-14`) before exploding into the beat-4 bend.',
            },
          ],
          checklist: [
            'Smooth diagonal climb from fret 7 into 12th-fret upper octave',
            'Clean, synchronized 16th-note speed bursts in Bars 3, 5, and 7',
            'In-tune high-register bends and commanding 17th-fret E vibrato finale at 112 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Diagonal ascent into 12th-fret E minor position ending on a G-14 bend.' },
            { bars: 'Bars 3–4', note: 'First 16th-note speed burst into E-15 bend, answered by pull-offs to 14.4.' },
            { bars: 'Bars 5–6', note: 'Ascending 16th flurry into B-15 bend-and-release and crisp rest.' },
            { bars: 'Bars 7–8', note: 'Three-beat 16th-note climax into twin E-15 bends resolving high on 17.2 E.' },
          ],
        },
        zh: {
          title: '第 2 章独奏练习曲：高压攀升',
          summary: '从 7 品斜向奔袭杀入 12 品 E 小调高八度音区，引爆 16 分音符交替拨弦速弹冲刺，最终以 17 品高音 E 华丽收束。',
          theoryExplanation:
            '在凌厉的 E5 → D5 → C5 → B5 进行之上，本曲全面实战第 2 章全部技巧：第 1–2 小节斜向爬把切入 12 品区，第 3、5、7 小节爆发 16 分音符速弹冲刺直连高音推弦，第 4、6 小节以连奏与留白呼吸缓冲，第 8 小节高亢收束于 B 弦 17 品高音 E。',
          mechanics: {
            frettingHand: '前 2 小节借 9→10 与 12→14 滑音无缝杀入 12 品，高音速弹段保持指尖高度紧凑。',
            pickingHand: '在舒展的八分旋律句与高密度 16 分交替拨弦间精准换挡，绝不丢掉正拍脉冲。',
          },
          practiceSteps: [
            '在 78 BPM 下循环第 1–2 小节，打通从 7 品斜滑进入 12 品 E 小调主把位的通道。',
            '单独精抠第 3 与第 7 小节，在 80 BPM 下练熟 16 分速弹瞬间切入 1 弦 15 品全音推弦。',
            '练准第 8 小节从 12.1 大跳上 17.2（高音 E）并施加稳定揉弦。',
            '全曲 8 小节贯通，渐进变速由 78 BPM 推升至 112 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '刚弹完快速的 16 分冲刺，紧接的八分音符不自觉跟着抢拍加速。',
              fix: '从 16 分切回八分时立刻把注意力锚回节奏吉他与贝斯的四分主拍。',
            },
            {
              mistake: '第 7 小节连续 12 个 16 分音符中途乱拍或卡壳。',
              fix: '将其拆成三组清晰四音小组（12-14-12-15 | 12-15-12-15 | 12-14-12-14），顺畅衔接第 4 拍推弦。',
            },
          ],
          checklist: [
            '从 7 品至 12 品高八度斜向换把丝滑精准',
            '第 3、5、7 小节 16 分速弹爆发段左右手同步干净',
            '112 BPM 下高音推弦音准到位、17 品高音 E 揉弦气场十足',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '斜向爬升杀入 12 品 E 小调并以 G 弦 14 品推弦定调。' },
            { bars: '第 3–4 小节', note: '首段 16 分速弹接 15 品推弦，下行勾弦收至 4 弦 14 品。' },
            { bars: '第 5–6 小节', note: '16 分上行引出 B 弦 15 品推弦还原与留白。' },
            { bars: '第 7–8 小节', note: '三拍 16 分高速冲刺衔接双 15 品推弦，昂扬落定 17 品 E。' },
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
      title: 'Chapter 3 — Blues Scale & Expressive Phrasing',
      summary:
        'Unleash the minor blues b5 blue note, half-step bends, chord-tone triad targeting, pre-bends and vocal releases, quarter-note triplets, call-and-response motifs, and the Chapter 3 solo study.',
      overview:
        'Chapter 3 elevates your phrasing from mechanical scale patterns into raw, vocal heavy-blues metal expression. You will add the gritty flat-5 blue note to Box 1, control tense 1-fret half-step bends, land purposefully on chord tones over changing harmony, execute haunting pre-bend releases, float across the beat with quarter-note triplets, and unite every expressive tool in a soulful Chapter 3 solo study.',
      keyConcepts: [
        'Weave the minor blues b5 passing tone (5th-string fret 6, 3rd-string fret 8 in A minor) smoothly between the 4th and 5th degrees.',
        'Master 1-fret half-step bends and pre-bent downward vocal releases for blues-metal grit.',
        'Target underlying chord tones (triad roots, 3rds, and 5ths) so your solos sound deeply connected to the rhythm chords.',
        'Break rhythmic predictability with spacious quarter-note triplets and call-and-response motif phrasing.',
      ],
    },
    zh: {
      title: '第 3 章 — 布鲁斯音阶与深情表现力分句',
      summary:
        '驾驭小调布鲁斯降五音（b5）、半音推弦、和弦内音落点、预推弦释放、四分三连音、问答动机分句与第 3 章独奏练习曲。',
      overview:
        '第 3 章让你的主奏从机械音阶跑动蜕变为充满灵魂的重型布鲁斯金属歌唱。你将在第一把位融入极具野性的降五音（b5），精控充满张力的半音推弦，学会随和弦走向瞄准三和弦内音落脚，奏出凄美动人的预推弦释放与跨拍四分三连音，并在第 3 章独奏曲中融会贯通。',
      keyConcepts: [
        '在 A 小调第一把位灵活穿梭降五音 b5（5 弦 6 品、3 弦 8 品），连接四度与五度制造布鲁斯暗黑张力。',
        '精准驾驭一品半音推弦与先推后拨的预推弦释放，赋予独奏人声哭泣般的表现力。',
        '紧盯伴奏和弦变化，主动落点于三和弦内音（根音、三音、五音）令 Solo 与和声水乳交融。',
        '运用舒展跨拍的四分三连音与问答式动机分句，彻底打破呆板的八分音符惯性。',
      ],
    },
    exercises: [
      {
        id: 'ch03-01-minor-blues-scale-box1',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 100,
        tuning: 'E Standard',
        techniques: ['Blues Scale', 'b5 Passing Tone', 'Alternate Picking'],
        tracks: mkLeadTracks(
          `:8 5.6 8.6 5.5 6.5 7.5 5.4 7.4 5.3 | :8 7.3 8.3 5.2 8.2 5.1 8.1 5.1 8.2 | :8 5.2 8.3 7.3 5.3 7.4 5.4 7.5 6.5 | :8 5.5 8.6 :4 5.6{v} :2 r |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 5.4 |`,
        ),
        en: {
          title: 'A Minor Blues Scale (Box 1 + b5 Blue Note)',
          summary:
            'Integrate the gritty flat-5 blue note (Eb at 5th-string fret 6 and 3rd-string fret 8) seamlessly into Box-1 A minor pentatonic.',
          theoryExplanation:
            'Inserting the flat-5 (Eb) between D and E transforms pentatonic into the 6-note minor blues scale (A–C–D–Eb–E–G). Treat that chromatic note as a spicy passing tone—sliding or stepping smoothly through 5–6–7 on string 5 and 7–8–5 across strings 3–2 creates instant blues-metal attitude.',
          mechanics: {
            frettingHand:
              'Use middle finger for the low b5 (5th string fret 6) and pinky for the upper b5 (3rd string fret 8) so your hand never shifts out of 5th position.',
            pickingHand:
              'Keep strict alternate picking smooth across the 3-note chromatic groups (`5–6–7` on string 5 and `5–7–8` on string 3).',
          },
          practiceSteps: [
            'Play Bars 1–3 slowly at 70 BPM, listening specifically for the tension-and-release shimmer every time you pass through fret 6 (string 5) or fret 8 (string 3).',
            'Drill the descending blue-note lick in Bar 3 (`8.3 → 7.3 → 5.3`) with pinky–ring–index until it feels silky.',
            'Keep Bar 4’s final A root vibrato warm and followed by a crisp silent half-note rest.',
            'Ramp smoothly from 70 BPM up to 100 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Sliding the ring finger back and forth across 6–7 or 7–8 instead of assigning middle and pinky.',
              fix: 'Assign middle = 6.5 and pinky = 8.3 to keep all four fingers balanced on frets 5–6–7–8.',
            },
            {
              mistake: 'Parking awkwardly on the b5 note without resolving it, making the phrase sound accidentally out of tune.',
              fix: 'Use the b5 mainly as a moving bridge between the 4th (D) and 5th (E), or bend it subtly into resolution.',
            },
          ],
          checklist: [
            'Both b5 positions (6.5 with middle, 8.3 with pinky) integrate smoothly without shifting position',
            'Clean strict alternate picking across every 3-note chromatic string group',
            'Confident, fluid ascent and descent at 100 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Ascending A minor blues scale passing through both b5 blue notes (6.5 and 8.3).' },
            { bars: 'Bars 3–4', note: 'Descending blues cascade resolving squarely onto the low A root (5.6).' },
          ],
        },
        zh: {
          title: 'A 小调布鲁斯音阶（第一把位 + b5 蓝调音）',
          summary: '将充满野性张力的降五蓝调音（Eb：5 弦 6 品与 3 弦 8 品）无缝融入第 5 品 A 小调五声音阶。',
          theoryExplanation:
            '在四度（D）与五度（E）之间插入降五音（Eb），五声音阶即升级为六音小调布鲁斯音阶（A–C–D–Eb–E–G）。把这颗半音当作富有辛辣张力的经过音滑过 5 弦 5–6–7 与 3 弦 5–7–8，瞬间就能唤起地道布鲁斯金属味。',
          mechanics: {
            frettingHand: '低音 b5（5 弦 6 品）用中指、高音 b5（3 弦 8 品）用小指，保证四指稳守 5–6–7–8 品毫不位移。',
            pickingHand: '经过三音半音弦组（5 弦 5–6–7、3 弦 5–7–8）时依然保持严格交替拨弦颗粒均匀。',
          },
          practiceSteps: [
            '在 70 BPM 下慢练第 1–3 小节，仔细品味经过 5 弦 6 品与 3 弦 8 品时的紧张与解决色彩。',
            '反复打磨第 3 小节小指→无名指→食指的经典下行蓝调句（8.3 → 7.3 → 5.3）。',
            '第 4 小节低音根音 A 饱满揉弦后干脆收于二分休止。',
            '逐步提速至 100 BPM，感受流畅辛辣的布鲁斯线条。',
          ],
          commonMistakes: [
            {
              mistake: '用无名指在 6–7 品或 7–8 品间来回挪动，拖慢速度。',
              fix: '坚持四指一指一品分工（食指 5、中指 6、无名指 7、小指 8）。',
            },
            {
              mistake: '毫无目的停死在 b5 音上不解决，听起来像按错音。',
              fix: '把 b5 当作连接 D 与 E 的灵动过渡音，顺势滑向或走回协和音。',
            },
          ],
          checklist: [
            '两个 b5 蓝调音（中指 6.5、小指 8.3）准确落指无移位',
            '三音半音弦组交替拨弦均匀清晰',
            '100 BPM 下上下行丝滑流畅',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '完整上行穿过 6.5 与 8.3 两处 b5 蓝调音。' },
            { bars: '第 3–4 小节', note: '下行布鲁斯乐句稳健落回 6 弦 5 品根音 A。' },
          ],
        },
      },
      {
        id: 'ch03-02-half-step-bends',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 94,
        tuning: 'E Standard',
        techniques: ['Half-Step Bend', 'Blues Scale', 'Vibrato'],
        tracks: mkLeadTracks(
          `:4 7.3{b (0 2)} 7.3{b (0 2 0)} :8 5.3 7.4 :4 7.4{v} | :4 8.3{b (0 2)} 5.2 :8 8.2{h} 5.2 :4 7.3{v} | :4 7.2{b (0 2)} 8.2{b (0 4)} :8 8.1 5.1 :4 8.2{v} | :8 7.3{b (0 2)} 5.3 7.4 5.3 :2 7.3{b (0 2 0)} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Expressive 1-Fret Half-Step Blues Bends',
          summary:
            'Master subtle 1-fret half-step bends—bending the 4th into the b5 blue note (7→8) and resolving the b5 up into the 5th (8→9).',
          theoryExplanation:
            'While full-step bends shout with dramatic energy, half-step (1-fret) bends whisper with dark, brooding tension. Bending G-string fret 7 up just a half step lands right on the haunting b5 blue note (Eb), while bending fret 8 up a half step resolves that blue note into a singing E (5th).',
          mechanics: {
            frettingHand:
              'Use the same multi-finger wrist leverage as a full-step bend, but apply half the rotation distance—listen closely with your ear so you stop cleanly one fret higher instead of overshooting.',
            pickingHand:
              'Keep your pick attack supple and vocal so subtle half-step inflections sing naturally.',
          },
          practiceSteps: [
            'Play fret 8 on the G string first, then bend fret 7 up gently until the pitch matches fret 8 exactly—notice how much smaller the movement is than a full step!',
            'In Bar 2, bend the b5 (fret 8) up a half step to fret 9 (E) and answer cleanly on B-5 and G-7.',
            'In Bar 3, contrast a delicate half-step bend on B-7 (F#→G) right next to a bold full-step bend on B-8 (G→A)!',
            'Ramp up to 94 BPM focusing on surgical pitch control between 1-fret and 2-fret bends.',
          ],
          commonMistakes: [
            {
              mistake: 'Muscle memory pushes half-step bends too far up toward a full step.',
              fix: 'Compare half-step and full-step bends back-to-back (as in Bar 3) so your wrist learns both distinct stop points.',
            },
            {
              mistake: 'Tensing up and making small bends sound stiff.',
              fix: 'Relax your grip and treat the 1-fret bend like a gentle vocal sigh.',
            },
          ],
          checklist: [
            'G-7 half-step bend lands accurately on the b5 blue note (fret 8 pitch)',
            'Clear pitch distinction between Bar 3’s half-step (7.2) and full-step (8.2) bends',
            'Smooth, soulful phrasing across all 4 bars at 94 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'G-7 bent a half step into the eerie b5 blue note and released.' },
            { bars: 'Bar 2', note: 'b5 (fret 8) bent a half step up to the pure 5th (E).' },
            { bars: 'Bars 3–4', note: 'Direct contrast of half-step vs full-step bends on the B string, closing with a vocal blue-note sigh.' },
          ],
        },
        zh: {
          title: '细腻一品半音布鲁斯推弦',
          summary: '精准掌控一品半音推弦——将四度微推至降五蓝调音（7→8），以及将蓝调音半音解决至纯五度（8→9）。',
          theoryExplanation:
            '如果说全音推弦是激情呐喊，那么半音（一品）推弦就是幽暗低语。将 G 弦 7 品轻推半音即可精准触碰迷离的 b5 蓝调音（Eb），而将 8 品半音推高则把蓝调张力华丽解决至纯五度 E。',
          mechanics: {
            frettingHand: '保持与全音推弦相同的多指助推手型，但手腕旋转幅度减半；全程靠耳朵监听，精准刹停在高一品处绝不推过头。',
            pickingHand: '拨弦柔和有弹性，让细微的半音弧度像人声叹息般自然流淌。',
          },
          practiceSteps: [
            '先弹响 G 弦 8 品参照音，再轻推 7 品至完全同音——感受其推幅远小于全音推弦。',
            '第 2 小节把 b5（G 弦 8 品）精准推高半音至 9 品（E），再衔接 B 弦 5 品答句。',
            '第 3 小节重点对比紧挨着的半音推弦（B 弦 7 品）与全音推弦（B 弦 8 品）！',
            '稳步提速至 94 BPM，练就对半音与全音推幅的毫米级肌肉记忆。',
          ],
          commonMistakes: [
            {
              mistake: '受全音推弦肌肉惯性影响，半音推弦总是推太高跑调。',
              fix: '反复练习第 3 小节半音/全音相邻对比，让手腕清晰区分两个止点。',
            },
            {
              mistake: '刻意控制幅度导致手部僵硬、音色发死。',
              fix: '放松握力，把一品半音推弦当成温柔的人声滑唱去体会。',
            },
          ],
          checklist: [
            'G 弦 7 品半音推弦精准停在 b5（8 品音高）不偏高',
            '第 3 小节 B 弦半音推弦（7.2）与全音推弦（8.2）音高区分清晰',
            '94 BPM 下 4 小节充满布鲁斯深情呼吸感',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: 'G 弦 7 品半音推入 b5 蓝调音并细腻还原。' },
            { bars: '第 2 小节', note: 'b5（8 品）半音推高解决至纯五度 E。' },
            { bars: '第 3–4 小节', note: 'B 弦半音与全音推弦直接对照，以蓝调半音叹息收束。' },
          ],
        },
      },
      {
        id: 'ch03-03-triad-target-notes',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 98,
        tuning: 'E Standard',
        techniques: ['Target Notes', 'Chord Tones', 'Vibrato'],
        tracks: mkLeadTracks(
          `:8 5.4 7.4 5.3 7.3 :2 5.2{v} | :8 7.3 5.3 7.4 5.3 :2 6.2{v} | :8 5.3 7.3 5.2 8.2 :2 7.3{v} | :8 8.2 5.2 7.3 5.3 :2 5.1{v} |`,
          `:1 (5.6 7.5 7.4) | :1 (1.6 3.5 3.4) | :1 (3.6 5.5 5.4) | :1 (5.6 7.5 7.4) |`,
          `:1 5.4 | :1 1.4 | :1 3.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Targeting Triad Chord Tones Over Changes',
          summary:
            'Make your solos sing with harmonic intention by landing long vibrato notes on exact chord tones over Am (C), F (F), G (D), and Am (A).',
          theoryExplanation:
            'Every chord in a progression contains three core triad notes (root, 3rd, 5th). When you end a pentatonic lick on a note belonging to the current chord—C (5.2) over Am, F (6.2) over F, D (7.3) over G, and A (5.1) over Am—your solo suddenly sounds composed and pro rather than random scale noodling.',
          mechanics: {
            frettingHand:
              'Notice the outside-pentatonic gem in Bar 2: landing your middle finger on B-string fret 6 (F) right over the F5 chord creates an unforgettable melodic lift!',
            pickingHand:
              'Give every beat-3 target note slightly warmer, deeper pick weight so the harmonic arrival blooms clearly.',
          },
          practiceSteps: [
            'Play each backing chord and its target lead note slowly at 70 BPM: Bar 1 Am → C (5.2), Bar 2 F → F (6.2), Bar 3 G → D (7.3), Bar 4 Am → A (5.1).',
            'Listen to how magically B-string fret 6 (F) glows against the F5 chord in Bar 2—even though F is outside A minor pentatonic!',
            'Connect the eighth-note lead-in phrases smoothly into each half-note vibrato target.',
            'Ramp up to 98 BPM and hear how your lead line outlines the entire chord progression even if you solo it alone.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing B-string fret 5 (E) instead of fret 6 (F) in Bar 2 out of pure pentatonic habit.',
              fix: 'Visualize the F chord change approaching in Bar 2 and deliberately drop your middle finger onto 6.2.',
            },
            {
              mistake: 'Giving every note equal flat volume so the target resolution doesn’t stand out.',
              fix: 'Play the four eighth-note setup notes slightly lighter, then lean expressively into the beat-3 chord-tone target.',
            },
          ],
          checklist: [
            'All four harmonic target notes (5.2 over Am, 6.2 over F, 7.3 over G, 5.1 over Am) bloom with clear vibrato',
            'Middle finger lands cleanly on 6.2 (F) over the Bar 2 F5 change',
            'Smooth dynamic phrasing leading into every chord resolution at 98 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1 (Am)', note: 'Pentatonic climb landing on the minor 3rd C (5.2).' },
            { bars: 'Bar 2 (F)', note: 'Targeted melodic step onto root F (6.2) right on the F5 chord.' },
            { bars: 'Bars 3–4 (G → Am)', note: 'Target 5th D (7.3) over G5, resolving triumphantly onto high root A (5.1).' },
          ],
        },
        zh: {
          title: '随和弦行进瞄准三和弦内音落点',
          summary: '在 Am → F → G → Am 进行上，将长音揉弦精准落于对应和弦内音（C、F、D、A），赋予独奏大师级和声逻辑。',
          theoryExplanation:
            '每个和弦都由根音、三音、五音构成。当你把乐句落点精准停在当前伴奏和弦的内音上——Am 落 C（5.2）、F 落 F（6.2）、G 落 D（7.3）、Am 落高音 A（5.1）——你的独奏立刻摆脱漫无目的的音阶堆砌，听起来像精心谱写的旋律。',
          mechanics: {
            frettingHand: '留意第 2 小节跳出五声音阶的妙笔：在 F5 和弦处用中指精准落上 B 弦 6 品（F 音），瞬间点亮和声色彩！',
            pickingHand: '第 1–2 拍铺垫八分音符触弦稍轻，第 3 拍目标和弦内音略微加深拨弦力度，让落点如花朵绽放。',
          },
          practiceSteps: [
            '在 70 BPM 下细听每小节目标音与伴奏的共鸣：Am→C（5.2）、F→F（6.2）、G→D（7.3）、Am→A（5.1）。',
            '重点感受第 2 小节中指按下 B 弦 6 品（F）与 F5 和弦融合的惊艳贴合度。',
            '将每小节前半句八分铺垫丝滑引导至第 3 拍二分揉弦目标音。',
            '提速至 98 BPM，即使独奏单轨回放也能清晰听出整段和弦走向。',
          ],
          commonMistakes: [
            {
              mistake: '受五声音阶惯性驱使，第 2 小节错按成 5.2 而漏掉绝妙的 6.2（F 音）。',
              fix: '提前预判第 2 小节和弦切入 F5，主动伸出中指落定 6.2。',
            },
            {
              mistake: '所有音符音量平淡无起伏，听不出目标音的归属感。',
              fix: '制造轻重层次：引导音流动轻盈，目标内音饱满深沉。',
            },
          ],
          checklist: [
            '四个和弦内音目标（5.2、6.2、7.3、5.1）饱满共鸣、揉弦稳定',
            '第 2 小节中指准确命中五声音阶外的色彩音 6.2（F）',
            '98 BPM 下强弱呼吸自然，和声导向一目了然',
          ],
          measureNotes: [
            { bars: '第 1 小节（Am）', note: '五声上行稳落小三音 C（B 弦 5 品）。' },
            { bars: '第 2 小节（F）', note: '精准命中 F 和弦根音 F（B 弦 6 品）。' },
            { bars: '第 3–4 小节（G→Am）', note: 'G 和弦落五音 D（G 弦 7 品），最终凯旋收于高音 A（1 弦 5 品）。' },
          ],
        },
      },
      {
        id: 'ch03-04-pre-bends-releases-slides',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 92,
        tuning: 'E Standard',
        techniques: ['Pre-Bend', 'Bend Release', 'Slides'],
        tracks: mkLeadTracks(
          `:4 7.3{b (4 4 0)} :8 5.3 7.4 :4 7.4{v} r | :4 8.2{b (4 4 0)} :8 5.2 7.3 :4 5.3{v} r | :8 5.3{sl} 7.3 8.3{sl} 7.3 :4 5.3 7.4 | :4 8.1{b (4 4 0)} :8 5.1 8.2 :2 10.2{v} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Vocal Pre-Bends, Slow Releases & Blue-Note Slides',
          summary:
            'Pre-bend silently up to target pitch before picking, then release smoothly downward for crying vocal drama.',
          theoryExplanation:
            'A pre-bend flips the normal bend on its head: you silently push the string up a full step BEFORE striking it with your pick, then slowly relax the bend back to its resting fret. That downward weeping pitch curve is one of the most emotive lead devices in rock and heavy metal ballads.',
          mechanics: {
            frettingHand:
              'Push G-string fret 7, B-string fret 8, or high-E fret 8 silently to full-step tension using three stacked fingers, pick cleanly at the peak, and control the descent smoothly without letting the string snap loose.',
            pickingHand:
              'Keep the string dead silent while pre-bending by lightly touching it with the pick until the exact instant you strike beat 1.',
          },
          practiceSteps: [
            'Practice the silent pre-bend accuracy first at 64 BPM: bend G-7 silently, pick it, and verify it matches fret 9 immediately on attack!',
            'Release smoothly over beat 1 so the pitch glides downward into `5.3 → 7.4`.',
            'In Bar 3, glide smoothly through the blue note slide (`7→8→7`) with zero pick stutter.',
            'Finish strong on Bar 4’s high-E pre-bend release resolving to a singing B-10 A root at 92 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Accidentally sounding the string while bending it up, ruining the surprise of the pre-bend.',
              fix: 'Rest your right palm/pick gently on the string while pushing it silently into position, then lift and strike cleanly.',
            },
            {
              mistake: 'Under-estimating the silent bend height because you cannot hear it rising.',
              fix: 'Trust your three-finger wrist rotation muscle memory from Chapter 1 and verify with a quick pitch check against fret 9/10.',
            },
          ],
          checklist: [
            'Pre-bends on 7.3, 8.2, and 8.1 start silently and strike cleanly right on target pitch',
            'Downward releases glide smoothly like a human voice without snapping back',
            'Expressive phrasing across all 4 bars at 92 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Silent full-step pre-bends on G-7 and B-8 released smoothly into Box-1 resolutions.' },
            { bars: 'Bar 3', note: 'Fluid melodic slide phrase brushing through the b5 blue note (8.3).' },
            { bars: 'Bar 4', note: 'Dramatic high-E pre-bend release gliding home to the 10th-fret A root.' },
          ],
        },
        zh: {
          title: '泣诉预推弦、缓释还原与蓝调滑音',
          summary: '先静默预推至目标音高再拨响缓释回落，奏出摇滚与金属抒情独奏中最动人的哭泣人声弧线。',
          theoryExplanation:
            '预推弦（Pre-Bend）将常规推弦逆向运用：在拨片触弦前先无声把琴弦推满全音，拨响瞬间直接从高音顶点缓缓松落回原品。这种哀婉下行滑落的音高曲线，是重金属抒情与布鲁斯摇滚最具感染力的绝技之一。',
          mechanics: {
            frettingHand: '三指合力静默将 G 弦 7 品、B 弦 8 品或 1 弦 8 品预先推至全音顶点，拨响后匀速可控地放松回落，切忌突然撒手弹回。',
            pickingHand: '预推准备阶段用拨片或掌缘轻贴琴弦彻底消音，直到第 1 拍瞬间果断拨响顶点音。',
          },
          practiceSteps: [
            '在 64 BPM 下检验静默预推音准：无声推起 G 弦 7 品再拨响，第一时间确认它与 9 品完全同音！',
            '在第 1 拍内匀速放落还原，顺畅衔接 5.3 → 7.4。',
            '第 3 小节柔和滑过 b5 蓝调音（7→8→7），保持线条如丝绸般连贯。',
            '提速至 92 BPM，饱满完成第 4 小节 1 弦高音预推释放并收于 10 品 A 根音。',
          ],
          commonMistakes: [
            {
              mistake: '静默预推时不小心带响了上行过程，破坏了“从天而降”的戏剧感。',
              fix: '左手预推时右手拨片先轻搭琴弦止音，到达目标拍点瞬间再利落起拨。',
            },
            {
              mistake: '因为听不到上推过程导致盲推音准偏低。',
              fix: '反复对照 9 品/10 品实音，将全音推弦的手腕旋转角度固化为肌肉记忆。',
            },
          ],
          checklist: [
            '7.3、8.2、8.1 预推弦起手无声、落拨瞬间即精准命中目标全音',
            '下行释放匀速柔顺如人声泣诉，无生硬回弹',
            '92 BPM 下 4 小节情感饱满、滑音流畅',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: 'G 弦 7 品与 B 弦 8 品静默全音预推释放落回主音区。' },
            { bars: '第 3 小节', note: '轻掠 b5 蓝调音（8.3）的丝滑滑音过渡句。' },
            { bars: '第 4 小节', note: '1 弦高音预推释放，深情收束于 B 弦 10 品根音 A。' },
          ],
        },
      },
      {
        id: 'ch03-05-quarter-triplets-call-response',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 96,
        tuning: 'E Standard',
        techniques: ['Quarter-Note Triplets', 'Call & Response', 'Blues Phrasing'],
        tracks: mkLeadTracks(
          `:4{tu 3} 7.3{b (0 4)} 5.2 8.2 :4 5.1{v} r | :8 r 8.2 7.3 5.3 :4 7.4{v} r | :4{tu 3} 8.2{b (0 4)} 8.1 5.1 :4{tu 3} 8.2 7.3 5.3 | :8 7.4 5.3 7.3{b (0 2)} 5.3 :2 7.4{v} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Quarter-Note Triplets & Call-and-Response Phrasing',
          summary:
            'Float majestically across the beat with 3-against-2 quarter-note triplets and build conversational call-and-response solo motifs.',
          theoryExplanation:
            'A quarter-note triplet squeezes three evenly spaced notes across two full beats ("1 - trip - let" spanning beats 1 and 2). That wide, floating polyrhythm momentarily suspends gravity over the steady 4/4 rock pulse—a signature phrasing trick of classic blues-metal soloists.',
          mechanics: {
            frettingHand:
              'Because quarter-note triplets move at a relaxed pace, pour extra vibrato and bend expression into every single note rather than rushing.',
            pickingHand:
              'Feel the underlying eighth-note triplet grid (`1-trip-let 2-trip-let`) and strike every second subdivision: **1** - trip - **let** - 2 - **trip** - let.',
          },
          practiceSteps: [
            'Clap the 3-against-2 rhythm slowly at 68 BPM while counting two sets of eighth-note triplets: hit on **1**, **let** (of 1), and **trip** (of 2).',
            'Practice Bar 1 ("Call"): float through the quarter-note triplet (`7.3 bend → 5.2 → 8.2`) into high A vibrato (`5.1`) and a beat-4 rest.',
            'Practice Bar 2 ("Response"): answer warmly on the "&" of beat 1 resolving down to the A root (`7.4`).',
            'In Bar 3, ride back-to-back quarter-note triplets across the entire measure before resolving smoothly in Bar 4 at 96 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing quarter-note triplets like dotted-eighth + dotted-eighth + eighth (uneven galloping instead of 3 equal steps).',
              fix: 'Count the hidden eighth-note triplet grid ("1-ta-la 2-ta-la") and accent every other syllable so all three hits space equally.',
            },
            {
              mistake: 'Losing beat 3 after finishing the first quarter-note triplet.',
              fix: 'Tap your foot firmly on beat 1 and beat 3—your 3-note phrase always finishes just before beat 3 lands.',
            },
          ],
          checklist: [
            'Quarter-note triplets space all 3 notes evenly across 2 full beats',
            'Clear conversational balance between Bar 1 (Call) and Bar 2 (Response)',
            'Bar 3 continuous back-to-back quarter-note triplets resolve cleanly on Bar 4 beat 1 at 96 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1 (Call)', note: 'Floating quarter-note triplet motif over beats 1–2 resolving to high A + rest.' },
            { bars: 'Bar 2 (Response)', note: 'Relaxed upbeat eighth-note answer settling down onto 4th-string A.' },
            { bars: 'Bars 3–4', note: 'Double quarter-note triplet cascade gliding into a bluesy half-step bend finale.' },
          ],
        },
        zh: {
          title: '四分三连音与问答式分句动机',
          summary: '用宽广悬浮的“三对二”四分三连音打破常规律动，构建充满对话感的问答式主奏乐句。',
          theoryExplanation:
            '四分三连音是在两拍内均匀塞入三个音符（跨第 1、2 拍的 3 对 2 复节奏）。这种舒展漂浮的跨拍拉扯感，能在稳固的 4/4 摇滚拍点上瞬间制造出失重般的戏剧张力，是殿堂级摇滚主奏手最爱用的高级分句手法。',
          mechanics: {
            frettingHand: '四分三连音时值舒展从容，切忌匆忙，把更多推弦韵味与饱满触感倾注到每一个音里。',
            pickingHand: '心中默念两组八分三连音（1-2-3 4-5-6），精准击打第 **1**、**3**、**5** 三个等距落点。',
          },
          practiceSteps: [
            '先在 68 BPM 下用拍手练熟 3 对 2：口数“大大大 大大大”，只拍第 1、3、5 声。',
            '练熟第 1 小节（问句）：以四分三连音优雅跨过前两拍，第 3 拍落上高音 A 揉弦、第 4 拍留白。',
            '练熟第 2 小节（答句）：在反拍轻巧切入，温润落回 4 弦 7 品根音 A。',
            '第 3 小节连贯驾驭整小节两组四分三连音，于 96 BPM 顺畅衔接第 4 小节布鲁斯收尾。',
          ],
          commonMistakes: [
            {
              mistake: '把四分三连音弹成不均匀的附点节奏，失去均匀的漂浮美感。',
              fix: '借助底层 6 份八分三连音网格（打 1、3、5）确保三音完全等距。',
            },
            {
              mistake: '跨完三连音后找不到第 3 拍落点。',
              fix: '双脚始终稳踩 1、2、3、4 正拍，三个悬浮音后紧接着就迎来第 3 拍。',
            },
          ],
          checklist: [
            '四分三连音三音严格等距横跨两拍，悬浮感自然优雅',
            '第 1 小节“问”与第 2 小节“答”呼吸分明、相得益彰',
            '96 BPM 下第 3 小节双组四分三连音精准对接第 4 小节第 1 拍',
          ],
          measureNotes: [
            { bars: '第 1 小节（问句）', note: '前两拍悬浮四分三连音落定高音 A 并休止留白。' },
            { bars: '第 2 小节（答句）', note: '反拍柔和回应落回 4 弦根音 A。' },
            { bars: '第 3–4 小节', note: '双组连续四分三连音瀑布滑入布鲁斯半音推弦收尾。' },
          ],
        },
      },
      {
        id: 'ch03-06-ch03-solo-study',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 98,
        tuning: 'E Standard',
        techniques: ['Blues Scale', 'Half-Step Bend', 'Pre-Bend', 'Quarter-Note Triplets', 'Solo Etude'],
        tracks: mkLeadTracks(
          `:8 5.4 7.4 5.3 7.3{b (0 2)} :4 5.3 :4 5.2{v} | :4 7.3{b (4 4 0)} :8 5.3 7.4 :4 6.2{v} r | :8 5.3 7.3 8.3 7.3 5.3 8.2 :4 7.3{v} | :4{tu 3} 8.2{b (0 4)} 8.1 5.1 :4 7.4{v} r | :4 8.2{b (4 4 0)} :8 5.2 7.3 8.3 7.3 :4 5.3{v} | :8 5.3 7.3 5.2 6.2 :4 7.2{b (0 2)} 8.2{b (0 4)} | :4{tu 3} 8.1{b (0 4)} 5.1 8.2 :4{tu 3} 7.3 8.3 5.3 | :8 7.4 5.3 7.3{b (0 2)} 5.3 :2 5.1{v} |`,
          `:1 (5.6 7.5 7.4) | :1 (1.6 3.5 3.4) | :1 (3.6 5.5 5.4) | :1 (5.6 7.5 7.4) | :1 (5.6 7.5 7.4) | :1 (1.6 3.5 3.4) | :2 (3.6 5.5 5.4) (0.6 2.5 2.4) | :1 (5.6 7.5 7.4) |`,
          `:1 5.4 | :1 1.4 | :1 3.4 | :1 5.4 | :1 5.4 | :1 1.4 | :2 3.4 0.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Chapter 3 Solo Study: Blue Steel Lament',
          summary:
            'Weave b5 blue notes, half-step bends, pre-bend releases, triad chord-tone targets, and floating quarter-note triplets into a soulful 8-bar blues-metal solo.',
          theoryExplanation:
            'Every bar of this slow-burning Am → F → G → Am ballad solo tells an emotional story. Notice how Bar 1 lands on Am’s minor 3rd (C, 5.2), Bar 2 opens with a weeping pre-bend release before hitting F’s root (6.2), Bar 3 snakes through the b5 blue note (8.3) to G’s 5th (D, 7.3), and Bar 7 surges with back-to-back quarter-note triplets before resolving triumphantly to high A (5.1).',
          mechanics: {
            frettingHand:
              'Treat every bend—half-step (`7.3`, `7.2`), full-step (`8.2`, `8.1`), and silent pre-bend (`7.3`, `8.2`)—with vocal intention and rock-steady pitch accuracy.',
            pickingHand:
              'Play with rich dynamic shading: whisper softly on pre-bend releases and dig deep into Bar 7’s soaring quarter-note triplet climax.',
          },
          practiceSteps: [
            'Learn Bars 1–4 at 72 BPM focusing on the chord-tone landing notes (5.2 over Am, 6.2 over F, 7.3 over G, 7.4 over Am).',
            'Isolate Bar 6 to nail the smooth half-step (7.2) → full-step (8.2) bend climb over the F5 harmony.',
            'Practice Bar 7’s full-measure quarter-note triplet cascade (`8.1 bend → 5.1 → 8.2 | 7.3 → 8.3 → 5.3`) so it glides effortlessly into Bar 8.',
            'Bring the full 8-bar solo up to 98 BPM and pour real feeling into every vibrato tail.',
          ],
          commonMistakes: [
            {
              mistake: 'Rushing through slow-tempo blues phrasing because the BPM feels comfortable.',
              fix: 'Lean slightly back into the pocket—slower solos demand even greater timing poise and pitch precision.',
            },
            {
              mistake: 'Mixing up the pre-bend release in Bar 5 with a standard upward bend.',
              fix: 'Pre-bend B-string fret 8 silently during Bar 4’s beat-4 rest so you hit the weeping downward release right on Bar 5 beat 1.',
            },
          ],
          checklist: [
            'All chord-tone targets (C, F, D, A) ring with expressive, controlled vibrato',
            'Silent pre-bend releases (Bars 2 and 5) and half/full bends all hit exact pitch',
            'Quarter-note triplets (Bars 4 and 7) float smoothly across the 98 BPM groove',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Half-step blue bend into C target, followed by silent pre-bend release into F target (6.2).' },
            { bars: 'Bars 3–4', note: 'b5 blue-note swirl resolving to D (7.3) and floating quarter-note triplet turnaround.' },
            { bars: 'Bars 5–6', note: 'B-8 pre-bend release and climbing half-step → full-step tension over F5.' },
            { bars: 'Bars 7–8', note: 'Double quarter-note triplet climax resolving with blues inflection onto high A (5.1).' },
          ],
        },
        zh: {
          title: '第 3 章独奏练习曲：蓝钢挽歌',
          summary: '将 b5 蓝调音、半音推弦、预推弦释放、和弦内音落点与悬浮四分三连音融汇为深情炽热的 8 小节重型布鲁斯独奏。',
          theoryExplanation:
            '这首慢燃的 Am → F → G → Am 抒情金属独奏句句有戏：第 1 小节落于 Am 小三音 C（5.2），第 2 小节以泣诉预推弦开场并命中 F 根音（6.2），第 3 小节穿过 b5 蓝调音（8.3）落定 G 五音 D（7.3），第 7 小节以整小节双组四分三连音引爆高潮并高亢收于高音 A（5.1）。',
          mechanics: {
            frettingHand: '精准区分每一次半音推弦（7.3、7.2）、全音推弦（8.2、8.1）与静默预推弦（7.3、8.2），让琴弦像人声般歌唱。',
            pickingHand: '塑造丰富强弱层次：预推释放段落温婉深沉，第 7 小节三连音高潮段落果断厚重。',
          },
          practiceSteps: [
            '在 72 BPM 下精练第 1–4 小节，清晰听辨四个和弦内音落点（5.2、6.2、7.3、7.4）的和谐共鸣。',
            '单独打磨第 6 小节在 F5 和弦上由半音推弦（7.2）紧接全音推弦（8.2）的层层递进。',
            '反复练习第 7 小节双组四分三连音瀑布，保证丝滑衔接至第 8 小节。',
            '将全曲推至 98 BPM，用心赋予每一个长音揉弦饱满的情感生命力。',
          ],
          commonMistakes: [
            {
              mistake: '因速度不快而心急抢拍，把抒情布鲁斯弹得急躁。',
              fix: '刻意稳坐拍子后沿，慢速独奏恰恰最考验音准控制与从容呼吸。',
            },
            {
              mistake: '第 5 小节忘做预推而弹成普通上推。',
              fix: '正好利用第 4 小节第 4 拍的休止空隙静默预推好 B 弦 8 品，第 5 小节第 1 拍准时拨响释放！',
            },
          ],
          checklist: [
            '所有和弦内音落点（C、F、D、A）揉弦饱满富有感染力',
            '第 2、5 小节静默预推弦与全部半/全音推弦音准精准',
            '98 BPM 下第 4、7 小节四分三连音舒展悬浮、首尾一气呵成',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '半音蓝调推弦落定 C，接静默预推释放精准命中 F（6.2）。' },
            { bars: '第 3–4 小节', note: 'b5 蓝调音回旋落定 D（7.3），再以四分三连音优雅回转。' },
            { bars: '第 5–6 小节', note: 'B 弦 8 品预推释放，接 F5 上的半音→全音层进推弦。' },
            { bars: '第 7–8 小节', note: '双组四分三连音巅峰倾泻，最终高亢落定高音 A（5.1）。' },
          ],
        },
      },
    ],
  },
];
