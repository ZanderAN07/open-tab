/**
 * Heavy Metal Rhythm Guitar — Vol. 1 (Chapters 4–6, 15 exercises, EN + zh-CN)
 */

const mkTracks = (gtrTex, bassTex, gtrInstrument = 30, gtrName = 'Rhythm Guitar') => [
  { name: gtrName, instrument: gtrInstrument, tex: gtrTex },
  { name: 'Electric Bass', instrument: 34, isBass: true, tex: bassTex },
];

export const RHYTHM_VOL1_CH4_6 = [
  // ============================ CHAPTER 4 ============================
  {
    id: 'ch04',
    number: 4,
    en: {
      title: 'Chapter 4 — Fourth Dyads & Syncopation',
      summary:
        'Add inverted fourth-interval dyads, upbeat syncopation, classic hard-rock comping, 12-bar turnarounds, and a full Chapter 4 rhythm study.',
      overview:
        'Chapter 4 expands both your harmonic vocabulary and rhythmic pocket. By inverting a power chord so the fifth sits underneath the root, you unlock punchy fourth-interval dyads made famous in classic hard rock and metal. Combined with upbeat syncopation, comping grooves, and a 12-bar turnaround framework, your riffs gain swagger, lift, and unmistakable forward drive.',
      keyConcepts: [
        'Form inverted fourth dyads on adjacent strings at the same fret using a flattened index or ring finger.',
        'Feel upbeat syncopation by anticipating beats 2, 3, or 4 on the "&" subdivision and sustaining across the downbeat.',
        'Blend open-string pedal roots with upper fourth dyads for classic hard-rock comping clarity.',
        'Navigate a 12-bar rock/metal form (I–IV–V) with tight turnarounds that launch back to bar 1.',
      ],
    },
    zh: {
      title: '第 4 章 — 四度双音与切分节奏',
      summary:
        '掌握转位四度双音、反拍切分律动、经典硬摇滚伴奏型、12 小节回转进行与第 4 章节奏实战练习曲。',
      overview:
        '第 4 章同时拓展你的和声色彩与节奏律动。将强力和弦转位使五音位于根音下方，即可获得硬摇滚与金属乐中极具冲击力的四度双音。再结合跨拍反拍切分、经典伴奏型与 12 小节回转结构，你的节奏 Riff 将拥有更强的推进感与摇滚张力。',
      keyConcepts: [
        '用微平放的食指或无名指在相邻两弦同品构建转位四度双音。',
        '通过抢占反拍（“&”）并延音跨过正拍，建立精准的反拍切分律动感。',
        '将低音空弦持续音与中音区四度双音结合，塑造通透的硬摇滚伴奏层次。',
        '熟练驾驭 12 小节摇滚/金属曲式（I–IV–V）及其结尾回转乐句。',
      ],
    },
    exercises: [
      {
        id: 'ch04-01-fourth-dyads-foundation',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 104,
        tuning: 'E Standard',
        techniques: ['Fourth Dyads', 'Finger Barre', 'Rock Riffs'],
        tracks: mkTracks(
          `:4 (5.4 5.3) (7.4 7.3) :8 (5.4 5.3) (7.4 7.3) :4 (5.4 5.3) | :4 (2.4 2.3) (5.4 5.3) :2 (7.4 7.3) | :8 (5.4 5.3) (5.4 5.3) (7.4 7.3) (5.4 5.3) :4 (2.4 2.3) (0.4 0.3) | :4 (2.4 2.3) (5.4 5.3) :2 (7.4 7.3) |`,
          `:4 5.3 7.3 :8 5.3 7.3 :4 5.3 | :4 2.3 5.3 :2 7.3 | :8 5.3 5.3 7.3 5.3 :4 2.3 0.3 | :4 2.3 5.3 :2 7.3 |`,
        ),
        en: {
          title: 'Inverted Fourth Dyads on Strings 4 & 3',
          summary:
            'Play punchy same-fret fourth dyads across frets 0, 2, 5, and 7 on the D and G strings with crisp muting on outer strings.',
          theoryExplanation:
            'When you invert a perfect fifth (root on bottom, fifth on top), it becomes a perfect fourth (fifth on bottom, root on top). On standard guitar tuning, strings 4 and 3 are tuned a fourth apart—meaning any two notes at the same fret form an instant, thick rock dyad that cuts straight through a band mix.',
          mechanics: {
            frettingHand:
              'Flatten the pad of your index finger across strings 4 and 3 at frets 2 and 5, and use your ring finger for fret 7; let your fingertips touch the 5th string lightly while your finger underside silences strings 2 and 1.',
            pickingHand:
              'Keep downstrokes compact and centered over strings 4 and 3 so the low E and high B strings never ring.',
          },
          practiceSteps: [
            'Practice the 5th-to-7th fret hand switch slowly at 75 BPM using index (fret 5) and ring (fret 7) mini-barres.',
            'Check that both notes in every dyad ring at equal volume—no weak G string or buzzing D string.',
            'In Bar 3, keep the shift from fret 2 to open strings (0/0) crisp without letting the A string vibrate.',
            'Ramp smoothly from 75 BPM up to 104 BPM while maintaining clean two-string isolation.',
          ],
          commonMistakes: [
            {
              mistake: 'Accidentally barring the B string too, creating an unintended chord wash.',
              fix: 'Lift the lower knuckle slightly so the index pad presses strings 4–3 cleanly while merely resting against string 2.',
            },
            {
              mistake: 'Sliding the index finger for every single fret instead of assigning ring finger to fret 7.',
              fix: 'Anchor index on fret 5 and drop the ring finger onto fret 7 for faster, tighter shifts.',
            },
          ],
          checklist: [
            'Both D and G string pitches sound balanced on every dyad',
            'Strings 6, 5, 2, and 1 remain completely silent throughout all 4 bars',
            'Clean mini-barre transitions between frets 0, 2, 5, and 7 at 104 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Core fourth-dyad vocabulary between frets 2, 5, and 7.' },
            { bars: 'Bars 3–4', note: 'Eighth-note phrasing descending to open D/G dyad and climbing back to A/D (fret 7).' },
          ],
        },
        zh: {
          title: '4 弦与 3 弦转位四度双音基础',
          summary: '在 D 弦和 G 弦的 0、2、5、7 品奏出饱满有力的同品四度双音，同时彻底护住上下邻弦。',
          theoryExplanation:
            '把强力和弦（根音在下、五音在上）倒转后，五音在下、根音在上即构成纯四度双音。标准调弦下 4 弦与 3 弦正好相差纯四度，因此同品双按就能获得穿透力极强的经典硬摇滚音色。',
          mechanics: {
            frettingHand: '用食指指腹小横按 4、3 弦的 2 品和 5 品，无名指小横按 7 品；指尖微触 5 弦护弦，指腹下缘轻搭 2、1 弦消音。',
            pickingHand: '收窄右手下拨范围，精准集中在 4、3 两根弦上，避免扫到低音 E 弦或高音 B 弦。',
          },
          practiceSteps: [
            '在 75 BPM 下慢练食指（5 品）与无名指（7 品）小横按之间的快速切换。',
            '逐拍检查双音中两根弦的音量是否均衡，确保 G 弦不发虚、D 弦不打品。',
            '第 3 小节从 2 品切到 0 品空弦双音时，保持 5 弦安静不串音。',
            '确认两弦音色干净集中后，使用渐进变速从 75 BPM 推升至 104 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '小横按压太死顺带按响了 2 弦，导致和声浑浊。',
              fix: '微抬第一指节，仅用指腹压实 4、3 弦，对 2 弦保持轻触止音即可。',
            },
            {
              mistake: '所有品位都只靠食指来回滑，速度一快就错位。',
              fix: '食指稳守 5 品，用无名指负责 7 品双音，换把更紧凑。',
            },
          ],
          checklist: [
            '每个四度双音中 D 弦与 G 弦发音均衡清晰',
            '4 小节全程 6、5、2、1 弦保持彻底静音',
            '104 BPM 下 0、2、5、7 品小横按切换利落稳健',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '2、5、7 品核心四度双音手型建立。' },
            { bars: '第 3–4 小节', note: '八分音符下行至空弦双音再回升至 7 品收束。' },
          ],
        },
      },
      {
        id: 'ch04-02-tied-upbeat-syncopation',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Syncopation', 'Upbeat Accents', 'Power Chords'],
        tracks: mkTracks(
          `:8 (0.6 2.5) (0.6 2.5) (3.6 5.5) :4 (5.6 7.5) :8 (3.6 5.5) :4 (0.6 2.5) | :8 (0.6 2.5) (0.6 2.5) (5.6 7.5) :4 (3.6 5.5) :8 (2.5 4.4) :4 (0.6 2.5) | :8 (0.6 2.5) (3.6 5.5) :4 (5.6 7.5) :8 (3.6 5.5) (5.6 7.5) :4 (7.6 9.5) | :8 (5.6 7.5) (3.6 5.5) :4 (0.6 2.5) :8 (3.6 5.5) :4 (0.6 2.5) :8 r |`,
          `:8 0.4 0.4 3.4 :4 5.4 :8 3.4 :4 0.4 | :8 0.4 0.4 5.4 :4 3.4 :8 2.3 :4 0.4 | :8 0.4 3.4 :4 5.4 :8 3.4 5.4 :4 7.4 | :8 5.4 3.4 :4 0.4 :8 3.4 :4 0.4 :8 r |`,
        ),
        en: {
          title: 'Upbeat Anticipation & Cross-Beat Syncopation',
          summary:
            'Strike accented power chords on the "&" of beat 2 and sustain cleanly across beat 3 to generate authentic rock syncopation.',
          theoryExplanation:
            'Syncopation happens when a strong musical accent lands on an unexpected weak subdivision (like the "&" of 2) and holds across the expected downbeat (beat 3). That slight rhythmic "push" creates urgency and groove—it is the rhythmic engine behind countless stadium rock and classic metal anthems.',
          mechanics: {
            frettingHand:
              'Hold the anticipated chord firmly through the silent downbeat so it rings full value rather than cutting off prematurely.',
            pickingHand:
              'Keep your strumming forearm swinging continuously in steady eighth notes—ghost-strum the air on the tied downbeat so your internal pulse never loses track of beat 3.',
          },
          practiceSteps: [
            'Count "1-& 2-& (3)-& 4-&" aloud at 76 BPM and clap the rhythm before playing.',
            'In Bar 1, strike A5 (5/7) on the "&" of beat 2 with a confident upstroke or accented downstroke and let it ring through beat 3.',
            'Keep tapping your foot strictly on beats 1, 2, 3, and 4—do not let your foot jump onto the "&" accent.',
            'Ramp from 76 BPM to 108 BPM while keeping Bar 4’s final eighth-note rest razor sharp.',
          ],
          commonMistakes: [
            {
              mistake: 'Rushing beat 3 because the downbeat has no new pick attack.',
              fix: 'Keep your right wrist moving down through empty air on beat 3 as a physical metronome.',
            },
            {
              mistake: 'Shortening the syncopated chord into an eighth note instead of holding a full quarter-note duration.',
              fix: 'Count the silent beat inside the sustain ("2-& [3] -&") before releasing to the next chord.',
            },
          ],
          checklist: [
            'Foot stays locked on beats 1–2–3–4 while chords anticipate beat 3 cleanly',
            'Syncopated quarter notes sustain their full value across the downbeat',
            'All 4 bars groove evenly at 108 BPM without speeding up on ties',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Core anticipation on the "&" of beat 2 sustaining across beat 3.' },
            { bars: 'Bar 3', note: 'Earlier syncopation on the "&" of beat 1 launching up to B5 (7/9).' },
            { bars: 'Bar 4', note: 'Double push resolving back to E5 with a sharp final eighth-note cutoff.' },
          ],
        },
        zh: {
          title: '反拍抢拍与跨正拍切分律动',
          summary: '在第 2 拍反拍（&）果断击响强力和弦并延音跨过第 3 拍正拍，掌握地道的摇滚切分推力。',
          theoryExplanation:
            '切分的核心在于把重音前置到弱拍（如第 2 拍的“&”）并延音跨过原本该落重音的正拍（第 3 拍）。这种“提前一步落点”会立刻带来强烈的律动张力，是经典重金属与体育场摇滚 Riff 的灵魂所在。',
          mechanics: {
            frettingHand: '抢拍和弦按实不松劲，确保它在跨过无拨弦的第 3 拍时饱满延音，不要提前泄力。',
            pickingHand: '右前臂保持稳定的八分音符上下律动，跨过正拍时做“空扫”动作维持内部拍感不偏移。',
          },
          practiceSteps: [
            '在 76 BPM 下先口数“1-& 2-& (3)-& 4-&”并用拍手打通切分节奏。',
            '第 1 小节在第 2 拍反拍击响 A5（5/7），并让它顺畅延音穿过第 3 拍。',
            '脚打拍子严格踩在 1、2、3、4 正拍上，切忌跟着反拍和弦跑偏。',
            '从 76 BPM 逐步加速到 108 BPM，同时保证第 4 小节结尾八分休止干脆利落。',
          ],
          commonMistakes: [
            {
              mistake: '正拍没有拨弦动作导致心里抢拍、越弹越快。',
              fix: '右手在第 3 拍正拍做一个空下摆动作，把身体变成节拍器。',
            },
            {
              mistake: '把跨拍四分音符弹短成八分音符，切分感丢失。',
              fix: '默数延音内部的隐藏正拍（“2-& [3] -&”），等满时值再换下一个和弦。',
            },
          ],
          checklist: [
            '脚踩 1–2–3–4 正拍稳固不动，反拍和弦精准提前落点',
            '跨拍切分和弦延音饱满完整不提前断音',
            '108 BPM 下 4 小节切分律动自然流畅不抢拍',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '第 2 拍反拍抢拍延音跨过第 3 拍的基础切分。' },
            { bars: '第 3 小节', note: '提前至第 1 拍反拍切分并一路推进至 B5（7/9）。' },
            { bars: '第 4 小节', note: '双切分呼应回归 E5，结尾干脆收束。' },
          ],
        },
      },
      {
        id: 'ch04-03-classic-rock-comping',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Fourth Dyads', 'Open Pedal', 'Comping'],
        tracks: mkTracks(
          `:8 (0.5 2.4) 0.5{pm} (5.4 5.3) :4 (7.4 7.3) :8 0.5{pm} (5.4 5.3) (2.4 2.3) | :8 (0.5 2.4) 0.5{pm} (5.4 5.3) :4 (2.4 2.3) :8 0.5{pm} (5.4 5.3) (7.4 7.3) | :8 (0.5 2.4) 0.5{pm} (5.4 5.3) :4 (7.4 7.3) :8 (5.4 5.3) (2.4 2.3) (0.5 2.4) | :4 (3.6 5.5) (2.5 4.4) :8 (0.5 2.4) 0.5{pm} :4 (0.5 2.4) |`,
          `:8 0.3 0.3 5.3 :4 7.3 :8 0.3 5.3 2.3 | :8 0.3 0.3 5.3 :4 2.3 :8 0.3 5.3 7.3 | :8 0.3 0.3 5.3 :4 7.3 :8 5.3 2.3 0.3 | :4 3.4 2.3 :8 0.3 0.3 :4 0.3 |`,
        ),
        en: {
          title: 'Classic Hard-Rock Comping: Open A Pedal + 4th Dyads',
          summary:
            'Weave palm-muted open A pedal notes underneath syncopated fourth dyads on strings 4 and 3 for a driving classic-rock rhythm groove.',
          theoryExplanation:
            'Alternating a low open A pedal (string 5) against moving fourth dyads on strings 4 and 3 creates an implied A7 / A-Dorian harmony without ever needing bulky barre chords. Because the open A stays anchored below while the dyads syncopate above, a single guitar sounds huge and articulated.',
          mechanics: {
            frettingHand:
              'Keep your index finger hovering near frets 2 and 5 on strings 4–3 while leaving string 5 completely open to ring freely on pedal hits.',
            pickingHand:
              'Drop your palm edge onto the bridge briefly for each single muted A string chug, then lift instantly so every fourth dyad pops bright and unmuted.',
          },
          practiceSteps: [
            'Isolate Bar 1 at 80 BPM, paying special attention to the palm-mute → open dyad contrast on beats 1& and 2.',
            'Ensure your fretting hand never touches the open A string during the 5th- and 7th-fret dyads.',
            'Lock Bar 4’s G5 → B5 → A5 cadence tightly with the bass line.',
            'Bring the riff up to 112 BPM with relaxed wrist snaps and punchy dynamic contrast.',
          ],
          commonMistakes: [
            {
              mistake: 'Leaving the palm glued to the strings so the fourth dyads sound dull and muffled.',
              fix: 'Lift the palm edge cleanly off the bridge before every dyad strike so only the single 0.5 pedal note is muted.',
            },
            {
              mistake: 'Letting the open A string bleed over into the Bar 4 G5 (3/5) chord.',
              fix: 'Mute the A string immediately with your ring finger/palm as you land on G5.',
            },
          ],
          checklist: [
            'Sharp contrast between palm-muted A pedal chugs and bright ringing 4th dyads',
            'Syncopated quarter-note dyads on beat 2& hold full duration',
            'Clean transition into the Bar 4 G5–B5–A5 turnaround at 112 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Open A pedal punctuated by syncopated 5th-, 7th-, and 2nd-fret fourth dyads.' },
            { bars: 'Bars 3–4', note: 'Descending dyad phrase resolving via G5 → B5 back to open A5.' },
          ],
        },
        zh: {
          title: '经典硬摇滚伴奏：空弦 A 持续音 + 四度双音',
          summary: '将 5 弦空弦闷音持续音与 4、3 弦切分四度双音交织，奏出经典硬摇滚风格的宽厚律动。',
          theoryExplanation:
            '在低音空弦 A 持续音之上移动 4、3 弦四度双音，无需厚重的大横按就能营造出极具律动感的硬摇滚和声层次。低音稳如磐石、中音切分跳跃，一把吉他即可撑起完整乐队感。',
          mechanics: {
            frettingHand: '食指随时待命于 4、3 弦 2 品与 5 品附近，同时让出空间保证 5 弦空弦在需要时畅通无阻。',
            pickingHand: '单音空弦 A 下拨瞬间轻贴琴桥做闷音，紧接着立刻抬掌让四度双音明亮开放地弹出。',
          },
          practiceSteps: [
            '在 80 BPM 下精练第 1 小节，重点打磨“闷音单音 → 开放双音”的明暗反差。',
            '弹奏 5 品与 7 品四度双音时，注意左手不要误触正在震动的 5 弦。',
            '将第 4 小节 G5 → B5 → A5 收束句与贝斯低音严密咬合。',
            '逐步提速至 112 BPM，保持手腕松弛与清晰的强弱动态。',
          ],
          commonMistakes: [
            {
              mistake: '右手掌心一直贴着琴桥不抬起，导致四度双音发闷失去亮度。',
              fix: '只在单音 0.5 处轻压闷音，击打双音瞬间明确抬掌释放共鸣。',
            },
            {
              mistake: '进入第 4 小节 G5 时 5 弦空弦余音未止造成和声浑浊。',
              fix: '落向 G5 的瞬间同步以无名指或掌心止住 5 弦余音。',
            },
          ],
          checklist: [
            '闷音空弦 A 与明亮开放四度双音之间对比鲜明',
            '第 2 拍反拍切分双音时值饱满不抢拍',
            '112 BPM 下顺利完成第 4 小节 G5–B5–A5 回转衔接',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '空弦 A 闷音与 5、7、2 品切分四度双音交替推进。' },
            { bars: '第 3–4 小节', note: '四度双音下行并通过 G5 → B5 稳健落回 A5。' },
          ],
        },
      },
      {
        id: 'ch04-04-twelve-bar-turnaround',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 116,
        tuning: 'E Standard',
        techniques: ['12-Bar Form', 'Fourth Dyads', 'Turnaround'],
        tracks: mkTracks(
          `:8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 5.4) (0.5 4.4) | :8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 2.4) (5.4 5.3) (7.4 7.3) :4 (5.4 5.3) | :8 (0.4 2.3) (0.4 2.3) (0.4 4.3) (0.4 2.3) (0.4 2.3) (0.4 4.3) (0.4 5.3) (0.4 4.3) | :8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 2.4) (0.5 2.4) (0.5 4.4) :4 (0.5 2.4) | :8 (0.6 2.5) (0.6 2.5) (0.6 4.5) (0.6 2.5) (0.4 2.3) (0.4 2.3) (0.4 4.3) (0.4 2.3) | :8 (0.5 2.4) 0.5{pm} (3.6 5.5) :4 (5.6 7.5) :8 (0.6 2.5) (0.6 2.5) :4 (0.6 2.5) |`,
          `:8 0.3 0.3 0.3 0.3 0.3 0.3 0.3 0.3 | :8 0.3 0.3 0.3 0.3 5.3 7.3 :4 5.3 | :8 0.2 0.2 0.2 0.2 0.2 0.2 0.2 0.2 | :8 0.3 0.3 0.3 0.3 0.3 0.3 :4 0.3 | :8 0.4 0.4 0.4 0.4 0.2 0.2 0.2 0.2 | :8 0.3 0.3 3.4 :4 5.4 :8 0.4 0.4 :4 0.4 |`,
        ),
        en: {
          title: 'Boogie-Metal I–IV–V Progression & Turnaround',
          summary:
            'Drive a classic rock-metal boogie pattern across A5 (I), D5 (IV), and E5 (V) with a punchy syncopated turnaround.',
          theoryExplanation:
            'The classic 5th-to-6th-to-b7th boogie stretch (frets 2 → 4 → 5 against an open root string) is the ancestor of heavy metal rhythm playing. Moving the identical shape across strings 5 (A), 4 (D), and 6 (E) builds rock-solid I–IV–V harmonic instincts and pinky independence.',
          mechanics: {
            frettingHand:
              'Keep your index anchored at fret 2 while stretching your ring finger to fret 4 and pinky to fret 5—pivot from the thumb behind the neck rather than collapsing your wrist.',
            pickingHand:
              'Drive steady, even eighth-note downstrokes across each two-string pair, keeping accents slightly heavier on beats 2 and 4.',
          },
          practiceSteps: [
            'Practice the 2–4–5 boogie stretch cleanly on the A/D string pair at 84 BPM before adding the string shifts.',
            'In Bar 2, switch smoothly from the boogie figure into the 5th/7th-fret fourth-dyad fill.',
            'In Bar 5, execute the fast E5 (V) → D5 (IV) jump across strings 6 and 4 without unwanted string ring.',
            'Loop all 6 bars (condensed I–IV–V form) up to 116 BPM so the Bar 6 turnaround launches seamlessly back into Bar 1.',
          ],
          commonMistakes: [
            {
              mistake: 'Lifting the index finger off fret 2 when reaching with the pinky to fret 5.',
              fix: 'Leave the index finger planted on fret 2 throughout the stretch so the return note is effortless.',
            },
            {
              mistake: 'Rushing the E5 → D5 change in Bar 5.',
              fix: 'Prepare your pick position over strings 4–3 during the last eighth note of beat 2.',
            },
          ],
          checklist: [
            'Index stays planted at fret 2 while ring (fret 4) and pinky (fret 5) stretch cleanly',
            'Smooth transitions between A5 (strings 5–4), D5 (strings 4–3), and E5 (strings 6–5)',
            'Bar 6 syncopated turnaround cycles effortlessly back into Bar 1 at 116 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'I chord (A) boogie riff accented with a 4th-dyad fill.' },
            { bars: 'Bars 3–4', note: 'IV chord (D) pattern returning cleanly to I (A).' },
            { bars: 'Bars 5–6', note: 'V (E) → IV (D) descent into a syncopated A–G–A–E turnaround.' },
          ],
        },
        zh: {
          title: '布吉金属 I–IV–V 进行与回转乐句',
          summary: '在 A5（I）、D5（IV）、E5（V）上弹奏经典布吉金属扩张指型，并接入紧凑的切分回转句。',
          theoryExplanation:
            '以空弦为根音、在上方弦做 2 → 4 → 5 品（五度→六度→小七度）扩张的布吉节奏型是重金属节奏的源头之一。将同一手型迁移至 5 弦（A）、4 弦（D）与 6 弦（E），能同时锻造 I–IV–V 和声听觉与小指独立伸展力。',
          mechanics: {
            frettingHand: '食指稳扎 2 品不动，无名指伸向 4 品、小指伸向 5 品；大拇指置于琴颈后方提供支点，避免塌腕。',
            pickingHand: '在每组双弦上保持均匀稳健的八分下拨，在第 2、4 拍略微加重营造摇滚律动。',
          },
          practiceSteps: [
            '先在 84 BPM 下把 A/D 双弦的 2–4–5 品扩张动作练到毫不费力，再加入跨弦转换。',
            '第 2 小节顺滑切入 5/7 品四度双音加花，保持双音饱满。',
            '第 5 小节从 6 弦 E5 快速跳至 4 弦 D5，及时护住 5 弦防止串音。',
            '循环练习全部 6 小节并逐步提速至 116 BPM，让第 6 小节回转句丝滑衔接回第 1 小节。',
          ],
          commonMistakes: [
            {
              mistake: '小指伸向 5 品时食指跟着翘离 2 品。',
              fix: '全程保留食指轻贴 2 品，回落时无需重新按弦，省力且精准。',
            },
            {
              mistake: '第 5 小节 E5 跳 D5 时右手扫偏弦。',
              fix: '在第 2 拍最后一拍提前将拨片轨迹对准 4、3 弦平面。',
            },
          ],
          checklist: [
            '食指稳守 2 品，无名指（4 品）与小指（5 品）扩张清晰不打品',
            'A5、D5、E5 三组双弦跨弦切换干净无空弦杂音',
            '116 BPM 下第 6 小节切分回转无缝循环回到第 1 小节',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: 'I 级（A）布吉节奏配四度双音加花。' },
            { bars: '第 3–4 小节', note: 'IV 级（D）移位后平稳回归 I 级（A）。' },
            { bars: '第 5–6 小节', note: 'V（E）→ IV（D）下行接入切分回转收束。' },
          ],
        },
      },
      {
        id: 'ch04-05-ch04-rhythm-study',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 118,
        tuning: 'E Standard',
        techniques: ['Fourth Dyads', 'Syncopation', 'Palm Muting', 'Etude'],
        tracks: mkTracks(
          `:8 (0.5 2.4) 0.5{pm} (5.4 5.3) :4 (7.4 7.3) :8 0.5{pm} (5.4 5.3) (2.4 2.3) | :8 (0.5 2.4) 0.5{pm} (3.6 5.5) :4 (5.6 7.5) :8 (3.6 5.5) :4 (0.5 2.4) | :8 (0.5 2.4) 0.5{pm} (5.4 5.3) :4 (7.4 7.3) :8 (5.4 5.3) (7.4 7.3) (9.4 9.3) | :8 (7.4 7.3) (5.4 5.3) :4 (2.4 2.3) :8 (0.5 2.4) 0.5{pm} :4 (0.5 2.4) | :8 (0.4 2.3) 0.4{pm} (5.3 5.2) :4 (7.3 7.2) :8 0.4{pm} (5.3 5.2) (2.3 2.2) | :8 (0.5 2.4) 0.5{pm} (5.4 5.3) :4 (7.4 7.3) :8 (5.4 5.3) (2.4 2.3) (0.5 2.4) | :8 (0.6 2.5) (0.6 2.5) (3.6 5.5) :4 (5.6 7.5) :8 (0.4 2.3) :4 (0.4 2.3) | :8 (0.5 2.4) 0.5{pm} (3.6 5.5) :4 (5.6 7.5) :8 (7.6 9.5) :4 (0.5 2.4) :8 r |`,
          `:8 0.3 0.3 5.3 :4 7.3 :8 0.3 5.3 2.3 | :8 0.3 0.3 3.4 :4 5.4 :8 3.4 :4 0.3 | :8 0.3 0.3 5.3 :4 7.3 :8 5.3 7.3 9.3 | :8 7.3 5.3 :4 2.3 :8 0.3 0.3 :4 0.3 | :8 0.2 0.2 5.2 :4 7.2 :8 0.2 5.2 2.2 | :8 0.3 0.3 5.3 :4 7.3 :8 5.3 2.3 0.3 | :8 0.4 0.4 3.4 :4 5.4 :8 0.2 :4 0.2 | :8 0.3 0.3 3.4 :4 5.4 :8 7.4 :4 0.3 :8 r |`,
        ),
        en: {
          title: 'Chapter 4 Rhythm Study: Iron Highway',
          summary:
            'Combine fourth dyads, palm-muted open pedals, cross-beat syncopation, and an A–D–E turnaround in an 8-bar hard-rock study.',
          theoryExplanation:
            'This 8-bar study weaves every Chapter 4 skill into a cohesive stage-ready riff. Bars 1–4 establish an A-centered hook climbing up to a 9th-fret fourth dyad, Bars 5–6 shift the identical fourth-dyad motif onto the IV chord (D), and Bars 7–8 close with an energetic E → D → A syncopated turnaround.',
          mechanics: {
            frettingHand:
              'Keep your mini-barre fingers light and springy when climbing 5 → 7 → 9 in Bar 3, and shift cleanly to strings 3–2 for Bar 5’s D section.',
            pickingHand:
              'Maintain an unbroken eighth-note groove engine; snap cleanly between tight palm-muted pedal chugs and bright ringing dyads.',
          },
          practiceSteps: [
            'Learn Bars 1–4 first at 82 BPM, locking the syncopated "&" of beat 2 in every measure.',
            'Isolate Bar 5 where the fourth dyads shift up to strings 3 and 2 (frets 5, 7, 2) over the open D pedal.',
            'Practice the Bars 7–8 turnaround until the final eighth-note rest snaps silent on the "&" of beat 4.',
            'Run all 8 bars seamlessly and ramp from 82 BPM up to 118 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing Bar 5 on strings 4–3 by habit instead of moving up to strings 3–2.',
              fix: 'Watch the visual shift over the open D pedal in Bar 5—strings 3 and 2 give the IV chord its bright lift.',
            },
            {
              mistake: 'Losing syncopation crispness when increasing tempo above 105 BPM.',
              fix: 'Exaggerate the ghost-strum air motion on tied downbeats so your timing stays rock-steady.',
            },
          ],
          checklist: [
            'All 8 bars maintain sharp contrast between muted pedals and open fourth dyads',
            'Bar 3 climb (5 → 7 → 9) and Bar 5 string shift (strings 3–2) execute cleanly',
            'Completed two consecutive 8-bar loops at 118 BPM with a tight Bar 8 cutoff',
          ],
          measureNotes: [
            { bars: 'Bars 1–4', note: 'Main A-groove riff with 4th-dyad ascent to fret 9 and resolution.' },
            { bars: 'Bars 5–6', note: 'IV chord (D) variation shifting dyads to strings 3–2 before returning to A.' },
            { bars: 'Bars 7–8', note: 'E → D → A syncopated climax and sharp closing rest.' },
          ],
        },
        zh: {
          title: '第 4 章节奏练习曲：钢铁公路',
          summary: '在 8 小节硬摇滚实战练习曲中融会四度双音、空弦闷音持续音、跨拍切分与 A–D–E 回转收束。',
          theoryExplanation:
            '这首 8 小节练习曲将第 4 章所有技巧融为完整舞台级 Riff：第 1–4 小节建立 A 调主线并推高至 9 品四度双音，第 5–6 小节将同一动机移位至 IV 级（D），第 7–8 小节以强劲的 E → D → A 切分回转收尾。',
          mechanics: {
            frettingHand: '第 3 小节 5 → 7 → 9 品连续爬升时小横按轻捷有弹性；第 5 小节及时移至 3、2 弦弹奏 D 调双音。',
            pickingHand: '维持不间断的八分律动引擎，在干脆的空弦闷音与明亮开放的双音间精准切换。',
          },
          practiceSteps: [
            '先在 82 BPM 下练熟第 1–4 小节，稳稳咬住每小节第 2 拍反拍切分。',
            '单独精练第 5 小节：空弦 D 持续音配 3、2 弦（5、7、2 品）四度双音。',
            '打磨第 7–8 小节回转句，确保结尾八分休止精准刹停。',
            '串通全曲 8 小节，从 82 BPM 渐进提速至 118 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '第 5 小节习惯性仍停留在 4、3 弦，漏掉了 3、2 弦的移位明亮感。',
              fix: '提前预判第 5 小节空弦 D 提示，将右手与左手整体上移一根弦。',
            },
            {
              mistake: '超过 105 BPM 后切分反拍开始模糊或抢拍。',
              fix: '放大跨拍时的右手空扫动作，用稳定摆臂锚定正拍。',
            },
          ],
          checklist: [
            '全曲 8 小节闷音持续音与开放四度双音层次分明',
            '第 3 小节上行（5→7→9）与第 5 小节换弦（3–2 弦）干净准确',
            '118 BPM 下连续完整循环两遍，结尾刹停干脆利落',
          ],
          measureNotes: [
            { bars: '第 1–4 小节', note: 'A 调核心律动配四度双音攀升至 9 品后回落。' },
            { bars: '第 5–6 小节', note: 'IV 级（D）动机移位至 3–2 弦后回归 A 调。' },
            { bars: '第 7–8 小节', note: 'E → D → A 切分高潮与利落收尾。' },
          ],
        },
      },
    ],
  },

  // ============================ CHAPTER 5 ============================
  {
    id: 'ch05',
    number: 5,
    en: {
      title: 'Chapter 5 — Legato, Bends & Open Chords',
      summary:
        'Add hammer-ons, pull-offs, rhythmic string bends, double upbeat accents, clean open-chord arpeggio intros, and the Chapter 5 study.',
      overview:
        'Chapter 5 injects vocal expression and dynamic contrast into your rhythm playing. You will weave single-note hammer-ons, pull-offs, and micro-bends directly inside heavy grooves, master rapid double upbeat accents, strum and arpeggiate clean open major/minor chords for atmospheric intros, and combine clean arpeggios with heavy distorted riffs in the Chapter 5 study.',
      keyConcepts: [
        'Snap hammer-ons and pull-offs cleanly inside rhythm grooves so unpicked notes match picked volume.',
        'Execute controlled half-step and whole-step single-note bends in rhythm without losing the beat.',
        'Coordinate double upbeat syncopation patterns for galloping hard-rock energy.',
        'Voice clean open chords (Em, C, G, D, Am) and arpeggiated intros to create dramatic quiet-to-loud song dynamics.',
      ],
    },
    zh: {
      title: '第 5 章 — 击勾弦、推弦与开放和弦',
      summary:
        '在重型节奏中融入击勾弦连奏、节奏推弦、双重反拍重音、清音开放和弦分解前奏及第 5 章综合练习曲。',
      overview:
        '第 5 章为你的节奏吉他注入歌唱般的表现力与强弱层次。你将把击勾弦连奏与富有张力的节奏推弦无缝嵌入重型 Riff，掌握连贯的双重反拍重音，练习用于金属抒情前奏的开放和弦分解琶音，并在章末练习曲中完成清音到失真的张力衔接。',
      keyConcepts: [
        '在节奏 Riff 中发力干脆地完成击弦与勾弦，使连奏音音量与拨弦音一致。',
        '在严格律动中精准完成半音与全音节奏推弦，不破坏拍点。',
        '掌控双重反拍切分重音，激发奔腾向前的硬摇滚能量。',
        '用清澈的开放和弦（Em、C、G、D、Am）与分解琶音营造动静对比强烈的金属前奏。',
      ],
    },
    exercises: [
      {
        id: 'ch05-01-rhythm-hammer-pull',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 110,
        tuning: 'E Standard',
        techniques: ['Hammer-On', 'Pull-Off', 'Legato Riffs'],
        tracks: mkTracks(
          `:8 (0.6 2.5) 0.6{pm} 0.5{h} 2.5 0.4{h} 2.4 (0.6 2.5) 0.6{pm} | :8 2.4{h} 0.4 2.5{h} 0.5 :4 (3.6 5.5) (2.5 4.4) | :8 (0.6 2.5) 0.6{pm} 5.5{h} 7.5 5.4{h} 7.4 (0.6 2.5) 0.6{pm} | :8 7.4{h} 5.4 7.5{h} 5.5 :4 (3.6 5.5) (0.6 2.5) |`,
          `:8 0.4 0.4 0.3 2.3 0.2 2.2 0.4 0.4 | :8 2.2 0.2 2.3 0.3 :4 3.4 2.3 | :8 0.4 0.4 5.3 7.3 5.2 7.2 0.4 0.4 | :8 7.2 5.2 7.3 5.3 :4 3.4 0.4 |`,
        ),
        en: {
          title: 'Rhythm Hammer-Ons & Pull-Offs in E Minor',
          summary:
            'Embed crisp 0–2 and 5–7 hammer-ons and pull-offs inside a heavy E5 rhythm groove for fluid, aggressive articulation.',
          theoryExplanation:
            'Hammer-ons (ascending without picking the second note) and pull-offs (descending by snapping the string sideways) give metal riffs a sleek, liquid momentum that alternate picking alone cannot duplicate. Alternating legato fills with low E5 power chords keeps the groove grounded and ferocious.',
          mechanics: {
            frettingHand:
              'Strike hammer-ons squarely with your fingertip right behind the fret wire like a tiny drumstick; for pull-offs, snap the string slightly downward toward the floor rather than lifting straight up.',
            pickingHand:
              'Pick only the first note of each slurred pair cleanly, then return immediately to the low E string for solid power-chord hits.',
          },
          practiceSteps: [
            'Practice the Bar 1 ascending hammer-ons (0h2 on string 5, then 0h2 on string 4) slowly at 76 BPM until the hammered notes match the picked notes in volume.',
            'In Bar 2, focus on downward snap-motion pull-offs (2p0 on string 4, 2p0 on string 5) without letting neighboring strings ring.',
            'In Bars 3–4, execute fretted 5h7 and 7p5 legato pairs using index and ring fingers firmly anchored on fret 5.',
            'Ramp smoothly from 76 BPM to 110 BPM with steady eighth-note subdivision.',
          ],
          commonMistakes: [
            {
              mistake: 'Lifting straight off the string on pull-offs, resulting in a faint, lifeless second note.',
              fix: 'Pull slightly sideways/downward across the fret so your finger plucks the string cleanly.',
            },
            {
              mistake: 'Rushing the hammered or pulled second note so it sounds like a grace note instead of a strict eighth note.',
              fix: 'Count "1-& 2-& 3-& 4-&" aloud and make sure the unpicked note lands dead on the "&" beat.',
            },
          ],
          checklist: [
            'Hammered and pulled notes match picked notes in volume and clarity',
            'Every legato pair stays strictly in eighth-note time without rushing',
            'Clean transition between single-note legato fills and E5 / G5 / B5 power chords at 110 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Open-position 0h2 hammer-ons and 2p0 pull-offs framed by E5, G5, and B5.' },
            { bars: 'Bars 3–4', note: 'Fretted 5h7 and 7p5 legato pairs resolving through G5 back to E5.' },
          ],
        },
        zh: {
          title: 'E 小调重型节奏击勾弦连奏',
          summary: '在重型 E5 节奏律动中嵌入干脆利落的 0–2 与 5–7 品击弦、勾弦连奏，提升乐句流畅度与攻击性。',
          theoryExplanation:
            '击弦（上行连奏）与勾弦（下行拨动连奏）赋予金属 Riff 丝滑连贯的推进张力，与单纯拨弦形成鲜明对比。将单音连奏加花与厚重 E5 强力和弦交替编排，能让节奏既流畅又凶猛。',
          mechanics: {
            frettingHand: '击弦时指尖垂直果断砸在品丝后方；勾弦时顺势向下方轻勾拨动琴弦，切忌直接垂直抬离。',
            pickingHand: '每组连音仅清晰拨响第一个音，随后迅速回位至低音 E 弦稳稳击出强力和弦。',
          },
          practiceSteps: [
            '在 76 BPM 下精练第 1 小节 5 弦与 4 弦的 0h2 击弦，使击出的音与拨出的音音量相当。',
            '第 2 小节专注 2p0 勾弦动作，利用指腹向下轻勾出饱满空弦音，同时避免触响邻弦。',
            '第 3–4 小节练习闭把位 5h7 与 7p5 击勾弦，食指全程稳按 5 品作支点。',
            '在精准八分拍感下，从 76 BPM 渐进提速至 110 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '勾弦时手指直接向上抬起，导致第二个音微弱无力。',
              fix: '改用向下侧向轻微“勾拨”的动作，让左手手指真正拨动琴弦发声。',
            },
            {
              mistake: '击勾的第二个音抢拍太快，变成了倚音而非标准八分音符。',
              fix: '口数“1-& 2-& 3-& 4-&”，确保未拨弦的连奏音严丝合缝落在反拍上。',
            },
          ],
          checklist: [
            '击弦与勾弦发声饱满，与拨弦音音量均衡',
            '每组连奏严格遵循八分音符时值不抢拍',
            '110 BPM 下单音连奏与 E5 / G5 / B5 强力和弦切换丝滑',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '空弦把位 0h2 击弦与 2p0 勾弦配合 E5/G5/B5。' },
            { bars: '第 3–4 小节', note: '5 品把位 5h7 与 7p5 闭指击勾连奏收束回 E5。' },
          ],
        },
      },
      {
        id: 'ch05-02-rhythm-bends',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 102,
        tuning: 'E Standard',
        techniques: ['String Bends', 'Half-Step Bend', 'Whole-Step Bend'],
        tracks: mkTracks(
          `:8 (0.6 2.5) 0.6{pm} 0.6{pm} 0.6{pm} :4 3.6{b (0 2)} :4 (0.6 2.5) | :8 (0.6 2.5) 0.6{pm} 0.6{pm} 0.6{pm} :4 2.4{b (0 2)} :4 (0.6 2.5) | :8 (0.5 2.4) 0.5{pm} 0.5{pm} 0.5{pm} :4 5.3{b (0 4)} :4 (0.5 2.4) | :8 (3.6 5.5) (2.5 4.4) :4 3.6{b (0 2)} :2 (0.6 2.5) |`,
          `:8 0.4 0.4 0.4 0.4 :4 3.4 :4 0.4 | :8 0.4 0.4 0.4 0.4 :4 2.2 :4 0.4 | :8 0.3 0.3 0.3 0.3 :4 5.1 :4 0.3 | :8 3.4 2.3 :4 3.4 :2 0.4 |`,
        ),
        en: {
          title: 'Half-Step & Whole-Step Rhythm Bends',
          summary:
            'Add snarling low-string half-step bends and expressive G-string whole-step bends right inside a heavy groove.',
          theoryExplanation:
            'A quick half-step bend on the 6th string 3rd fret (G bent slightly toward G#/A) gives classic heavy metal riffs an unmistakable menacing snarl, while a whole-step bend on the G string (fret 5 bent up to the pitch of fret 7) cuts across the mix like a vocal exclamation inside a rhythm break.',
          mechanics: {
            frettingHand:
              'On the low E string (fret 3), pull downward toward the floor with your middle finger so the string stays on the fretboard; on the G string (fret 5), push upward toward the ceiling using ring + middle + index together powered by wrist rotation.',
            pickingHand:
              'Pick the bent note cleanly, then land your palm lightly to silence the release before hitting the resolving power chord.',
          },
          practiceSteps: [
            'First play the target reference pitch unbent (fret 4 on string 6 for half-step; fret 7 on string 3 for whole-step) so your ear knows the exact destination.',
            'Practice Bar 1 at 72 BPM: tug fret 3 on string 6 downward a half-step on beat 3, then snap back to open E5 on beat 4.',
            'In Bar 3, reinforce your ring finger on G-string fret 5 with your index and middle fingers behind it to push smoothly up a full step.',
            'Bring all 4 bars up to 102 BPM without letting the bend delay beat 4.',
          ],
          commonMistakes: [
            {
              mistake: 'Trying to push the 6th string upward off the edge of the fretboard.',
              fix: 'Always pull string 6 (and usually string 5) downward toward the floor.',
            },
            {
              mistake: 'Bending the G string with a single weak finger, falling flat of the target pitch.',
              fix: 'Stack two or three fingers behind the bending finger and rotate your forearm like turning a doorknob.',
            },
          ],
          checklist: [
            '6th-string fret-3 half-step bends tug downward smoothly and stay on the neck',
            'G-string fret-5 whole-step bend hits the exact pitch of fret 7 in tune',
            'Beat 4 power chord lands dead on time after every bend at 102 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Snarling half-step rhythm bends on string 6 (fret 3) and string 4 (fret 2).' },
            { bars: 'Bars 3–4', note: 'Whole-step G-string bend over A5 groove, closing with a low-E bluesy bend into E5.' },
          ],
        },
        zh: {
          title: '半音与全音重型节奏推弦',
          summary: '在重型律动中融入极具撕裂感的低音弦半音拉弦与 G 弦全音推弦，让节奏 Riff 充满人声张力。',
          theoryExplanation:
            '在 6 弦 3 品做快速半音拉弦能赋予金属 Riff 凶狠的咆哮感，而在 G 弦 5 品推高一个全音（达到 7 品音高）则像节奏空隙中的呐喊，为厚重的强力和弦注入极富表现力的动态变化。',
          mechanics: {
            frettingHand: '低音 6 弦 3 品用中指向下（地板方向）拉弦防止滑出指板；G 弦 5 品用无名指主推、食指与中指紧贴其后合力借手腕旋转向上推弦。',
            pickingHand: '清晰拨响推弦音，回落接下一个强力和弦前顺势用掌心刹停余音避免回弦杂音。',
          },
          practiceSteps: [
            '先不推弦直接弹出目标参考音（6 弦 4 品与 G 弦 7 品），让耳朵记住准确音高。',
            '在 72 BPM 下练第 1 小节：第 3 拍下拉 6 弦 3 品半音，第 4 拍准时落回 E5。',
            '第 3 小节三指并力推响 G 弦 5 品全音，确保音准推到位而非半途泄力。',
            '逐步提速至 102 BPM，保证推弦不拖慢第 4 拍的回归拍点。',
          ],
          commonMistakes: [
            {
              mistake: '把 6 弦向上推导致琴弦滑出指板边缘。',
              fix: '6 弦与 5 弦一律采用向地板方向下拉的发力方式。',
            },
            {
              mistake: '只用单指硬推 G 弦导致音准偏低、手感吃力。',
              fix: '用食指和中指在无名指后方合力助推，并以旋转前臂/手腕带动发力。',
            },
          ],
          checklist: [
            '6 弦 3 品半音下拉稳定在指板内，爆发力十足',
            'G 弦 5 品全音推弦准确推至 7 品目标音高',
            '102 BPM 下每次推弦后的第 4 拍强力和弦准点落拍',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '6 弦 3 品与 4 弦 2 品凶狠半音节奏推拉弦。' },
            { bars: '第 3–4 小节', note: 'A5 律动穿插 G 弦全音推弦，结尾以 6 弦拉弦落回 E5。' },
          ],
        },
      },
      {
        id: 'ch05-03-double-upbeat-accents',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 118,
        tuning: 'E Standard',
        techniques: ['Double Upbeat', 'Syncopation', 'Palm Muting'],
        tracks: mkTracks(
          `:8 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} 0.6{pm} (3.6 5.5) 0.6{pm} | :8 0.6{pm} (5.6 7.5) 0.6{pm} (7.6 9.5) 0.6{pm} 0.6{pm} (5.6 7.5) 0.6{pm} | :8 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} (7.6 9.5) 0.6{pm} (5.6 7.5) | :8 0.6{pm} (3.6 5.5) 0.6{pm} (2.5 4.4) :4 (0.6 2.5) (0.6 2.5) |`,
          `:8 0.4 3.4 0.4 5.4 0.4 0.4 3.4 0.4 | :8 0.4 5.4 0.4 7.4 0.4 0.4 5.4 0.4 | :8 0.4 3.4 0.4 5.4 0.4 7.4 0.4 5.4 | :8 0.4 3.4 0.4 2.3 :4 0.4 0.4 |`,
        ),
        en: {
          title: 'Double Upbeat Accent Grooves',
          summary:
            'Fire consecutive power-chord accents on the "&" of beat 1 and "&" of beat 2 over tight palm-muted low E chugs.',
          theoryExplanation:
            'Stacking two upbeat chord hits back-to-back (1-&, 2-&) against palm-muted downbeats flips the perceived pulse into a spring-loaded metal bounce. Bar 3 pushes the concept even further with four consecutive upbeat stabs across the entire measure before resolving hard onto the downbeats of Bar 4.',
          mechanics: {
            frettingHand:
              'Hover your power-chord frame right over the strings during muted open-E downbeats so your fingers drop accurately on every upbeat.',
            pickingHand:
              'Practice a crisp "down-muted, up-accented" (or all-downstroke) alternation; lifting your palm edge cleanly on every "&" creates razor-sharp rhythmic separation.',
          },
          practiceSteps: [
            'Count "1-& 2-& 3-& 4-&" at 84 BPM and tap your foot strictly on numbers 1–2–3–4.',
            'Drill Bar 1 until the low muted open E (downbeats) and ringing G5/A5 power chords (upbeats) sound like two separate instruments interlocking.',
            'In Bar 3, keep your left-hand shifts (3 → 5 → 7 → 5) relaxed so all four upbeat stabs stay even.',
            'Ramp up from 84 BPM to 118 BPM—try both all-downstroke (tight thrash edge) and strict alternate picking (endurance).',
          ],
          commonMistakes: [
            {
              mistake: 'Accidentally flipping the beat so the upbeat chords start feeling like beat 1.',
              fix: 'Accent the metronome click visually and keep your foot planted firmly on the muted open E downbeats.',
            },
            {
              mistake: 'Letting the upbeat power chord ring over the following muted open E.',
              fix: 'Release left-hand chord pressure immediately as your palm drops onto the open E string.',
            },
          ],
          checklist: [
            'Muted open-E downbeats stay locked to the click while power chords pop on every "&"',
            'Bar 3 four-upbeat chain stays completely steady without rushing',
            'Clean transition into Bar 4 downbeat E5 resolution at 118 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Double upbeat stabs on 1-& and 2-& climbing from G5/A5 to A5/B5.' },
            { bars: 'Bar 3', note: 'Full-bar continuous upbeat accent chain (G5–A5–B5–A5).' },
            { bars: 'Bar 4', note: 'Double upbeat into two heavy downbeat E5 slams.' },
          ],
        },
        zh: {
          title: '双重反拍重音律动',
          summary: '在紧密的 6 弦空弦闷音正拍之上，于第 1、2 拍反拍连续击出强劲强力和弦重音，锻造弹簧般的金属弹性。',
          theoryExplanation:
            '在第 1 拍反拍与第 2 拍反拍连续叠加两次强力和弦重音（1-&、2-&），并以低音空弦闷音占据正拍，会产生极强的反拍弹跳张力。第 3 小节更将反拍重音连击铺满整小节，再于第 4 小节狠狠砸回正拍收束。',
          mechanics: {
            frettingHand: '正拍空弦闷音时强力和弦手型贴近琴弦悬浮待命，一到反拍精准落指击响。',
            pickingHand: '可练习“正拍闷音下拨、反拍开放上拨”或全程下拨；每逢“&”利落抬掌，打造刀切般的清晰分离度。',
          },
          practiceSteps: [
            '在 84 BPM 下大声数“1-& 2-& 3-& 4-&”，脚踩正拍 1–2–3–4 稳如磐石。',
            '反复打磨第 1 小节，让正拍闷音低音与反拍明亮和弦像两件乐器般严密咬合。',
            '第 3 小节连续四次反拍换把（3 → 5 → 7 → 5）保持左手松弛、落点均匀。',
            '从 84 BPM 逐步推至 118 BPM，分别体会全下拨的凌厉感与交替拨弦的耐力感。',
          ],
          commonMistakes: [
            {
              mistake: '听着听着把反拍重音错当成了正拍，导致整段节拍反相。',
              fix: '紧盯节拍器重拍提示，脚始终牢牢踩在闷音空弦 E 的正拍上。',
            },
            {
              mistake: '反拍和弦余音拖尾盖住了下一个正拍闷音。',
              fix: '掌心落向空弦 E 闷音的瞬间，左手同步松压止住和弦余音。',
            },
          ],
          checklist: [
            '正拍空弦 E 闷音紧锁节拍器，反拍强力和弦颗颗弹跳而出',
            '第 3 小节连续四拍反拍重音稳定均匀不抢拍',
            '118 BPM 下第 4 小节强劲回归正拍 E5 收尾',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '1-& 与 2-& 双重反拍重音由 G5/A5 推进至 A5/B5。' },
            { bars: '第 3 小节', note: '整小节连续反拍重音链（G5–A5–B5–A5）。' },
            { bars: '第 4 小节', note: '双重反拍后重锤砸回正拍 E5。' },
          ],
        },
      },
      {
        id: 'ch05-04-open-chords-arpeggio-intro',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 92,
        tuning: 'E Standard',
        techniques: ['Open Chords', 'Arpeggios', 'Clean Tone'],
        tracks: mkTracks(
          `:8 0.6 2.5 2.4 0.3 0.2 0.3 2.4 2.5 | :8 3.5 2.4 0.3 1.2 0.1 1.2 0.3 2.4 | :8 3.6 2.5 0.4 0.3 0.2 0.3 0.4 2.5 | :8 0.4 2.3 3.2 2.1 3.2 2.3 :4 (0.4 2.3 3.2 2.1) |`,
          `:1 0.4 | :1 3.3 | :1 3.4 | :1 0.2 |`,
          27,
          'Clean Guitar',
        ),
        en: {
          title: 'Open Chords & Clean Metal Ballad Arpeggios',
          summary:
            'Arpeggiate classic open shapes (Em, C, G, D) with full sustain so every note blooms cleanly like a classic metal intro.',
          theoryExplanation:
            'Heavy metal thrives on dynamic contrast: clean, ringing open-chord arpeggios (Em → C → G → D) create atmospheric tension that makes a distorted riff feel ten times heavier when it enters. Holding the full chord shape while picking one string at a time lets the harmony overlap like a harp.',
          mechanics: {
            frettingHand:
              'Arch every fingertip steeply onto the fretboard so adjacent open strings ring completely unobstructed—especially the open G and B strings in Em and C.',
            pickingHand:
              'Use relaxed, light alternate picking (or sweeping downstrokes ascending and upstrokes descending) with even touch across all six strings.',
          },
          practiceSteps: [
            'Test each chord shape (Em, C, G, D) by strumming slowly one string at a time—fix any muted string immediately.',
            'Practice the 8-note arpeggio wave at 68 BPM, letting every picked string continue ringing until the next bar’s chord change.',
            'Prepare the next chord shape mentally during beat 4& so beat 1 of the new measure lands seamlessly without a gap.',
            'Ramp up to 92 BPM while maintaining bell-like, balanced volume across bass and treble strings.',
          ],
          commonMistakes: [
            {
              mistake: 'Flattening the index finger on C major so the high open E string gets choked.',
              fix: 'Drop your thumb slightly lower behind the neck to increase finger arch on the B string (fret 1).',
            },
            {
              mistake: 'Lifting fingers off strings immediately after picking them, killing the lush chord sustain.',
              fix: 'Keep the entire chord grip planted through all eight eighth notes of the measure.',
            },
          ],
          checklist: [
            'All open strings inside Em, C, G, and D ring clearly with zero accidental muting',
            'Notes overlap into a smooth harp-like arpeggio rather than sounding staccato',
            'Seamless chord transitions on beat 1 of every bar at 92 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Em (0-2-2-0-0) into C major (x-3-2-0-1-0) ascending/descending arpeggio.' },
            { bars: 'Bars 3–4', note: 'G major flowing into D major and resolving with a gentle open D strum.' },
          ],
        },
        zh: {
          title: '开放和弦与金属抒情清音分解前奏',
          summary: '用饱满延音依次分解弹奏 Em、C、G、D 开放和弦，营造经典重金属抒情前奏般的清澈氛围。',
          theoryExplanation:
            '重金属极其讲究动静反差：清澈共鸣的开放和弦分解（Em → C → G → D）能先铺陈出深邃氛围，让随后切入的失真重型 Riff 听起来更具爆发力。全程保留完整和弦按法逐弦拨响，可令各音交织出竖琴般的丰满和声。',
          mechanics: {
            frettingHand: '手指第一指节充分立起用指尖垂直按弦，避免指腹误触下方空弦（尤其注意 C 和弦中 1 弦空弦与 Em 中的 G/B 空弦）。',
            pickingHand: '触弦轻盈放松，采用均匀的交替拨弦或上行顺拨、下行回拨，保持高低音弦音量均衡。',
          },
          practiceSteps: [
            '逐弦慢扫检验 Em、C、G、D 四个开放和弦，及时纠正任何发闷或哑音的琴弦。',
            '在 68 BPM 下练习每小节 8 个八分音符的分解波浪，让每个音自然延音叠加。',
            '在第 4 拍反拍提前预备下一个和弦指型，确保新小节第 1 拍零停顿衔接。',
            '流畅提速至 92 BPM，听辨音色是否如铃声般清亮均匀。',
          ],
          commonMistakes: [
            {
              mistake: '按 C 和弦时食指倒伏把 1 弦空弦 E 压哑。',
              fix: '左手大拇指略微下移至琴颈中线，让食指充分弓起立在 2 弦 1 品。',
            },
            {
              mistake: '拨完一根弦就松开手指，导致分解琶音干瘪断续。',
              fix: '整小节内保持完整和弦指型不动，让所有音充分叠响延音。',
            },
          ],
          checklist: [
            'Em、C、G、D 内所有空弦与按弦清晰共鸣无哑音',
            '分解琶音延音交织自然，无生硬断音',
            '92 BPM 下每小节第 1 拍换和弦平滑无停顿',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: 'Em 过渡至 C 大调上下行分解琶音。' },
            { bars: '第 3–4 小节', note: 'G 大调衔接 D 大调并以舒展的开放和弦轻扫收束。' },
          ],
        },
      },
      {
        id: 'ch05-05-ch05-rhythm-study',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Open Chords', 'Hammer-On', 'String Bends', 'Double Upbeat', 'Etude'],
        tracks: mkTracks(
          `:8 0.6 2.5 2.4 0.3 0.2 0.3 2.4 2.5 | :8 3.5 2.4 0.3 1.2 0.4 2.3 3.2 2.1 | :8 (0.6 2.5) 0.6{pm} 0.5{h} 2.5 0.4{h} 2.4 (0.6 2.5) 0.6{pm} | :8 2.4{h} 0.4 2.5{h} 0.5 :4 3.6{b (0 2)} (0.6 2.5) | :8 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} 0.6{pm} (3.6 5.5) 0.6{pm} | :8 (0.6 2.5) 0.6{pm} 5.5{h} 7.5 :4 5.3{b (0 4)} (0.6 2.5) | :8 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} (7.6 9.5) 0.6{pm} (5.6 7.5) | :8 7.4{h} 5.4 7.5{h} 5.5 :4 3.6{b (0 2)} (0.6 2.5) |`,
          `:1 0.4 | :2 3.3 5.3 | :8 0.4 0.4 0.3 2.3 0.2 2.2 0.4 0.4 | :8 2.2 0.2 2.3 0.3 :4 3.4 0.4 | :8 0.4 3.4 0.4 5.4 0.4 0.4 3.4 0.4 | :8 0.4 0.4 5.3 7.3 :4 5.1 0.4 | :8 0.4 3.4 0.4 5.4 0.4 7.4 0.4 5.4 | :8 7.2 5.2 7.3 5.3 :4 3.4 0.4 |`,
        ),
        en: {
          title: 'Chapter 5 Rhythm Study: Calm Before the Storm',
          summary:
            'Open with an atmospheric Em–C–D arpeggio intro before launching into legato riffs, half/whole-step bends, and double upbeat accents.',
          theoryExplanation:
            'This 8-bar capstone study mirrors a classic metal song arrangement. Bars 1–2 build suspense with open-chord arpeggios, Bars 3–4 explode into hammer-ons, pull-offs, and a snarling 6th-string bend, Bars 5–6 fuse double upbeat accents with a screaming G-string whole-step bend, and Bars 7–8 drive to a triumphant E5 finale.',
          mechanics: {
            frettingHand:
              'Transition cleanly from arched open-chord fingering (Bars 1–2) to flattened power-chord/legato muting posture (Bars 3–8) right on Bar 3 beat 1.',
            pickingHand:
              'Keep your pick touch light and flowing across Bars 1–2, then dig in confidently with tight bridge palm muting from Bar 3 onward.',
          },
          practiceSteps: [
            'Practice the transition from Bar 2 (D arpeggio) directly into Bar 3 (heavy E5 power chord) at 80 BPM so the dynamic jump hits cleanly on beat 1.',
            'Isolate Bar 6 to ensure your 5h7 hammer-on flows straight into the 3-finger whole-step bend on G-string fret 5.',
            'Keep Bars 5 and 7 upbeat accents razor sharp against your foot tapping on downbeats.',
            'Run all 8 bars cleanly and ramp from 80 BPM up to 112 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing the arpeggio intro too stiffly and then rushing Bar 3 when the heavy riff kicks in.',
              fix: 'Keep the exact same eighth-note pulse ticking inside your head across the dynamic shift.',
            },
            {
              mistake: 'Falling flat on the Bar 6 whole-step bend after the quick 5h7 legato move.',
              fix: 'Plant your ring finger on G-string fret 5 immediately as your index and middle fingers brace behind it.',
            },
          ],
          checklist: [
            'Smooth dynamic transition from Bar 1–2 open arpeggios into Bar 3 heavy E5 riff',
            'All hammer-ons, pull-offs, and half/whole-step bends sound clear and in tune',
            'Clean execution of the entire 8-bar study at 112 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Open Em → C → D arpeggio intro setting dramatic contrast.' },
            { bars: 'Bars 3–4', note: 'Heavy riff entry combining 0h2 / 2p0 legato and a 6th-string half-step bend.' },
            { bars: 'Bars 5–6', note: 'Double upbeat groove followed by 5h7 hammer-on into a G-string whole-step bend.' },
            { bars: 'Bars 7–8', note: 'Full-bar upbeat climb and 7p5 legato turnaround resolving to E5.' },
          ],
        },
        zh: {
          title: '第 5 章节奏练习曲：暴风前的宁静',
          summary: '以 Em–C–D 开放和弦分解前奏铺垫张力，随即切入击勾弦连奏、半/全音推弦与双重反拍重音重型段落。',
          theoryExplanation:
            '这首 8 小节练习曲浓缩了经典金属曲式的起承转合：第 1–2 小节用开放和弦分解营造悬念，第 3–4 小节爆发出击勾连奏与低音拉弦，第 5–6 小节融合双重反拍重音与 G 弦全音推弦，第 7–8 小节一路推向高潮并稳健收束于 E5。',
          mechanics: {
            frettingHand: '在第 3 小节第 1 拍干脆地从“立指开放和弦姿态”切换为“贴弦护弦强力和弦/连奏姿态”。',
            pickingHand: '前 2 小节触弦轻柔流畅，从第 3 小节起果断加大拨弦力度并配合紧密的琴桥掌心闷音。',
          },
          practiceSteps: [
            '在 80 BPM 下重点练熟第 2 小节（D 分解）切入第 3 小节（重型 E5）的强弱爆发衔接。',
            '单独打磨第 6 小节：5h7 击弦顺滑衔接到 G 弦 5 品三指合力全音推弦。',
            '保持第 5、7 小节反拍重音干脆锐利，脚踩正拍稳固不偏。',
            '全曲 8 小节连贯演练，从 80 BPM 渐进加速至 112 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '进入第 3 小节重型段落时因情绪激动突然抢拍加速。',
              fix: '跨过动静切换点时心里维持恒定不变的八分音符脉冲。',
            },
            {
              mistake: '第 6 小节 5h7 之后急着推弦导致 G 弦全音音准偏低。',
              fix: '无名指落上 G 弦 5 品瞬间立刻由食指和中指并力护航，推满全音。',
            },
          ],
          checklist: [
            '第 1–2 小节开放分解平滑切入第 3 小节重型 E5 爆发段',
            '所有击勾弦连奏与半/全音推弦音准到位、发声清晰',
            '112 BPM 下完整流畅演奏全部 8 小节',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: 'Em → C → D 开放分解前奏铺设强弱对比。' },
            { bars: '第 3–4 小节', note: '重型主线切入，融合 0h2 / 2p0 连奏与 6 弦半音拉弦。' },
            { bars: '第 5–6 小节', note: '双重反拍律动接 5h7 击弦与 G 弦全音推弦。' },
            { bars: '第 7–8 小节', note: '整小节反拍爬升接 7p5 勾弦回转落回 E5。' },
          ],
        },
      },
    ],
  },

  // ============================ CHAPTER 6 ============================
  {
    id: 'ch06',
    number: 6,
    en: {
      title: 'Chapter 6 — Blues Scale & Rhythm Patterns',
      summary:
        'Master the low-register blues scale, blues-based heavy riffs, compound upbeat accents, multi-bar motif building, and the Vol. 1 capstone study.',
      overview:
        'Chapter 6 brings Volume 1 to a powerful climax by unlocking single-note blues-scale metal riffing—the exact melodic engine behind Sabbath, Zeppelin, and classic heavy metal. You will learn the low-register E minor blues scale with its menacing flat-5 passing tone, turn it into heavy riff hooks, chain compound upbeat accents, construct cohesive multi-bar motifs, and conquer the 12-bar Volume 1 Capstone Study.',
      keyConcepts: [
        'Map the low-register E minor blues scale (E–G–A–Bb–B–D–E) across strings 6, 5, and 4 using one-finger-per-fret economy.',
        'Use the chromatic flat-5 (Bb, 5th string fret 1) as a gritty passing tone between A and B inside heavy riffs.',
        'Sustain momentum across two-bar phrases using compound upbeat syncopation chains.',
        'Assemble full songs by pairing a core riff hook with rhythmic variations and a decisive turnaround.',
      ],
    },
    zh: {
      title: '第 6 章 — 布鲁斯音阶与节奏编排',
      summary:
        '掌握低把位布鲁斯音阶、布鲁斯重型 Riff、复合反拍重音、多小节动机编排与第一册毕业综合练习曲。',
      overview:
        '第 6 章为第一册画上高燃句点，正式解锁单音布鲁斯音阶金属 Riff——这也是黑色安息日与经典重金属的核心旋律引擎。你将掌握带邪魅降五音（b5）的低把位 E 小调布鲁斯音阶，将其锻造为重型 Riff 钩子，串联复合反拍重音与多小节动机，并最终拿下 12 小节第一册毕业综合曲。',
      keyConcepts: [
        '按“一指一品”原则在 6、5、4 弦低把位牢记 E 小调布鲁斯音阶（E–G–A–Bb–B–D–E）。',
        '善用半音降五度（5 弦 1 品 Bb）作为 A 与 B 之间的暗黑过渡音制造金属张力。',
        '用跨两小节的复合反拍切分链持续保持律动张力。',
        '通过“核心 Riff 动机 + 节奏变奏 + 结尾回转”结构组织完整的多小节重型段落。',
      ],
    },
    exercises: [
      {
        id: 'ch06-01-low-register-blues-scale',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Blues Scale', 'Alternate Picking', 'Low Register'],
        tracks: mkTracks(
          `:8 0.6 3.6 0.5 1.5 2.5 0.4 2.4 0.3 | :8 2.4 0.4 2.5 1.5 0.5 3.6 0.6 0.6 | :8 0.6 3.6 0.5 1.5 2.5 1.5 0.5 3.6 | :4 0.6 3.6 :2 (0.6 2.5) |`,
          `:8 0.4 3.4 0.3 1.3 2.3 0.2 2.2 0.1 | :8 2.2 0.2 2.3 1.3 0.3 3.4 0.4 0.4 | :8 0.4 3.4 0.3 1.3 2.3 1.3 0.3 3.4 | :4 0.4 3.4 :2 0.4 |`,
        ),
        en: {
          title: 'Low-Register E Minor Blues Scale',
          summary:
            'Memorize the open-position E minor blues scale across strings 6–3 with strict one-finger-per-fret discipline and even alternate picking.',
          theoryExplanation:
            'The E minor blues scale adds a single chromatic passing tone—the flat-5 (Bb, 5th string fret 1)—to the minor pentatonic scale (E–G–A–B–D). That tritone interval (E to Bb) is the iconic "dark metal" color heard across decades of doom, thrash, and classic metal riffs.',
          mechanics: {
            frettingHand:
              'Assign index to fret 1, middle to fret 2, and ring to fret 3; keep unused fingers hovering low over their assigned frets rather than flying away from the neck.',
            pickingHand:
              'Use strict alternate picking (down on beats, up on "&") with small, controlled wrist strokes and light palm damping so single notes stay punchy.',
          },
          practiceSteps: [
            'Play Bar 1 ascending and Bar 2 descending slowly at 76 BPM, naming the b5 note (Bb, 5th string fret 1) aloud whenever you cross it.',
            'In Bar 3, loop the chromatic turn 0–1–2–1–0 on the A string until index and middle fingers move cleanly without tension.',
            'Listen carefully on string crossings (6 → 5 → 4) so open strings stop ringing as soon as the next note sounds.',
            'Ramp smoothly from 76 BPM up to 108 BPM with zero buzz.',
          ],
          commonMistakes: [
            {
              mistake: 'Using only the index finger to slide across frets 1, 2, and 3.',
              fix: 'Commit strictly to index = fret 1, middle = fret 2, ring = fret 3 so your hand never shifts out of position.',
            },
            {
              mistake: 'Letting the open E and open A strings ring into each other like a chord.',
              fix: 'Lightly brush the bridge with your palm edge and touch the previous string subtly when crossing.',
            },
          ],
          checklist: [
            'Strict one-finger-per-fret assignment (1=index, 2=middle, 3=ring) throughout',
            'Clean strict alternate picking with zero open-string bleed',
            'Smooth ascending/descending flow and Bar 3 chromatic turn at 108 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Full open-position E minor blues scale ascending to open G and descending back to low E.' },
            { bars: 'Bars 3–4', note: 'Chromatic A–Bb–B–Bb–A turnaround resolving cleanly into E5.' },
          ],
        },
        zh: {
          title: '低把位 E 小调布鲁斯音阶',
          summary: '以严格的“一指一品”指法与均匀交替拨弦，熟记 6–3 弦开放把位 E 小调布鲁斯音阶。',
          theoryExplanation:
            'E 小调布鲁斯音阶在小调五声音阶（E–G–A–B–D）中加入了半音经过音——降五度（Bb，5 弦 1 品）。根音 E 与 Bb 构成的三全音正是毁灭金属、激流金属与经典重金属标志性的暗黑张力来源。',
          mechanics: {
            frettingHand: '严格分配食指=1 品、中指=2 品、无名指=3 品；不按弦的手指贴近品格悬浮待命，切忌翘离指板。',
            pickingHand: '采用严格交替拨弦（正拍下拨、反拍上拨），小幅度手腕发力并辅以轻微琴桥制音，使单音颗粒清晰饱满。',
          },
          practiceSteps: [
            '在 76 BPM 下慢练第 1 小节上行与第 2 小节下行，经过 5 弦 1 品（b5 音 Bb）时用心听辨其独特张力。',
            '第 3 小节专注打磨 5 弦 0–1–2–1–0 半音回旋，确保食指与中指独立放松。',
            '跨弦（6 → 5 → 4）时注意及时止住前一根空弦的余音，避免音符糊成一团。',
            '零杂音后使用渐进变速从 76 BPM 提速至 108 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '只用食指在 1、2、3 品间来回挪动按音。',
              fix: '坚定执行一指一品原则（食指 1 品、中指 2 品、无名指 3 品），手型稳守原把位不动。',
            },
            {
              mistake: '空弦 E 和空弦 A 互相叠加串音像和弦一样发浑。',
              fix: '右手掌缘轻触琴桥微闷音，跨弦瞬间顺带阻尼上一根空弦。',
            },
          ],
          checklist: [
            '全程严格遵守一指一品（1=食指、2=中指、3=无名指）',
            '严格交替拨弦均匀清晰，无多余空弦串音',
            '108 BPM 下顺畅完成全音阶上下行与第 3 小节半音回旋',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '开放把位 E 小调布鲁斯音阶完整上行至空弦 G 再下行归位。' },
            { bars: '第 3–4 小节', note: '5 弦 A–Bb–B–Bb–A 半音张力回旋收束于 E5。' },
          ],
        },
      },
      {
        id: 'ch06-02-blues-scale-heavy-riffs',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Blues Scale', 'Single-Note Riffs', 'Power Chords'],
        tracks: mkTracks(
          `:8 (0.6 2.5) 0.6{pm} 3.6 0.5 1.5 2.5 0.5 3.6 | :8 (0.6 2.5) 0.6{pm} 0.4 2.4 2.5 1.5 0.5 3.6 | :8 (0.6 2.5) 0.6{pm} 3.6 0.5 1.5{h} 2.5 0.4 2.4 | :8 1.5 0.5 3.6 0.6 :4 (3.6 5.5) (0.6 2.5) |`,
          `:8 0.4 0.4 3.4 0.3 1.3 2.3 0.3 3.4 | :8 0.4 0.4 0.2 2.2 2.3 1.3 0.3 3.4 | :8 0.4 0.4 3.4 0.3 1.3 2.3 0.2 2.2 | :8 1.3 0.3 3.4 0.4 :4 3.4 0.4 |`,
        ),
        en: {
          title: 'Heavy Blues-Scale Metal Riffing',
          summary:
            'Turn the E minor blues scale into a heavy, snarling single-note riff anchored by E5 and G5 power-chord punctuation.',
          theoryExplanation:
            'Some of the heaviest riffs in history are mostly single-note blues-scale lines doubled in unison by the bass guitar. Punctuating beat 1 with an E5 power chord and snaking through G–A–Bb–B–D–E gives massive weight and unmistakable melodic identity.',
          mechanics: {
            frettingHand:
              'Keep your index finger poised over fret 1 (Bb) and middle over fret 2 (B/E) while your ring finger handles fret 3 (G) on string 6—zero wasted hand motion.',
            pickingHand:
              'Strike beat 1’s E5 with a wide, authoritative downstroke, then tighten your pick sweep immediately for crisp single-note precision.',
          },
          practiceSteps: [
            'Loop Bar 1 at 78 BPM, locking the chromatic climb 0–1–2 on string 5 squarely with the bass track.',
            'In Bar 2, practice the descending blue-note tail (2–1–0 on string 5 into 3 on string 6) until every note punches equally.',
            'In Bar 3, nail the quick 1h2 hammer-on on string 5 right into open D and E on string 4.',
            'Ramp all 4 bars from 78 BPM to 112 BPM with ferocious heavy-rock swagger.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing the single notes timidly after hitting the loud E5 power chord.',
              fix: 'Dig into the single notes with confident pick attack so the riff line stays just as heavy as the chords.',
            },
            {
              mistake: 'Smearing the 1–2–0 chromatic notes together with sloppy finger timing.',
              fix: 'Lift each finger cleanly as the next note sounds so every pitch speaks distinctly.',
            },
          ],
          checklist: [
            'Single-note blues lines hit with authoritative weight matching the E5/G5 chords',
            'b5 chromatic passing tones (fret 1) sound crisp and intentional',
            'All 4 bars lock tightly with the unison bass track at 112 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Unison bass/guitar blues-scale hook ascending through b5 and descending back to G.' },
            { bars: 'Bars 3–4', note: '1h2 legato push up to high E (4th string fret 2), tumbling down through b5 into G5 → E5.' },
          ],
        },
        zh: {
          title: '布鲁斯音阶重型金属 Riff',
          summary: '将 E 小调布鲁斯音阶锻造为凶猛的单音重型 Riff，并以 E5 与 G5 强力和弦作为节拍锚点。',
          theoryExplanation:
            '摇滚与金属史上许多最具标志性的超重 Riff，本质都是吉他与贝斯齐奏的单音布鲁斯音阶乐句。第 1 拍用 E5 强力和弦砸出厚重底盘，随后穿行于 G–A–Bb–B–D–E 之间，能同时兼顾力量感与极高辨识度。',
          mechanics: {
            frettingHand: '食指随时待命 1 品（Bb）、中指守住 2 品、无名指负责 6 弦 3 品（G），全程把位紧凑无多余位移。',
            pickingHand: '第 1 拍 E5 果断重下拨，紧接着瞬间收窄动作幅度以利落强劲的触弦弹奏后续单音。',
          },
          practiceSteps: [
            '在 78 BPM 下循环精练第 1 小节，让 5 弦 0–1–2 半音爬升与贝斯轨道齐奏严丝合缝。',
            '第 2 小节打磨 2–1–0 接 6 弦 3 品的下行布鲁斯收尾，确保每个单音力度饱满。',
            '第 3 小节把 5 弦 1h2 击弦干脆衔接至 4 弦 0、2 品。',
            '从 78 BPM 逐步推升至 112 BPM，弹满重摇滚的厚重气场。',
          ],
          commonMistakes: [
            {
              mistake: '弹完响亮的 E5 后，后面的单音力度突然变虚发飘。',
              fix: '单音同样用扎实的拨片角度深咬琴弦，让单音线条拥有和弦般的重量。',
            },
            {
              mistake: '半音 1–2–0 衔接拖泥带水导致音符粘连发浑。',
              fix: '换指干净利落，每个音符独立发声颗颗分明。',
            },
          ],
          checklist: [
            '单音布鲁斯线条厚实有力，与 E5/G5 强力和弦能量匹配',
            'b5 半音经过音（5 弦 1 品）颗粒清晰且富有张力',
            '112 BPM 下 4 小节与贝斯齐奏精准咬合',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '吉他贝斯齐奏的经典布鲁斯重型动机，经由 b5 音上行与下行。' },
            { bars: '第 3–4 小节', note: '1h2 击弦推升至 4 弦高音 E 后经 b5 跌落并以 G5 → E5 收束。' },
          ],
        },
      },
      {
        id: 'ch06-03-compound-upbeat-accents',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 120,
        tuning: 'E Standard',
        techniques: ['Compound Syncopation', 'Upbeat Accents', 'Palm Muting'],
        tracks: mkTracks(
          `:8 (0.6 2.5) 0.6{pm} (3.6 5.5) :4 (5.6 7.5) :8 0.6{pm} :4 (3.6 5.5) | :8 0.6{pm} (5.6 7.5) 0.6{pm} :4 (7.6 9.5) :8 (5.6 7.5) :4 (3.6 5.5) | :8 (0.6 2.5) 0.6{pm} (3.6 5.5) :4 (5.6 7.5) :8 0.6{pm} (7.6 9.5) (5.6 7.5) | :8 0.6{pm} (3.6 5.5) :4 (2.5 4.4) :8 (0.6 2.5) 0.6{pm} :4 (0.6 2.5) |`,
          `:8 0.4 0.4 3.4 :4 5.4 :8 0.4 :4 3.4 | :8 0.4 5.4 0.4 :4 7.4 :8 5.4 :4 3.4 | :8 0.4 0.4 3.4 :4 5.4 :8 0.4 7.4 5.4 | :8 0.4 3.4 :4 2.3 :8 0.4 0.4 :4 0.4 |`,
        ),
        en: {
          title: 'Compound Multi-Bar Upbeat Accent Chains',
          summary:
            'Sustain rolling syncopated tension across two-bar phrases by linking staggered upbeat chord hits over driving palm mutes.',
          theoryExplanation:
            'In advanced rhythm arrangements, syncopation doesn’t stop after one beat—it ripples across the bar line. Here, Bar 1’s push on the "&" of beat 2 leads into a downbeat 4 chord, while Bar 2 immediately shifts the accent onto 1-& and 2-&, creating an exciting rhythmic twist that resolves powerfully in Bar 4.',
          mechanics: {
            frettingHand:
              'Keep your power-chord hand locked across frets 3, 5, and 7 so rapid jumps across syncopated hits never overshoot.',
            pickingHand:
              'Maintain continuous eighth-note forearm motion across every bar line—never freeze your wrist during quarter-note sustains.',
          },
          practiceSteps: [
            'Clap and count Bars 1–2 as a single two-bar sentence at 82 BPM before picking up the guitar.',
            'Notice how Bar 2 opens with a palm-muted open E before stabbing A5 on 1-& and pushing B5 across beat 3.',
            'Connect Bars 3–4 tightly so the final B5 → E5 resolution feels grounded and inevitable.',
            'Ramp smoothly from 82 BPM up to 120 BPM with unwavering metronome lock.',
          ],
          commonMistakes: [
            {
              mistake: 'Stopping to breathe at the bar line between Bar 1 and Bar 2, breaking the two-bar groove.',
              fix: 'Treat Bars 1–2 as one unbroken 16-eighth-note phrase.',
            },
            {
              mistake: 'Playing Bar 2 beat 1 as a full ringing E5 instead of a tight palm-muted open E.',
              fix: 'Keep Bar 2 beat 1 muted so the 1-& A5 chord pops with explosive contrast.',
            },
          ],
          checklist: [
            'Bars 1–2 flow across the bar line as one connected syncopated phrase',
            'All quarter-note syncopations hold exact full value across downbeats',
            'Clean, authoritative execution at 120 BPM with steady foot tap',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Two-bar compound syncopation shifting from beat 2-& push to 1-&/2-& stabs.' },
            { bars: 'Bars 3–4', note: 'Answer phrase building to B5–A5–G5–B5 before hammering home on E5.' },
          ],
        },
        zh: {
          title: '复合跨小节反拍重音链',
          summary: '将错落有致的反拍切分重音串联跨过小节线，在强劲闷音底盘上构筑绵延推进的两小节重型律动。',
          theoryExplanation:
            '成熟的金属节奏编排往往让切分张力跨越小节线延续。第 1 小节第 2 拍反拍推力过渡至第 4 拍落点后，第 2 小节立刻改以 1-& 与 2-& 反拍重音接力，制造出意料之外却酣畅淋漓的节奏反转，最终在第 4 小节强势释放。',
          mechanics: {
            frettingHand: '强力和弦框架锁定在 3、5、7 品区间，确保高密度切分换把精准不冲过头。',
            pickingHand: '跨小节线时保持右前臂恒定八分音符摆动，延音拍绝不僵停。',
          },
          practiceSteps: [
            '先在 82 BPM 下将第 1–2 小节视为一整句拍手数拍打通。',
            '留意第 2 小节第 1 拍是短促空弦闷音，紧接着 1-& 击响 A5、2-& 切分推响 B5。',
            '将第 3–4 小节紧密衔接，让结尾 B5 → E5 收束极具归属感。',
            '紧锁节拍器，从 82 BPM 稳步加速至 120 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '在第 1 与第 2 小节交界处习惯性停顿换气，割裂了两小节连贯感。',
              fix: '把第 1–2 小节当成一条连续的 16 个八分音符长句来感受。',
            },
            {
              mistake: '第 2 小节第 1 拍误弹成全开 E5，削弱了 1-& 反拍重音的爆发力。',
              fix: '严格闷住第 2 小节第 1 拍空弦 E，让紧随其后的 A5 反拍跳脱而出。',
            },
          ],
          checklist: [
            '第 1–2 小节无缝跨越小节线形成完整切分长句',
            '所有跨正拍四分切分音时值完整精准',
            '120 BPM 下脚拍稳固、重音犀利流畅',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '跨小节复合切分：由 2-& 推力衔接 1-& / 2-& 错位重音。' },
            { bars: '第 3–4 小节', note: '呼应乐句经 B5–A5–G5–B5 强劲砸回 E5。' },
          ],
        },
      },
      {
        id: 'ch06-04-multi-bar-motif-building',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 118,
        tuning: 'E Standard',
        techniques: ['Riff Composition', 'Blues Scale', 'Syncopation'],
        tracks: mkTracks(
          `:8 (0.6 2.5) 0.6{pm} 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} (3.6 5.5) | :8 (0.6 2.5) 0.6{pm} 3.6 0.5 1.5 2.5 0.5 3.6 | :8 (0.6 2.5) 0.6{pm} 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} (7.6 9.5) | :8 (5.6 7.5) (3.6 5.5) :4 (2.5 4.4) :8 1.5 0.5 3.6 0.6 |`,
          `:8 0.4 0.4 0.4 3.4 0.4 5.4 0.4 3.4 | :8 0.4 0.4 3.4 0.3 1.3 2.3 0.3 3.4 | :8 0.4 0.4 0.4 3.4 0.4 5.4 0.4 7.4 | :8 5.4 3.4 :4 2.3 :8 1.3 0.3 3.4 0.4 |`,
        ),
        en: {
          title: 'Multi-Bar Riff Motif Architecture (A–B–A′–C)',
          summary:
            'Build a memorable 4-bar metal verse riff by alternating a chugging power-chord statement (A), blues-scale answer (B), escalated variation (A′), and turnaround (C).',
          theoryExplanation:
            'Great metal songwriting relies on balancing repetition (so the listener hooks onto the groove) with subtle variation (so the riff tells a story). Notice how Bar 1 and Bar 3 share an identical opening rhythm, except Bar 3 climbs higher to B5 (7/9), launching into Bar 4’s decisive turnaround.',
          mechanics: {
            frettingHand:
              'Switch effortlessly between two-string power-chord shapes (Bars 1, 3) and single-note one-finger-per-fret blues shapes (Bars 2, 4).',
            pickingHand:
              'Keep your right-hand chug engine steady at all times—tight palm mutes on open-E transitions glue the chords and single-note fills into one unified groove.',
          },
          practiceSteps: [
            'Study the structure first: Bar 1 = A (Hook), Bar 2 = B (Blues Fill), Bar 3 = A′ (High Escalation), Bar 4 = C (Turnaround).',
            'Practice the hand-posture switch between Bar 1’s power chords and Bar 2’s single-note blues run at 84 BPM.',
            'Highlight the Bar 3 peak on B5 (7/9) so the listener hears the melodic lift clearly.',
            'Loop all 4 bars continuously up to 118 BPM, paying special attention to the Bar 4 blues turnaround re-entering Bar 1.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing Bar 3 identically to Bar 1 out of muscle memory instead of climbing to B5 (7/9).',
              fix: 'Visualize Bar 3’s final "&" reaching up to fret 7 as the climax of the 4-bar story.',
            },
            {
              mistake: 'Dragging the single-note turnaround in the second half of Bar 4.',
              fix: 'Keep alternate picking tight on 1.5–0.5–3.6–0.6 so beat 1 of Bar 1 slams back in right on time.',
            },
          ],
          checklist: [
            'Clear musical phrasing across all four roles (A → B → A′ → C)',
            'Effortless transitions between power-chord chugs and single-note blues runs',
            'Seamless multi-loop repetition at 118 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1 (A)', note: 'Core E5/G5/A5/G5 palm-muted rhythm hook.' },
            { bars: 'Bar 2 (B)', note: 'Single-note E blues-scale answer phrase.' },
            { bars: 'Bar 3 (A′)', note: 'Hook variation escalating up to B5 (7/9).' },
            { bars: 'Bar 4 (C)', note: 'Power-chord descent + blues-scale turnaround back to Bar 1.' },
          ],
        },
        zh: {
          title: '多小节 Riff 动机编排（A–B–A′–C）',
          summary: '通过“强力和弦主题（A）→ 布鲁斯答句（B）→ 高音升级变奏（A′）→ 结尾回转（C）”构筑极具记忆点的 4 小节金属主歌 Riff。',
          theoryExplanation:
            '优秀的金属 Riff 创作讲究“重复带来记忆点、变奏推进故事感”。对比第 1 小节与第 3 小节：前半段节奏完全一致，但第 3 小节尾音攀升至更高的 B5（7/9），顺势引爆第 4 小节的强力回转收束。',
          mechanics: {
            frettingHand: '在第 1、3 小节的双弦强力和弦手型与第 2、4 小节的一指一品单音手型间从容切换。',
            pickingHand: '保持恒定稳健的右手律动引擎，用紧致的空弦 E 闷音把和弦段落与单音加花无缝黏合。',
          },
          practiceSteps: [
            '先看清曲式逻辑：第 1 小节=A（主题）、第 2 小节=B（布鲁斯答句）、第 3 小节=A′（升调变奏）、第 4 小节=C（回转）。',
            '在 84 BPM 下打磨第 1 小节和弦切入第 2 小节单音布鲁斯句的手型转换。',
            '刻意突出第 3 小节末尾 B5（7/9）的高点张力，让听众听出情绪递进。',
            '连续循环全部 4 小节并提速至 118 BPM，确保第 4 小节布鲁斯回转丝滑衔回第 1 小节。',
          ],
          commonMistakes: [
            {
              mistake: '惯性把第 3 小节弹成和第 1 小节完全一样，漏掉了攀升至 7 品 B5 的变奏。',
              fix: '把第 3 小节最后一拍视作全句情绪顶点，提前锁定 7 品落点。',
            },
            {
              mistake: '第 4 小节后半段的单音回转略微拖拍，导致循环回第 1 小节时滞后。',
              fix: '5 弦 1–0 与 6 弦 3–0 用干脆紧凑的交替拨弦推回下小节第 1 拍。',
            },
          ],
          checklist: [
            '清晰呈现 A → B → A′ → C 四小节起承转合的音乐呼吸',
            '强力和弦闷音与布鲁斯单音线条无缝衔接',
            '118 BPM 下多轮循环衔接自然稳健',
          ],
          measureNotes: [
            { bars: '第 1 小节（A）', note: '核心 E5/G5/A5/G5 闷音主题动机。' },
            { bars: '第 2 小节（B）', note: 'E 小调布鲁斯单音呼应答句。' },
            { bars: '第 3 小节（A′）', note: '主题变奏尾音攀升至 B5（7/9）。' },
            { bars: '第 4 小节（C）', note: '强力和弦下行接布鲁斯音阶回转循环。' },
          ],
        },
      },
      {
        id: 'ch06-05-ch06-capstone-study',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 122,
        tuning: 'E Standard',
        techniques: ['Power Chords', 'Palm Muting', 'Fourth Dyads', 'Blues Scale', 'Syncopation', 'Capstone Etude'],
        tracks: mkTracks(
          `:8 (0.6 2.5) 0.6{pm} 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} (3.6 5.5) | :8 (0.6 2.5) 0.6{pm} 3.6 0.5 1.5 2.5 0.5 3.6 | :8 (0.6 2.5) 0.6{pm} x.6 (3.6 5.5) :4 (5.6 7.5) :8 (3.6 5.5) (0.6 2.5) | :8 0.5{h} 2.5 0.4{h} 2.4 :4 3.6{b (0 2)} (0.6 2.5) | :8 (0.5 2.4) 0.5{pm} (5.4 5.3) :4 (7.4 7.3) :8 0.5{pm} (5.4 5.3) (2.4 2.3) | :8 (0.5 2.4) 0.5{pm} (5.4 5.3) :4 (7.4 7.3) :8 (5.4 5.3) (2.4 2.3) (0.5 2.4) | :8 (0.6 2.5) 0.6{pm} (3.6 5.5) :4 (5.6 7.5) :8 0.6{pm} :4 (3.6 5.5) | :8 0.6{pm} (5.6 7.5) 0.6{pm} :4 (7.6 9.5) :8 (5.6 7.5) (3.6 5.5) (2.5 4.4) | :8 (0.6 2.5) 0.6{pm} 3.6 0.5 1.5{h} 2.5 0.4 2.4 | :8 1.5 0.5 3.6 0.6 :4 (3.6 5.5) (5.6 7.5) | :8 0.6{pm} (3.6 5.5) 0.6{pm} (5.6 7.5) 0.6{pm} (7.6 9.5) 0.6{pm} (5.6 7.5) | :4 (3.6 5.5) (2.5 4.4) :2 (0.6 2.5) |`,
          `:8 0.4 0.4 0.4 3.4 0.4 5.4 0.4 3.4 | :8 0.4 0.4 3.4 0.3 1.3 2.3 0.3 3.4 | :8 0.4 0.4 r 3.4 :4 5.4 :8 3.4 0.4 | :8 0.3 2.3 0.2 2.2 :4 3.4 0.4 | :8 0.3 0.3 5.3 :4 7.3 :8 0.3 5.3 2.3 | :8 0.3 0.3 5.3 :4 7.3 :8 5.3 2.3 0.3 | :8 0.4 0.4 3.4 :4 5.4 :8 0.4 :4 3.4 | :8 0.4 5.4 0.4 :4 7.4 :8 5.4 3.4 2.3 | :8 0.4 0.4 3.4 0.3 1.3 2.3 0.2 2.2 | :8 1.3 0.3 3.4 0.4 :4 3.4 5.4 | :8 0.4 3.4 0.4 5.4 0.4 7.4 0.4 5.4 | :4 3.4 2.3 :2 0.4 |`,
        ),
        en: {
          title: 'Vol. 1 Capstone Study: Forge of Thunder',
          summary:
            'Synthesize every Volume 1 foundation—power chords, palm muting, left-hand scratches, fourth dyads, legato, rhythm bends, upbeat syncopation, and blues-scale riffs—in a 12-bar concert-ready metal anthem.',
          theoryExplanation:
            'This 12-bar graduation piece celebrates everything you built across Chapters 1 through 6. Section A (Bars 1–4) unites power-chord chugs, a percussive left-hand scratch, blues-scale runs, legato hammer-ons, and a snarling bend; Section B (Bars 5–8) lifts into A-pedal fourth dyads and compound upbeat syncopation; Section C (Bars 9–12) fires an aggressive blues-scale sprint and full-bar upbeat climb into a thunderous G5–B5–E5 finish.',
          mechanics: {
            frettingHand:
              'Stay calm and economical across every technique transition—anticipate the Bar 5 shift to strings 4–3 fourth dyads and the Bar 9 return to low blues position one beat ahead.',
            pickingHand:
              'Anchor your palm gently near the saddle for instant mute/open toggling, keeping your eighth-note down/alternate engine effortless across all 12 bars.',
          },
          practiceSteps: [
            'Master each 4-bar section separately using A–B loop at 84 BPM: Section A (Bars 1–4), Section B (Bars 5–8), and Section C (Bars 9–12).',
            'Pay close attention to Bar 3’s left-hand dead mute (`x.6`) and Bar 4’s 0h2 legato → 3rd-fret half-step bend transition.',
            'Chain all 12 bars together at 96 BPM to verify smooth section transitions with zero hesitation.',
            'Use Progressive Speed Training (96 → 122 BPM) to earn full mastery of Heavy Metal Rhythm Vol. 1.',
          ],
          commonMistakes: [
            {
              mistake: 'Tensing your shoulders by Bar 9 and rushing the final upbeat climb in Bar 11.',
              fix: 'Exhale on the open A shift in Bar 5 and let your wrist—not your forearm—drive the final 4 bars.',
            },
            {
              mistake: 'Blurring the rhythmic distinction between palm-muted chugs, left-hand dead notes, and ringing syncopations.',
              fix: 'Keep every articulation crisp and purposeful; slow down by 10 BPM if any detail smears.',
            },
          ],
          checklist: [
            'Section A (Bars 1–4): power chords, left-hand mute, blues riff, legato, and bend all clean',
            'Section B (Bars 5–8): bright A-pedal fourth dyads and tight cross-bar syncopation',
            'Section C (Bars 9–12): ferocious blues run, upbeat climb, and thunderous E5 finale at 122 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–4', note: 'Section A — E5 main hook, blues answer, left-hand scratch, legato + bend.' },
            { bars: 'Bars 5–8', note: 'Section B — Open A pedal + 4th dyads transitioning into compound syncopation.' },
            { bars: 'Bars 9–12', note: 'Section C — Blues-scale sprint, upbeat accent climax, and G5–B5–E5 finale.' },
          ],
        },
        zh: {
          title: '第一册毕业综合练习曲：雷霆熔炉',
          summary: '在 12 小节演出级重金属战歌中全面融会第一册全部功底——强力和弦、掌心闷音、左手切音、四度双音、击勾弦、推弦、反拍切分与布鲁斯 Riff。',
          theoryExplanation:
            '这首 12 小节毕业综合曲凝聚了第 1–6 章的全部精华：A 段（1–4 小节）串联强力和弦闷音、左手切音、布鲁斯单音、击弦连奏与低音拉弦；B 段（5–8 小节）跃升至空弦 A 四度双音与跨小节复合切分；C 段（9–12 小节）以凶猛布鲁斯冲刺与整小节反拍爬升推向 G5–B5–E5 雷霆终章。',
          mechanics: {
            frettingHand: '在多种手型间保持沉着省力：提前一拍预判第 5 小节切入 4–3 弦四度双音，以及第 9 小节回归低把位布鲁斯指型。',
            pickingHand: '掌缘轻锚琴桥附近随时实现闷音/开放瞬切，全程 12 小节维持松弛稳定的八分律动引擎。',
          },
          practiceSteps: [
            '先在 84 BPM 下用 A–B 循环分别攻克三个 4 小节段落：A 段（1–4）、B 段（5–8）、C 段（9–12）。',
            '精抠第 3 小节左手制音切音（x.6）与第 4 小节 0h2 连奏接 3 品半音拉弦的衔接细节。',
            '在 96 BPM 下串联全部 12 小节，确认段与段之间过渡零卡顿。',
            '开启渐进变速训练（96 → 122 BPM），正式通关《重金属节奏吉他 · 第一册》！',
          ],
          commonMistakes: [
            {
              mistake: '弹到第 9 小节肩膀发紧，导致第 11 小节反拍爬升越来越赶。',
              fix: '在第 5 小节转入空弦 A 时顺势呼气松肩，最后 4 小节交给灵活的手腕发力。',
            },
            {
              mistake: '高速下闷音、左手切音与开放切分混为一谈、颗粒模糊。',
              fix: '若任何技巧出现糊音，主动降速 10 BPM 重新擦亮细节后再提速。',
            },
          ],
          checklist: [
            'A 段（1–4 小节）强力和弦、左手切音、布鲁斯句、击弦与拉弦颗颗清晰',
            'B 段（5–8 小节）空弦 A 四度双音明亮，跨小节复合切分精准稳健',
            'C 段（9–12 小节）122 BPM 下布鲁斯冲刺、反拍爬升与 E5 终章一气呵成',
          ],
          measureNotes: [
            { bars: '第 1–4 小节', note: 'A 段——E5 主线、布鲁斯答句、左手切音与击弦拉弦收束。' },
            { bars: '第 5–8 小节', note: 'B 段——空弦 A 四度双音衔接跨小节复合切分。' },
            { bars: '第 9–12 小节', note: 'C 段——布鲁斯高速冲刺、全小节反拍重音高潮与 G5–B5–E5 终章。' },
          ],
        },
      },
    ],
  },
];
