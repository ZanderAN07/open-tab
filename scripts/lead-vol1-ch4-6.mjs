/**
 * Heavy Metal Lead Guitar — Vol. 1 (Chapters 4–6, 16 exercises, EN + zh-CN)
 * Every exercise includes Lead Guitar (primary track) + Rhythm Guitar + Electric Bass backing.
 */

const mkLeadTracks = (leadTex, rhyTex, bassTex) => [
  { name: 'Lead Guitar', instrument: 30, tex: leadTex },
  { name: 'Rhythm Guitar', instrument: 29, tex: rhyTex },
  { name: 'Electric Bass', instrument: 34, isBass: true, tex: bassTex },
];

export const LEAD_VOL1_CH4_6 = [
  // ============================ CHAPTER 4 ============================
  {
    id: 'ch04',
    number: 4,
    en: {
      title: 'Chapter 4 — 5th-String Roots & Natural Minor',
      summary:
        'Map 5th-string roots and their movable pentatonic box, hear pentatonic scale degrees, unlock the full 7-note Natural Minor (Aeolian) scale, drill 3-note-per-string speed, and play the Chapter 4 solo study.',
      overview:
        'Chapter 4 doubles your fretboard fluency and elevates your melody writing from five notes to seven. First you will unlock 5th-string-root minor pentatonic shapes (making keys like D minor and C minor feel effortless right in the middle of the neck), train your ear to recognize scale degrees 1–b3–4–5–b7, and then add the dramatic 2nd and flat-6th degrees to master the full Natural Minor (Aeolian) scale—the quintessential sound of epic heavy metal soloing.',
      keyConcepts: [
        'Locate 5th-string roots (C=3, D=5, E=7, F=8, G=10) and play the movable 5th-string-root minor pentatonic box.',
        'Hear the distinct emotional character of every pentatonic scale degree (1=home, b3=minor cry, 4=tension, 5=power, b7=attitude).',
        'Add the expressive 2nd and haunting b6th degrees to unlock the 7-note Natural Minor (Aeolian) scale.',
        'Build smooth 3-note-per-string alternate-picking and legato speed across Aeolian positions.',
      ],
    },
    zh: {
      title: '第 4 章 — 5 弦根音把位与自然小调音阶',
      summary:
        '掌握 5 弦根音定位与可移动五声把位、听辨五声音阶音级、解锁完整七音自然小调（Aeolian）、每弦三音速弹与第 4 章独奏练习曲。',
      overview:
        '第 4 章让你的指板视野翻倍，并把旋律词汇从五声音阶升级至完整的七音自然小调。你将先攻克 5 弦根音小调五声指型（轻松在指板中段演奏 D 小调、C 小调等调性），训练耳朵识别 1–b3–4–5–b7 的音级色彩，随后加入极具史诗感的 2 音与降 6 音解锁自然小调（Aeolian），奏出纯正的重金属史诗独奏。',
      keyConcepts: [
        '牢记 5 弦自然音根音坐标（C=3、D=5、E=7、F=8、G=10）及对应 5 弦根音小调五声指型。',
        '听辨五个核心音级的情感气质（1=归属、b3=忧郁、4=悬置、5=力量、b7=叛逆）。',
        '融入大二度（2）与悲怆的小六度（b6），开启完整的七音自然小调（Aeolian）旋律语汇。',
        '通过每弦三音自然小调指型建立流畅高效的交替拨弦与连奏速弹能力。',
      ],
    },
    exercises: [
      {
        id: 'ch04-01-fifth-string-pentatonic-shape',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 100,
        tuning: 'E Standard',
        techniques: ['5th-String Root', 'Minor Pentatonic', 'Fretboard Mapping'],
        tracks: mkLeadTracks(
          `:8 5.5 8.5 5.4 7.4 5.3 7.3 6.2 8.2 | :8 5.1 8.1 5.1 8.2 6.2 7.3 5.3 7.4 | :8 5.4 8.5 :4 5.5{v} :8 5.3 7.3 6.2 8.2 | :8 6.2 7.3 5.3 7.4 :2 7.3{v} |`,
          `:1 (5.5 7.4) | :1 (3.5 5.4) | :1 (1.5 3.4) | :1 (5.5 7.4) |`,
          `:1 5.3 | :1 3.3 | :1 1.3 | :1 5.3 |`,
        ),
        en: {
          title: '5th-String-Root Minor Pentatonic Shape (D Minor)',
          summary:
            'Master the essential 5th-string-root minor pentatonic pattern in D minor (fret 5) with its signature B-string fret-6 adjustment.',
          theoryExplanation:
            'Whenever a song is in C minor (5th string fret 3), D minor (fret 5), or E minor (fret 7), playing from the 5th-string root avoids jumping awkwardly to extreme ends of the neck. Notice how strings 5–4–3 mirror Box 1 (`5–8, 5–7, 5–7`), while string 2 shifts up one fret (`6–8`) to compensate for the guitar’s G-to-B major-third tuning.',
          mechanics: {
            frettingHand:
              'Assign index to fret 5, middle finger cleanly to B-string fret 6 (F, the minor 3rd!), ring to fret 7, and pinky to fret 8—zero hand shifting needed.',
            pickingHand:
              'Keep strict alternate picking crisp and balanced across all five strings, resting your palm lightly over the unused low E string.',
          },
          practiceSteps: [
            'Locate both D roots inside this shape before playing: 5th string fret 5 (`5.5`) and 3rd string fret 7 (`7.3`).',
            'Drill the G-to-B string transition (`5.3 → 7.3 → 6.2 → 8.2`) slowly at 70 BPM so your middle finger hits fret 6 automatically.',
            'Practice the melodic phrase in Bars 3–4 resolving directly onto the middle D root (`7.3{v}`).',
            'Ramp smoothly from 70 BPM to 100 BPM—then try transposing the identical shape down 2 frets to C minor (fret 3) or up 2 frets to E minor (fret 7)!',
          ],
          commonMistakes: [
            {
              mistake: 'Playing 5.2 instead of 6.2 on the B string out of 6th-string Box-1 habit.',
              fix: 'Remember: on the 5th-string minor shape, the B string uses middle (fret 6) and pinky (fret 8), never fret 5.',
            },
            {
              mistake: 'Letting the low open E string rumble while playing in D minor.',
              fix: 'Lightly touch string 6 with the tip of your index finger or right palm edge to keep it dead quiet.',
            },
          ],
          checklist: [
            'Both D roots (5.5 and 7.3) identified immediately without hesitation',
            'Middle finger hits B-string fret 6 (6.2) cleanly both ascending and descending',
            'Clean alternate-picking flow across all 4 bars at 100 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Full 5th-string-root D minor pentatonic ascent and upper descent.' },
            { bars: 'Bars 3–4', note: 'Low D root anchor followed by a singing phrase landing on the 3rd-string D octave (7.3).' },
          ],
        },
        zh: {
          title: '5 弦根音小调五声音阶指型（D 小调）',
          summary: '掌握第 5 品 5 弦根音 D 小调五声把位，熟练适应 B 弦右移一品（6–8 品）的标志性指法。',
          theoryExplanation:
            '当歌曲处于 C 小调（5 弦 3 品）、D 小调（5 品）或 E 小调（7 品）时，使用 5 弦根音指型让你稳居指板舒适中段而不必满指板狂奔。5、4、3 弦结构与第一把位类似（5–8、5–7、5–7），唯有 B 弦因调弦关系右移一品变为 6–8 品。',
          mechanics: {
            frettingHand: '食指守 5 品、中指精准按 B 弦 6 品（小三音 F）、无名指按 7 品、小指按 8 品——四指原位不动全覆盖。',
            pickingHand: '严格交替拨弦，右手掌缘自然护住不发声的 6 弦避免低音串鸣。',
          },
          practiceSteps: [
            '开弹前先点亮把位内两个 D 根音：5 弦 5 品（5.5）与 3 弦 7 品（7.3）。',
            '在 70 BPM 下重点打磨 G→B 弦衔接（5.3 → 7.3 → 6.2 → 8.2），让中指自然落定 6 品。',
            '练习第 3–4 小节旋律句，体会稳稳落定 3 弦 7 品高八度根音 D 的归属感。',
            '提速至 100 BPM，顺便尝试整体左移两品（C 小调）或右移两品（E 小调）验证移调规律！',
          ],
          commonMistakes: [
            {
              mistake: '受 6 弦第一把位惯性影响，在 B 弦错按 5 品而非 6 品。',
              fix: '牢记 5 弦小调五声把位的 B 弦口诀：“中指 6、小指 8”。',
            },
            {
              mistake: '6 弦空弦 E 共振嗡鸣破坏 D 小调和声纯度。',
              fix: '食指指尖微触 6 弦或靠右手掌缘将其彻底静音。',
            },
          ],
          checklist: [
            '瞬间定位 5.5 与 7.3 两个 D 根音坐标',
            '上下行经过 B 弦 6.2（中指）零误按',
            '100 BPM 下 4 小节交替拨弦流畅清晰',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '5 弦根音 D 小调五声音阶完整上行与折返。' },
            { bars: '第 3–4 小节', note: '低音根音定调后奏出歌唱乐句，落定 3 弦 7 品根音 D。' },
          ],
        },
      },
      {
        id: 'ch04-02-pentatonic-scale-degrees',
        type: 'riff',
        difficulty: 'Beginner',
        targetBpm: 98,
        tuning: 'E Standard',
        techniques: ['Scale Degrees', '5th-String Root', 'Full-Step Bend'],
        tracks: mkLeadTracks(
          `:4 7.3{v} :8 5.3 7.4 :4 6.2{v} r | :8 6.2 8.2 8.2{b (0 4)} 5.1 :4 8.2{v} 6.2 | :8 5.1 8.1 8.1{b (0 4)} 8.1 :4 5.1{v} 8.2 | :8 6.2 7.3 5.3 7.4 :2 7.3{v} |`,
          `:1 (5.5 7.4) | :1 (1.6 3.5) | :1 (3.5 5.4) | :1 (5.5 7.4) |`,
          `:1 5.3 | :1 1.4 | :1 3.3 | :1 5.3 |`,
        ),
        en: {
          title: 'Hearing & Phrasing Core Scale Degrees (1–b3–4–5–b7)',
          summary:
            'Explore how each degree in D minor pentatonic—root (D), minor 3rd (F), 4th (G), 5th (A), and b7 (C)—carries a distinct melodic voice.',
          theoryExplanation:
            'Great soloists don’t just see fret numbers—they hear scale degrees. In D minor pentatonic, landing on 1 (D, `7.3`) feels completely resolved; leaning into b3 (F, `6.2`) brings soulful minor pathos; bending 4→5 (`8.2` G up to A) delivers classic rock power; and bending b7→1 (`8.1` C up to D) creates soaring finality.',
          mechanics: {
            frettingHand:
              'Feel the sweet resonance of each target fret (`7.3` = 1, `6.2` = b3, `8.2` = 4, `5.1` = 5, `8.1` = b7) and use three-finger support on both 8th-fret bends.',
            pickingHand:
              'Shape dynamics around the degrees—lean confidently into bent 4→5 and b7→1 peaks, then soften gently onto b3 and root resolutions.',
          },
          practiceSteps: [
            'Play slowly at 68 BPM while naming each degree aloud on long notes: Bar 1 = Root (7.3) → b3 (6.2), Bar 2 = 4→5 bend (8.2), Bar 3 = b7→1 bend (8.1) → 5 (5.1).',
            'Listen to how b3 (`6.2`, F) blossoms warmly against the F5 chord entering in Bar 2.',
            'Verify intonation on both full-step bends (`8.2` G→A matching `5.1`, and `8.1` C→D matching `10.1`).',
            'Ramp up to 98 BPM letting every scale degree speak like a vocal melody.',
          ],
          commonMistakes: [
            {
              mistake: 'Treating all five notes as interchangeable filler without noticing which ones resolve versus create tension.',
              fix: 'Pause on each sustained vibrato note and actively feel whether it wants to rest (1, b3, 5) or move (4, b7).',
            },
            {
              mistake: 'Forgetting to brace your pinky/ring bend on 8.1 with index and middle fingers behind it.',
              fix: 'Shift ring finger onto 8.1 (with index+middle assisting) for effortless full-step power.',
            },
          ],
          checklist: [
            'Can hear and identify degrees 1, b3, 4, 5, and b7 inside the 5th-string shape',
            'Both 4→5 (`8.2`) and b7→1 (`8.1`) full-step bends lock cleanly onto pitch',
            'Expressive melodic storytelling across all 4 bars at 98 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Root (1) moving cleanly to the expressive minor 3rd (b3, 6.2).' },
            { bars: 'Bar 2', note: '4th bent up to 5th (8.2→A) soaring over the F5 change.' },
            { bars: 'Bars 3–4', note: 'b7 bent to high root (8.1→D), settling via 5th and b3 back home to D (7.3).' },
          ],
        },
        zh: {
          title: '五声音阶核心音级听觉与分句（1–b3–4–5–b7）',
          summary: '在 D 小调 5 弦把位中体会根音（1）、小三度（b3）、纯四度（4）、纯五度（5）与小七度（b7）各自的独特情绪色彩。',
          theoryExplanation:
            '顶级主奏手脑中想的不是冷冰冰的品格数字，而是音级色彩。在 D 小调中，1 音（D，7.3）安稳归家，b3 音（F，6.2）饱含深沉忧郁，4→5 推弦（8.2）充满硬摇滚张力，而 b7→1 推弦（8.1）则带来冲破云霄的终极爆发。',
          mechanics: {
            frettingHand: '用心记住五个核心音级在指板上的手感坐标（7.3=1、6.2=b3、8.2=4、5.1=5、8.1=b7），8 品两处全音推弦均用无名指+食中指三指合力。',
            pickingHand: '随音级情绪塑造动态：4→5 与 b7→1 高音推弦饱满有力，b3 与根音落脚处温润舒展。',
          },
          practiceSteps: [
            '在 68 BPM 下慢练并默念长音音级：第 1 小节 1→b3，第 2 小节 4→5 推弦，第 3 小节 b7→1 推弦→5。',
            '细听第 2 小节进入 F5 和弦时，b3（F，6.2）与其产生的温暖共鸣。',
            '校准两处全音推弦音准：8.2 推满后与 5.1（A）同音，8.1 推满后与 10.1（高音 D）同音。',
            '提速至 98 BPM，让每个音级真正唱出旋律情绪。',
          ],
          commonMistakes: [
            {
              mistake: '把五个音一律当成流水账音阶来弹，分不清稳定音与张力音。',
              fix: '在每个长音揉弦上静心聆听：感受 1/b3/5 的稳定停靠感与 4/b7 的渴望推进感。',
            },
            {
              mistake: '1 弦 8 品用孤单小指硬推导致偏低跑调。',
              fix: '推 8.1 时顺势由无名指接管并配食中指助推，轻松推满两品。',
            },
          ],
          checklist: [
            '能够听辨并主动运用 5 弦把位内的 1、b3、4、5、b7 五个音级',
            '4→5（8.2）与 b7→1（8.1）全音推弦音准完全到位',
            '98 BPM 下 4 小节情绪起伏分明、极具歌唱性',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '根音（1）过渡至富有深情的小三度（b3，6.2）。' },
            { bars: '第 2 小节', note: '4→5 全音推弦（8.2）呼应 F5 和声转换。' },
            { bars: '第 3–4 小节', note: 'b7→1 高潮推弦（8.1），经 5 音与 b3 音温柔落定根音 D。' },
          ],
        },
      },
      {
        id: 'ch04-03-natural-minor-aeolian-scale',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 102,
        tuning: 'E Standard',
        techniques: ['Natural Minor', 'Aeolian Mode', 'Color Tones'],
        tracks: mkLeadTracks(
          `:8 5.6 7.6 8.6 5.5 7.5 8.5 5.4 7.4 | :8 4.3 5.3 7.3 5.2 6.2 8.2 5.1 7.1 | :8 8.1 7.1 5.1 8.2 6.2 5.2 7.3 5.3 | :8 4.3 7.4 5.4 8.5 7.5 5.5 :4 5.6{v} |`,
          `:1 (5.6 7.5) | :1 (1.6 3.5) | :1 (5.5 7.4) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 1.4 | :1 5.3 | :1 5.4 |`,
        ),
        en: {
          title: 'A Natural Minor (Aeolian) 7-Note Scale',
          summary:
            'Expand minor pentatonic into the epic 7-note A Natural Minor scale (A–B–C–D–E–F–G) by adding the haunting 2nd (B) and b6th (F) degrees.',
          theoryExplanation:
            'Adding just two notes—the major 2nd (B) and the minor 6th (F)—to A minor pentatonic unlocks the Natural Minor (Aeolian) scale, the backbone of Iron Maiden, Metallica, and melodic metal. Notice the half-step tension pairs B–C (`7–8`) and E–F (`7–8` on string 5, `5–6` on string 2): those semitone rubs give heavy metal its heroic, melancholic sweep.',
          mechanics: {
            frettingHand:
              'Keep index anchored around fret 5, reaching back briefly with index to fret 4 on the G string (`4.3`, B) before pivoting cleanly back to fret 5 on the B string (`5.2`, E).',
            pickingHand:
              'Maintain strict alternate picking cleanly through the mix of 3-note and 2-note strings.',
          },
          practiceSteps: [
            'Ascend Bars 1–2 slowly at 70 BPM, listening carefully whenever you strike the two new color tones: B (`7.6`, `4.3`, `7.1`) and F (`8.5`, `6.2`).',
            'Drill the G-string fret-4 stretch (`7.4 → 4.3 → 5.3 → 7.3`) so your index reaches back smoothly without pulling your thumb out of place.',
            'Descend Bars 3–4 cleanly with strict alternate picking down to the low A root (`5.6`).',
            'Ramp up from 70 BPM to 102 BPM with bell-like melodic clarity.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing B-string fret 7 instead of fret 6, accidentally turning Natural Minor into Dorian.',
              fix: 'Lock in the signature Aeolian half-step on string 2: `5–6–8` (index–middle–pinky).',
            },
            {
              mistake: 'Shifting your entire hand downward to reach G-string fret 4 (`4.3`), then scrambling back to fret 5.',
              fix: 'Keep your palm anchored in 5th position and simply extend your index finger back one fret to grab `4.3`.',
            },
          ],
          checklist: [
            'Clean index extension to `4.3` (B) both ascending and descending without dislodging 5th position',
            'Clear half-step color tones on `7–8` (B–C) and `5–6` (E–F)',
            'Even, fluid 7-note Aeolian ascent and descent at 102 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Full 2-octave A Natural Minor ascent highlighting 2nd (B) and b6th (F) degrees.' },
            { bars: 'Bars 3–4', note: 'Complete melodic Aeolian descent resolving smoothly onto low A (5.6).' },
          ],
        },
        zh: {
          title: 'A 自然小调（Aeolian）七声音阶',
          summary: '在五声音阶中加入充满史诗与忧郁色彩的大二度（B）与小六度（F），掌握完整的七音 A 自然小调音阶。',
          theoryExplanation:
            '在 A 小调五声音阶中补充 B（2 音）与 F（b6 音），即构成铁娘子、Metallica 等史诗旋律金属的命脉——自然小调（Aeolian）。其中 B–C（7–8 品）与 E–F（5 弦 7–8 品、2 弦 5–6 品）两组半音紧贴，正是金属独奏悲壮史诗感的秘密武器。',
          mechanics: {
            frettingHand: '手型稳守第 5 把位，经过 G 弦 4 品（B 音）时仅由食指后伸一品顺手摘取，随即轻松回到 B 弦 5 品（E）。',
            pickingHand: '面对每弦 3 音与 2 音交替分布，始终保持严格的上下交替拨弦不乱拍。',
          },
          practiceSteps: [
            '在 70 BPM 下慢练第 1–2 小节上行，用心听辨两颗新色彩音：B（7.6、4.3、7.1）与 F（8.5、6.2）。',
            '反复打磨 G 弦食指后伸衔接（7.4 → 4.3 → 5.3 → 7.3），大拇指稳稳留在琴颈后方不动。',
            '第 3–4 小节严格交替拨弦流畅下行落回 6 弦 5 品根音 A。',
            '逐步提速至 102 BPM，保持每个半音过渡晶莹清晰。',
          ],
          commonMistakes: [
            {
              mistake: 'B 弦误按成 7 品而非 6 品，把自然小调弹成了多利亚调式。',
              fix: '牢记自然小调 B 弦标志性半音指法：5–6–8 品（食指–中指–小指）。',
            },
            {
              mistake: '为了按 4.3 整个手掌左移半把位，回 B 弦时又仓促跳回。',
              fix: '手掌保持在 5 把位中心，仅伸展食指左侧指缘轻取 4 品即可。',
            },
          ],
          checklist: [
            '上下行食指后伸抓取 4.3（B）干净利落不破坏整体把位',
            '精准凸显 7–8（B–C）与 5–6（E–F）半音史诗张力',
            '102 BPM 下两八度自然小调流畅均匀通关',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '双八度 A 自然小调完整上行，凸显 2 音与 b6 音色彩。' },
            { bars: '第 3–4 小节', note: '连贯下行完美归位于低音根音 A（5.6）。' },
          ],
        },
      },
      {
        id: 'ch04-04-natural-minor-speed-drill',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 114,
        tuning: 'E Standard',
        techniques: ['3-Note-Per-String', 'Natural Minor', '16th Notes', 'Speed Drill'],
        tracks: mkLeadTracks(
          `:16 5.6 7.6 8.6 5.5 7.5 8.5 5.4 7.4 9.4 5.3 7.3 9.3 6.2 8.2 10.2 7.1 | :16 8.1 10.1 8.1 7.1 10.2 8.2 6.2 9.3 7.3 5.3 9.4 7.4 5.4 8.5 7.5 5.5 | :16 5.3{h} 7.3{h} 9.3 6.2{h} 8.2{h} 10.2 7.1{h} 8.1{h} 10.1 8.1{h} 7.1 10.2{h} 8.2{h} 6.2 9.3{h} 7.3 | :16 5.3 9.4 7.4 5.4 8.5 7.5 5.5 8.6 :2 5.6{v} |`,
          `:2 (5.6 7.5) (1.6 3.5) | :2 (3.6 5.5) (5.6 7.5) | :2 (5.5 7.4) (0.6 2.5) | :1 (5.6 7.5) |`,
          `:2 5.4 1.4 | :2 3.4 5.4 | :2 5.3 0.4 | :1 5.4 |`,
        ),
        en: {
          title: '3-Note-Per-String Natural Minor Speed Drill',
          summary:
            'Unlock blistering modern metal fluidity with symmetrical 3-note-per-string A Natural Minor shapes using both alternate picking and legato.',
          theoryExplanation:
            'Arranging Natural Minor with exactly three notes on every string (`5-7-8 / 5-7-8 / 5-7-9 / 5-7-9 / 6-8-10 / 7-8-10`) gives your picking hand a predictable mechanical rhythm and lets your fretting hand fly with effortless 3-note hammer-on/pull-off bursts—the gold standard of neoclassical and shred metal.',
          mechanics: {
            frettingHand:
              'Shift smoothly up one fret at string 2 (`6–8–10`) and string 1 (`7–8–10`) using relaxed index–middle–pinky and index–ring–pinky stretches; keep your thumb centered behind the neck.',
            pickingHand:
              'In Bars 1–2, use crisp strict alternate picking across all 16th notes; in Bar 3, switch seamlessly to fluid legato (picking only the first note of each string!).',
          },
          practiceSteps: [
            'Memorize the symmetrical pair groupings at 72 BPM: Strings 6–5 (`5-7-8`), Strings 4–3 (`5-7-9`), String 2 (`6-8-10`), String 1 (`7-8-10`).',
            'Loop Bars 1–2 using strict alternate picking—notice how every string starts on an alternating downstroke then upstroke.',
            'Loop Bar 3 focusing purely on explosive, even legato hammer-ons and pull-offs across the top three strings.',
            'Ramp progressively from 72 BPM to 114 BPM while keeping your neck hand light and tension-free.',
          ],
          commonMistakes: [
            {
              mistake: 'Gripping the neck tightly during the 5–7–9 whole-step stretches on strings 4 and 3.',
              fix: 'Drop your thumb slightly lower behind the neck so your fingers fan out effortlessly across four frets.',
            },
            {
              mistake: 'Losing track of beat groupings when 3-note strings cycle across 4-note 16th beats.',
              fix: 'Keep tapping your foot on beats 1–2–3–4 and let the 3-against-4 melodic ripple propel your phrasing forward.',
            },
          ],
          checklist: [
            'Symmetrical 3-note-per-string Aeolian stretches (`5-7-8`, `5-7-9`, `6-8-10`, `7-8-10`) execute cleanly',
            'Bars 1–2 maintain crisp strict alternate picking with zero string snagging',
            'Bar 3 legato wave flows at equal volume and locks back to A (5.6) at 114 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Full 6-string 3-note-per-string Aeolian alternate-picked ascent and descent.' },
            { bars: 'Bars 3–4', note: 'Top-3-string legato cascade descending back to a commanding low A root.' },
          ],
        },
        zh: {
          title: '每弦三音自然小调速弹与连奏训练',
          summary: '以对称的每弦三音 A 自然小调指型（5-7-8 / 5-7-9 / 6-8-10 / 7-8-10），同时锤炼现代速弹交替拨弦与丝滑连奏。',
          theoryExplanation:
            '把自然小调排布为工整的每弦三音指型，是新古典与现代速弹金属的黄金标准：对称的弦间切换为右手建立高度规律的拨弦节奏，同时让左手得以一口气甩出每弦三连击勾弦风暴。',
          mechanics: {
            frettingHand: '大拇指沉稳置中于琴颈背面，从容撑开 4、3 弦 5–7–9 的全全音跨度，并在 2 弦（6–8–10）与 1 弦（7–8–10）顺势右移一格。',
            pickingHand: '第 1–2 小节坚持颗粒分明的严格 16 分交替拨弦；第 3 小节切换为每弦只拨首音的丝滑连奏模式。',
          },
          practiceSteps: [
            '在 72 BPM 下记住配对指型：6–5 弦（5-7-8）、4–3 弦（5-7-9）、2 弦（6-8-10）、1 弦（7-8-10）。',
            '循环练习第 1–2 小节严格交替拨弦，适应奇数三音跨弦带来的下/上起拨交替。',
            '单独精练第 3 小节高音三弦击勾连奏波浪，保证每个未拨音都爆发力饱满。',
            '开启渐进变速由 72 BPM 推至 114 BPM，全程保持手腕与指根彻底放松。',
          ],
          commonMistakes: [
            {
              mistake: '按 5–7–9 宽跨度时死捏琴颈导致虎口酸痛僵硬。',
              fix: '略微降低大拇指位置，让四指像扇面一样自然展开，轻松覆盖五品宽度。',
            },
            {
              mistake: '每弦三音遇上每拍四个 16 分音符时心里乱拍。',
              fix: '脚稳稳锚定四分主拍，享受三音与四拍错位滚动带来的炫技推进感。',
            },
          ],
          checklist: [
            '5-7-8、5-7-9、6-8-10、7-8-10 每弦三音指型舒展无打品',
            '第 1–2 小节严格交替拨弦跨弦流畅零卡顿',
            '114 BPM 下第 3 小节高速连奏波浪饱满均匀、完美收官',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '横跨六弦的每弦三音自然小调 16 分交替拨弦往返。' },
            { bars: '第 3–4 小节', note: '高音三弦高速击勾连奏瀑布疾驰落回低音根音 A。' },
          ],
        },
      },
      {
        id: 'ch04-05-ch04-solo-study',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Natural Minor', 'Aeolian Mode', '3-Note-Per-String', 'Solo Etude'],
        tracks: mkLeadTracks(
          `:8 5.3 7.3 9.3 6.2 :4 5.2{v} r | :8 5.2 6.2 8.2 10.2 :4 6.2{v} 5.2 | :8 7.3 9.3 6.2 8.2 :4 10.2{v} 8.2 | :8 7.1 8.1 7.1 10.2 :2 9.3{v} | :16 5.3{h} 7.3{h} 9.3 6.2{h} 8.2{h} 10.2 7.1 8.1 :4 10.1{b (0 4)} 10.1{v} | :8 10.1{h} 8.1 7.1 10.2 8.2 6.2 :4 6.2{v} | :16 5.4 7.4 9.4 5.3 7.3 9.3 6.2 8.2 10.2 7.1 8.1 10.1 :4 8.1{b (0 4)} | :4 8.1{b (0 4)} 7.1 :2 10.2{v} |`,
          `:8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} | :8 (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} | :8 (0.6 2.5) 0.6{pm} 0.6{pm} (0.6 2.5) :2 (0.6 2.5) | :8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} | :8 (5.5 7.4) 5.5{pm} (5.5 7.4) 5.5{pm} (0.6 2.5) 0.6{pm} (0.6 2.5) 0.6{pm} | :1 (5.6 7.5) |`,
          `:8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 | :8 5.3 5.3 5.3 5.3 5.3 5.3 5.3 5.3 | :8 0.4 0.4 0.4 0.4 :2 0.4 | :8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 | :8 5.3 5.3 5.3 5.3 0.4 0.4 0.4 0.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Chapter 4 Solo Study: Crimson Horizons',
          summary:
            'Soar across an epic Am → F → Dm → E progression exploiting haunting Aeolian half-steps (F→E and C→B), 3-note-per-string runs, and heroic high bends.',
          theoryExplanation:
            'This 8-bar melodic metal solo showcases why the Natural Minor scale sounds so monumental. In Bars 1–4, long emotional melodies lean straight into the poignant b6→5 resolution (`6.2 → 5.2`, F→E) and the soaring 2nd degree (`7.1`, B) over E5; then Bars 5–8 unleash 3-note-per-string legato and alternate-picking runs culminating in high-E bends.',
          mechanics: {
            frettingHand:
              'Let the weeping semitone resolutions (`6.2 → 5.2` and `8.1 → 7.1`) sing with warm vibrato before shifting seamlessly into 3-note-per-string shred speed in Bars 5 and 7.',
            pickingHand:
              'Contrast singing melodic touch in Bars 1–4 against fiery, razor-precise 16th-note bursts in Bars 5–7.',
          },
          practiceSteps: [
            'Learn Bars 1–4 slowly at 76 BPM—savor how every target note matches the chord beneath it (E over Am, F over F5, A over Dm, E over E5).',
            'Loop Bar 5 at 80 BPM to master the smooth 3-note-per-string legato sweep directly into the screaming `10.1` (D→E) full-step bend.',
            'Loop Bar 7 at 80 BPM to lock the 12-note 3-note-per-string ascent into the beat-4 `8.1` (C→D) bend.',
            'Connect all 8 bars cleanly and ramp from 76 BPM up to 108 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Playing Bars 1–4 mechanically without highlighting the dramatic F→E (`6.2→5.2`) half-step tension.',
              fix: 'Lean expressively into F (`6.2`) on Bar 1 beat 2& and Bar 2 beat 3 before resolving gracefully to E (`5.2`).',
            },
            {
              mistake: 'Arriving flat on the 10th-fret high-E bend in Bar 5 after the fast legato flurry.',
              fix: 'Plant your ring finger firmly on `10.1` with index+middle braced immediately behind it right on beat 3.',
            },
          ],
          checklist: [
            'Expressive Aeolian half-step melodies (F→E, C→B) sing cleanly in Bars 1–4',
            'Bar 5 legato burst and Bar 7 alternate-picked 3nps climb execute smoothly',
            'Full 8-bar melodic metal solo shines at 108 BPM over Rhythm + Bass',
          ],
          measureNotes: [
            { bars: 'Bars 1–4', note: 'Epic melodic Aeolian theme targeting E, F, A, and E across Am–F–Dm–E.' },
            { bars: 'Bars 5–6', note: '3-note-per-string legato launch into D→E bend (`10.1`) and weeping descent to F.' },
            { bars: 'Bars 7–8', note: 'Blazing 3nps ascent across four strings into climactic high bends landing on B-10 A.' },
          ],
        },
        zh: {
          title: '第 4 章独奏练习曲：绯红地平线',
          summary: '在史诗级 Am → F → Dm → E 进行上纵情挥洒自然小调标志性半音张力（F→E、C→B）、每弦三音高速跑动与高音英雄推弦。',
          theoryExplanation:
            '这首 8 小节旋律金属独奏淋漓尽致地展现自然小调的史诗气势：第 1–4 小节以深情旋律紧扣悲怆的 b6→5（F→E）解决与 E5 上高亢的 2 音（B）；第 5–8 小节瞬间切入每弦三音连奏与交替拨弦风暴，最终在 1 弦高音推弦中抵达巅峰。',
          mechanics: {
            frettingHand: '前 4 小节尽情让半音解决（6.2→5.2 与 8.1→7.1）在温润揉弦中歌唱，第 5 与第 7 小节干脆切换至舒展的每弦三音速弹手型。',
            pickingHand: '前 4 小节触弦饱含歌唱张力，第 5–7 小节切换为干脆凌厉的 16 分速弹颗粒。',
          },
          practiceSteps: [
            '在 76 BPM 下精练第 1–4 小节，细品每个长音与下方和弦的史诗共鸣（Am 落 E、F 落 F、Dm 落 A、E 落 E）。',
            '在 80 BPM 下循环打磨第 5 小节：三音连奏无缝起跳直击 1 弦 10 品全音推弦（D→E）。',
            '循环精练第 7 小节横跨四弦的 12 音每弦三音疾速攀升接第 4 拍 8.1 推弦。',
            '贯通全部 8 小节，稳步从 76 BPM 提速至 108 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '前 4 小节平淡走过场，没有突出 F→E（6.2→5.2）半音的宿命张力。',
              fix: '在 6.2 上稍作感情重音倾注，再温柔滑落解决至 5.2。',
            },
            {
              mistake: '第 5 小节高速连奏后接 10.1 推弦匆忙推不到位。',
              fix: '第 3 拍无名指果断站稳 10.1，食中指瞬间并拢助推顶满全音。',
            },
          ],
          checklist: [
            '第 1–4 小节自然小调半音旋律（F→E、C→B）饱满动人',
            '第 5 小节三音连奏与第 7 小节每弦三音交替爬升流畅无瑕',
            '108 BPM 下全曲 8 小节气势恢宏、音准稳健',
          ],
          measureNotes: [
            { bars: '第 1–4 小节', note: '史诗感自然小调主旋律紧扣 Am–F–Dm–E 和声落点。' },
            { bars: '第 5–6 小节', note: '每弦三音连奏引爆 10.1 全音推弦并哀婉下行至 F。' },
            { bars: '第 7–8 小节', note: '横跨四弦的每弦三音高速冲刺衔接高音推弦，庄严收于 10.2 A。' },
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
      title: 'Chapter 5 — Scale Sequences, Dorian Mode & Overbends',
      summary:
        'Refine inside/outside pick crossing, master 3- and 4-note scale sequences and musical sequence licks, unlock Dorian mode lead phrasing, unleash 16th-note triplet bursts and 1.5-step overbends, and conquer the Chapter 5 solo study.',
      overview:
        'Chapter 5 delivers the virtuoso phrasing toolkit of classic 80s and modern metal lead guitar. You will eliminate pick snagging across string crossings, transform dry scales into cascading 3- and 4-note sequences, inject bright Dorian color (natural 6th) over minor vamps, fire blistering 16th-note triplet bursts and screaming 1.5-step overbends, and fuse every technique into an exhilarating Chapter 5 solo study.',
      keyConcepts: [
        'Keep pick crossings frictionless on both inside (between two strings) and outside (over two strings) alternate-picking paths.',
        'Build cascading velocity with continuous 3-note and 4-note scale sequences rather than plain straight-up/down scales.',
        'Highlight the bright natural 6th degree (F# in A Dorian) for sophisticated fusion-metal and classic rock swagger.',
        'Combine blistering 6-notes-per-beat 16th-note triplets with dramatic 3-fret (1.5-step) overbends.',
      ],
    },
    zh: {
      title: '第 5 章 — 模进乐句、多利亚调式与大跨度推弦',
      summary:
        '精进内外跨弦拨弦机制、掌握三音与四音音阶模进及实战模进乐句、解锁多利亚调式（Dorian）、爆发 16 分三连音与一小半音（1.5 音）极限推弦，并拿下第 5 章独奏练习曲。',
      overview:
        '第 5 章为你装上经典 80 年代与现代重金属速弹大师的炫技引擎。你将彻底根除交替拨弦跨弦卡顿，把平淡音阶化为飞瀑般的三音与四音模进，在金属律动中注入明亮潇洒的多利亚（大六度）色彩，引爆每拍六音的 16 分三连音风暴与撕裂天际的三品（1.5 音）大跨度推弦，并在章末练习曲中酣畅展现。',
      keyConcepts: [
        '消除内跨弦与外跨弦时的拨片挂弦阻力，打通高速交替拨弦的最后瓶颈。',
        '用连绵奔涌的三音/四音音阶模进取代单调直线上下行，大幅提升乐句华丽度。',
        '精准突出明亮的大六度（A 多利亚中的 F#），赋予小调独奏冷峻而昂扬的摇滚融合色彩。',
        '融合每拍六音的 16 分三连音疾驰爆发与充满戏剧张力的三品（1.5 全音）超幅推弦。',
      ],
    },
    exercises: [
      {
        id: 'ch05-01-string-crossing-pick-mechanics',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 116,
        tuning: 'E Standard',
        techniques: ['String Crossing', 'Inside Picking', 'Outside Picking'],
        tracks: mkLeadTracks(
          `:16 5.3 7.3 5.2 7.3 5.3 7.3 5.2 7.3 5.2 8.2 5.1 8.2 5.2 8.2 5.1 8.2 | :16 8.1 5.1 8.2 5.1 8.1 5.1 8.2 5.1 8.2 5.2 7.3 5.2 8.2 5.2 7.3 5.2 | :16 5.4 7.3 5.4 7.3 5.3 8.2 5.3 8.2 5.2 8.1 5.2 8.1 8.1 5.2 8.1 5.2 | :16 8.2 5.3 8.2 5.3 7.3 5.4 7.3 5.4 :2 7.4{v} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Clean Inside & Outside String-Crossing Mechanics',
          summary:
            'Eliminate picking bottlenecks by isolating rapid alternate-picked string crossings on adjacent strings with minimal pick escape.',
          theoryExplanation:
            'Almost every speed plateau on guitar happens at string crossings—not on single strings. Bars 1–2 drill 3-on-1 cross-string bounce patterns, while Bars 3–4 isolate relentless back-and-forth two-string alternation so your picking wrist develops effortless, frictionless escape clearance.',
          mechanics: {
            frettingHand:
              'Keep index planted cleanly while rolling or lifting cleanly between strings so adjacent notes never bleed into dissonant double-stops.',
            pickingHand:
              'Use a light ~20° pick slant and tiny 2–3 mm escape arcs—keep your pick tip shallow (only 1–2 mm deep past the string) so it never traps between strings.',
          },
          practiceSteps: [
            'Start slowly at 76 BPM and watch your pick tip closely: verify it clears each string cleanly with zero clicking or catching.',
            'Loop Bars 1–2 with strict D-U-D-U picking so you feel both ascending and descending crossings.',
            'Loop Bars 3–4 (continuous adjacent-string alternation `5.4–7.3`, `5.3–8.2`, `5.2–8.1`)—this is pure gold for wrist economy!',
            'Ramp progressively from 76 BPM up to 116 BPM while keeping your hand completely light.',
          ],
          commonMistakes: [
            {
              mistake: 'Burying the pick too deep between the strings so it gets stuck during fast string changes.',
              fix: 'Choke up slightly on the pick so only the very tip (~2 mm) contacts the string.',
            },
            {
              mistake: 'Using stiff forearm hopping to jump over strings.',
              fix: 'Let subtle wrist rotation angle the pick tip cleanly above the string plane on every turn.',
            },
          ],
          checklist: [
            'Shallow pick depth (~2 mm) prevents snagging on every crossing',
            'Zero double-stop bleed between adjacent alternating strings in Bars 3–4',
            'Clean, relaxed 16th-note synchronization across all 4 bars at 116 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Four-note cross-string pivot patterns ascending and descending across G–B–E.' },
            { bars: 'Bars 3–4', note: 'Continuous rapid two-string alternation isolating pure inside/outside pick clearance.' },
          ],
        },
        zh: {
          title: '精准内外跨弦拨弦机制训练',
          summary: '专项攻克相邻琴弦高速交替跨弦的卡顿与挂弦瓶颈，练就轻盈零阻力的拨片离弦轨迹。',
          theoryExplanation:
            '吉他速弹 90% 的速度瓶颈都卡在跨弦瞬间而非单弦上。第 1–2 小节打磨高频单音折返跨弦，第 3–4 小节直击高强度双弦连续往返交替，逼迫右手建立极简、无挂弦的精准逃逸轨迹。',
          mechanics: {
            frettingHand: '保持按弦指尖立起干净切换，防止相邻两弦音符叠响成浑浊双音。',
            pickingHand: '拨片保持约 20° 倾角，入弦深度严格控制在极浅的 1–2 毫米，依靠细腻手腕转动以微小弧线清脆越弦。',
          },
          practiceSteps: [
            '在 76 BPM 下紧盯拨片尖端慢练，确认每次越弦干净利落无任何磕碰杂音。',
            '循环精练第 1–2 小节严格下-上-下-上交替，均衡磨合上行与下行跨弦。',
            '重点攻克第 3–4 小节连续相邻双弦交替（5.4–7.3、5.3–8.2、5.2–8.1）——这是磨练手腕效率的黄金试金石！',
            '保持手部轻盈，从 76 BPM 渐进提速至 116 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '拨片扎入琴弦过深，高速折返时被琴弦“咬住”卡壳。',
              fix: '略微靠前捏住拨片，仅用最前缘 1–2 毫米轻切琴弦。',
            },
            {
              mistake: '靠生硬跳动整个小臂来跨弦，速度一快彻底散架。',
              fix: '用细腻的手腕轴转在换弦瞬间将拨片尖自然抬离弦面。',
            },
          ],
          checklist: [
            '拨片入弦浅而脆，跨弦全程零挂弦卡顿',
            '第 3–4 小节双弦连续交替颗颗独立无叠音发浑',
            '116 BPM 下松弛流畅、左右手丝滑同步',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: 'G–B–E 弦四音跨弦折返枢纽强化。' },
            { bars: '第 3–4 小节', note: '连续高密度相邻双弦交替，专项打通内外跨弦。' },
          ],
        },
      },
      {
        id: 'ch05-02-three-and-four-note-sequences',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Scale Sequences', '4-Note Sequences', 'Triplets'],
        tracks: mkLeadTracks(
          `:8{tu 3} 5.4 7.4 5.3 7.4 5.3 7.3 5.3 7.3 5.2 7.3 5.2 8.2 | :8{tu 3} 8.1 5.1 8.2 5.1 8.2 5.2 8.2 5.2 7.3 5.2 7.3 5.3 | :16 5.4 7.4 5.3 7.3 7.4 5.3 7.3 5.2 5.3 7.3 5.2 8.2 7.3 5.2 8.2 5.1 | :16 8.1 5.1 8.2 5.2 5.1 8.2 5.2 7.3 8.2 5.2 7.3 5.3 :4 7.4{v} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Continuous 3-Note & 4-Note Pentatonic Sequences',
          summary:
            'Transform Box-1 A minor pentatonic into classic cascading 3-note triplet sequences (Bars 1–2) and blistering 4-note 16th-note sequences (Bars 3–4).',
          theoryExplanation:
            'A melodic sequence repeats a tiny stepping formula on each consecutive degree of the scale: 3-note sequence = `1–2–3, 2–3–4, 3–4–5`; 4-note sequence = `1–2–3–4, 2–3–4–5, 3–4–5–6`. Sequencing makes a humble five-note scale sound cascading, dazzling, and relentlessly propulsive.',
          mechanics: {
            frettingHand:
              'Roll your index finger cleanly across fret 5 (and ring finger across fret 7) whenever the sequence crosses vertically on the same fret, avoiding awkward finger hopping.',
            pickingHand:
              'Accent the first note of every 3-note triplet (Bars 1–2) and every 4-note 16th group (Bars 3–4) subtly to lock the geometric pattern to the metronome.',
          },
          practiceSteps: [
            'Loop Bars 1–2 (3-note triplet sequences ascending then descending) at 76 BPM until the 3-step staircase flows automatically.',
            'Loop Bars 3–4 (4-note 16th-note sequences ascending then descending) at 76 BPM—this descending 4-note cascade is one of the most iconic shred licks ever invented!',
            'Watch out for same-fret jumps like `7.4 → 7.3` or `5.3 → 5.2`: roll your finger pad gently instead of lifting and slamming.',
            'Ramp steadily from 76 BPM to 112 BPM with razor-sharp alternate picking.',
          ],
          commonMistakes: [
            {
              mistake: 'Losing your place in the step-back logic and accidentally jumping straight down the scale.',
              fix: 'Think out loud in chunks: "up 3, back 1" (Bars 1–2) and "up 4, back 2" (Bars 3–4).',
            },
            {
              mistake: 'Playing Bar 3–4 sequences as triplets instead of crisp 16th notes.',
              fix: 'Count "1-e-&-a" right on Bar 3 beat 1 so each 4-note sequence group fills exactly one beat.',
            },
          ],
          checklist: [
            'Bars 1–2 3-note sequences align cleanly with eighth-note triplets',
            'Bars 3–4 4-note sequences align cleanly with crisp 16th notes',
            'Smooth finger rolling prevents ringing bleed on same-fret string crossings at 112 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Ascending and descending 3-note pentatonic sequences in eighth-note triplets.' },
            { bars: 'Bars 3–4', note: 'Blazing ascending and descending 4-note pentatonic sequences in 16th notes.' },
          ],
        },
        zh: {
          title: '连贯三音与四音五声音阶模进',
          summary: '将第一把位五声音阶化为行云流水的三音三连音模进（1–2 小节）与雷霆万钧的四音 16 分模进瀑布（3–4 小节）。',
          theoryExplanation:
            '模进（Sequence）是指按固定步进公式在每个音级上依次推进：三音模进为“1–2–3、2–3–4、3–4–5”，四音模进为“1–2–3–4、2–3–4–5”。只需最朴素的五声音阶，套上模进立刻化作令人目不暇接的金属速弹瀑布。',
          mechanics: {
            frettingHand: '遇到同品相邻弦衔接（如 5 弦/4 弦同 5 品或 7 品）时采用柔和滚指，避免硬生生抬指跳弦或双音糊成一团。',
            pickingHand: '在第 1–2 小节每个三连音首音、第 3–4 小节每个四音 16 分首音施以轻微重音，让几何模进紧扣拍点。',
          },
          practiceSteps: [
            '在 76 BPM 下循环练熟第 1–2 小节三音三连音上下行模进，建立“进三退一”的流畅韵律。',
            '在 76 BPM 下精练第 3–4 小节四音 16 分上下行模进——其中第 4 小节下行四音瀑布是金属史最经典速弹必杀技之一！',
            '留意同品跨弦（如 5.3→5.2）时的指腹滚动消音技巧。',
            '保持严格交替拨弦，由 76 BPM 渐进冲刺至 112 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '弹到半途忘记“回退步数”直接滑回直线音阶。',
              fix: '牢记口诀：第 1–2 小节“走三退一”，第 3–4 小节“走四退二”。',
            },
            {
              mistake: '从第 2 小节三连音切入第 3 小节 16 分音符时节奏没切换干净。',
              fix: '第 3 小节第 1 拍果断切换心里数拍为“1-e-&-a”，每组四音精准填满一拍。',
            },
          ],
          checklist: [
            '第 1–2 小节三音模进严密契合八分三连音节奏',
            '第 3–4 小节四音模进精准落拍为 16 分音符四音组',
            '112 BPM 下滚指顺滑无串音、瀑布流畅连贯',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '八分三连音律动下的三音上行与下行五声模进。' },
            { bars: '第 3–4 小节', note: '16 分音符高速四音上行与下行经典速弹模进瀑布。' },
          ],
        },
      },
      {
        id: 'ch05-03-musical-sequence-licks',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 112,
        tuning: 'E Standard',
        techniques: ['Sequence Licks', 'Full-Step Bend', 'Vibrato'],
        tracks: mkLeadTracks(
          `:16 5.3 7.3 5.2 8.2 7.3 5.2 8.2 5.1 :4 8.1{b (0 4)} 8.1{v} | :8{tu 3} 8.1 5.1 8.2 5.1 8.2 5.2 :4 7.3{b (0 4)} 5.2 | :16 8.2 5.2 7.3 5.3 5.2 7.3 5.3 7.4 :8 5.3 7.3 :4 5.2{v} | :8{tu 3} 5.3 7.3 5.2 7.3 5.2 8.2 :2 8.2{b (0 4)} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :2 (3.6 5.5) (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :2 3.4 5.4 |`,
        ),
        en: {
          title: 'Musical Sequence Licks: Turning Drills into Fire',
          summary:
            'Convert raw 3-note and 4-note sequences into explosive, stage-ready metal lead licks by launching them directly into screaming bends and vibrato.',
          theoryExplanation:
            'Playing a sequence for four uninterrupted bars sounds like a technical exercise; firing a two-beat sequence burst directly into a singing full-step bend and vibrato sounds like a guitar hero! Every bar here pairs a compact sequence spark with an expressive vocal payoff.',
          mechanics: {
            frettingHand:
              'Transition instantaneously from light, crisp sequence fretting into anchored three-finger bending on beat 3 of Bars 1, 2, and 4.',
            pickingHand:
              'Drive the sequence notes with fierce, even alternate picking, then dig boldly into each beat-3 bend peak.',
          },
          practiceSteps: [
            'Loop Bar 1 at 78 BPM: notice how just two beats of a 4-note ascending sequence catapult straight into a dramatic `8.1` full-step bend.',
            'Loop Bar 2 at 78 BPM: pair two beats of descending triplet sequences directly with a G-7 bend → B-5 answer.',
            'Practice Bar 3’s descending 4-note turnaround into warm C (`5.2`) vibrato over the F5 chord.',
            'Combine all 4 licks smoothly up to 112 BPM and steal these exact formulas for your own improvisations!',
          ],
          commonMistakes: [
            {
              mistake: 'Rushing the fast sequence beats and colliding prematurely into the beat-3 bend.',
              fix: 'Treat beat 3 as a target landing pad—every sequence burst launches toward beat 3 right on the click.',
            },
            {
              mistake: 'Letting the sequence notes sound quiet and mushy compared to the loud bends.',
              fix: 'Pick every 16th and triplet note with crisp confidence so the burst sparkles before the bend explodes.',
            },
          ],
          checklist: [
            'Seamless switch from 16th-note/triplet sequences directly into in-tune bends on beat 3',
            'Clear musical contrast between rapid flurry bursts and sustained singing vibrato',
            'All 4 standalone stage-ready licks groove effortlessly at 112 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: '2-beat ascending 4-note 16th sequence launching into high-E 8 bend.' },
            { bars: 'Bar 2', note: '2-beat descending triplet sequence answered by G-7 bend → B-5.' },
            { bars: 'Bars 3–4', note: 'Descending 4-note fill resolving to C vibrato, then ascending triplet surge to B-8 bend.' },
          ],
        },
        zh: {
          title: '实战模进乐句：把基本功燃成独奏烈焰',
          summary: '将短促凌厉的三音、四音模进爆发直接衔接高音全音推弦与歌唱揉弦，把练习曲升级为舞台级必杀乐句。',
          theoryExplanation:
            '连续四小节不停弹模进听起来像枯燥练习，但把两拍短促凌厉的模进爆发直接引爆成一记嘶吼全音推弦与宽广揉弦，瞬间就是吉他英雄级名场面！本课每小节都是一条可直接套用于实战的经典金属模进乐句。',
          mechanics: {
            frettingHand: '在第 1、2、4 小节第 3 拍干脆完成从“轻快贴弦模进”到“三指合力推弦”的瞬间姿态切换。',
            pickingHand: '模进爆发段拨弦清晰锋利，紧接着在第 3 拍推弦顶点果断加重触弦力度。',
          },
          practiceSteps: [
            '在 78 BPM 下循环第 1 小节：体会两拍上行四音模进像助跑般把 1 弦 8 品推弦推向云霄。',
            '循环第 2 小节：两拍下行三连音模进顺滑过渡至 G 弦 7 品推弦与 B 弦 5 品呼应。',
            '练熟第 3 小节下行四音加花温柔落定 C（5.2）揉弦，与 F5 和声完美交融。',
            '将四条实战乐句在 112 BPM 下融会贯通，并在即兴时自由组合！',
          ],
          commonMistakes: [
            {
              mistake: '模进爆发段越弹越赶，提前撞在第 3 拍推弦上。',
              fix: '把第 3 拍当成精准起跳板，模进严格按拍数推进，分毫不差落上推弦。',
            },
            {
              mistake: '模进音符发虚模糊，只有推弦响亮。',
              fix: '模进每颗 16 分与三连音同样保持清脆颗粒感，做到疾风骤雨却字字清晰。',
            },
          ],
          checklist: [
            '模进爆发瞬间丝滑切换至第 3 拍精准音准推弦',
            '疾速奔涌与悠长揉弦间张弛有度、极具舞台表现力',
            '112 BPM 下 4 条独立实战乐句酣畅淋漓',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '两拍上行四音 16 分模进引爆 1 弦 8 品全音推弦。' },
            { bars: '第 2 小节', note: '两拍下行三连音模进衔接 G 弦 7 品推弦答句。' },
            { bars: '第 3–4 小节', note: '下行四音加花落 C 揉弦，再以三连音助推 B 弦 8 品长推弦。' },
          ],
        },
      },
      {
        id: 'ch05-04-dorian-mode-lead-phrasing',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 104,
        tuning: 'E Standard',
        techniques: ['Dorian Mode', 'Natural 6th', 'Modal Phrasing'],
        tracks: mkLeadTracks(
          `:8 5.3 7.3 5.2 7.2 :4 7.2{v} 5.2 | :8 7.2 8.2 7.2 5.2 :4 7.3{v} r | :8 5.2 7.2 8.2 5.1 7.1 8.1 :4 7.2{v} | :8 7.2{b (0 2)} 5.2 7.3 5.3 :2 7.4{v} |`,
          `:1 (5.6 7.5) | :1 (5.5 7.4) | :1 (5.6 7.5) | :1 (5.5 7.4) |`,
          `:1 5.4 | :1 5.3 | :1 5.4 | :1 5.3 |`,
        ),
        en: {
          title: 'A Dorian Mode Phrasing (Bright Natural 6th)',
          summary:
            'Color an A-minor groove with sleek, modern Dorian sophistication by targeting the bright natural 6th (F#, B-string fret 7) over an Am–D vamp.',
          theoryExplanation:
            'A Dorian (`A–B–C–D–E–F#–G`) differs from A Natural Minor by just one single note: instead of the dark flat-6th (F, `6.2`), it raises that note one fret to the luminous natural 6th (F#, `7.2`). Against an Am → D5 vamp (where D major contains F#!), landing on `7.2` delivers that unforgettable sleek, heroic rock-fusion gleam.',
          mechanics: {
            frettingHand:
              'Assign ring finger cleanly to B-string fret 7 (F#), pinky to fret 8 (G), and enjoy how effortlessly the `5–7–8` shape mirrors across strings 6, 2, and 1!',
            pickingHand:
              'Give every F# arrival (`7.2`) warm, singing pick clarity and lean gently into Bar 4’s half-step `7.2{b (0 2)}` (F#→G) bend.',
          },
          practiceSteps: [
            'Compare the sound of A Natural Minor (`6.2`, dark F) against A Dorian (`7.2`, bright F#) over the Am–D5 backing at 74 BPM.',
            'Savor Bar 1 beat 3 and Bar 3 beat 4 where F# (`7.2`) rings directly over the harmony with warm vibrato.',
            'In Bar 4, execute the silky 1-fret half-step bend on `7.2` (F#→G) resolving smoothly down to the A root (`7.4`).',
            'Ramp up to 104 BPM and feel how Dorian transforms the mood of minor metal soloing.',
          ],
          commonMistakes: [
            {
              mistake: 'Dropping back to B-string fret 6 (F) out of Natural Minor habit, clashing starkly against the D major/D5 vibe.',
              fix: 'Visualize the bright Dorian triangle on strings 2–1: `5–7–8` on string 2 and `5–7–8` on string 1.',
            },
            {
              mistake: 'Over-bending `7.2` a full step instead of a smooth half step into G (`8.2`) in Bar 4.',
              fix: 'Stop cleanly one fret higher at the sound of G (`8.2`) for pure Dorian taste.',
            },
          ],
          checklist: [
            'Natural 6th F# (`7.2`) clearly highlighted and heard against the Am–D5 vamp',
            'Clean `5–7–8` Dorian phrasing across strings 2 and 1 with zero F-natural slips',
            'Accurate half-step `7.2` bend (F#→G) resolving to 7.4 at 104 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Introducing the luminous Dorian F# (`7.2`) over Am → D5.' },
            { bars: 'Bars 3–4', note: 'Ascending Dorian scale line (`5–7–8`) closing with a silky F#→G half-step bend.' },
          ],
        },
        zh: {
          title: 'A 多利亚调式主奏分句（明亮大六度 F#）',
          summary: '在 Am → D5 金属律动上凸显清澈冷峻的大六度（B 弦 7 品 F#），掌握高阶摇滚与融合金属的多利亚色彩。',
          theoryExplanation:
            'A 多利亚调式（A–B–C–D–E–F#–G）与 A 自然小调仅有一音之差：把阴郁的小六度 F（B 弦 6 品）升高一品变为明亮清澈的大六度 F#（B 弦 7 品）。在 Am → D5 进行（D 大三和弦正含 F#！）上落脚于 7.2，瞬间散发酷炫而英雄般的现代金属光彩。',
          mechanics: {
            frettingHand: 'B 弦 7 品（F#）用无名指、8 品（G）用小指；惊喜发现 6、2、1 弦呈现完全对称的 5–7–8 优雅指型！',
            pickingHand: '每逢核心色彩音 F#（7.2）赋予温润清晰的长音揉弦，第 4 小节细腻推满 7.2 半音（F#→G）。',
          },
          practiceSteps: [
            '在 74 BPM 下对比试听自然小调 6.2（阴郁 F）与多利亚 7.2（清亮 F#）在 Am–D5 伴奏上的巨大氛围差异。',
            '细细品味第 1 小节第 3 拍与第 3 小节第 4 拍的 7.2 长音揉弦光泽。',
            '打磨第 4 小节 7.2 半音推弦（F#→G），顺滑下行落回 4 弦 7 品根音 A。',
            '提速至 104 BPM，体会多利亚调式为小调独奏注入的全新生命力。',
          ],
          commonMistakes: [
            {
              mistake: '受自然小调习惯影响，在 B 弦误按 6 品（F）与 D 和声色彩打架。',
              fix: '在脑海中点亮 2 弦与 1 弦对称的 5–7–8 多利亚明亮高音区。',
            },
            {
              mistake: '第 4 小节 7.2 推幅过大超过半音（推过了 G）。',
              fix: '只需轻推一品至 G（8.2 音高）即可收住，味道最纯正。',
            },
          ],
          checklist: [
            '精准突出大六度 F#（7.2）并在 Am–D5 伴奏中听辨其独特光泽',
            '2 弦与 1 弦 5–7–8 多利亚线条流畅无误按 6.2',
            '104 BPM 下第 4 小节 7.2 半音推弦音准到位、收束干净',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '在 Am → D5 铺垫上亮出清冽的多利亚 F#（7.2）特征音。' },
            { bars: '第 3–4 小节', note: '5–7–8 多利亚上行线条衔接 F#→G 半音推弦收归根音 A。' },
          ],
        },
      },
      {
        id: 'ch05-05-16th-triplets-and-overbends',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 96,
        tuning: 'E Standard',
        techniques: ['16th-Note Triplets', 'Overbends', '1.5-Step Bend'],
        tracks: mkLeadTracks(
          `:16{tu 3} 5.2{h} 7.2{h} 8.2 8.2{h} 7.2{h} 5.2 :16{tu 3} 5.1{h} 7.1{h} 8.1 8.1{h} 7.1{h} 5.1 :4 8.1{b (0 4)} 8.1{v} | :4 10.2{b (0 6)} 10.2{b (0 6 0)} :8 8.2 7.2 :4 5.2{v} | :16{tu 3} 8.1 7.1 5.1 8.2 7.2 5.2 :16{tu 3} 8.2 7.2 5.2 7.3 5.3 7.4 :4 12.1{b (0 6)} 12.1{v} | :4 12.1{b (0 6 0)} :8 10.1 8.1 :2 10.2{v} |`,
          `:1 (5.6 7.5) | :1 (5.5 7.4) | :1 (3.6 5.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 5.3 | :1 3.4 | :1 5.4 |`,
        ),
        en: {
          title: '16th-Note Triplet Bursts & 1.5-Step Overbends',
          summary:
            'Unleash dazzling 6-notes-per-beat 16th-note triplet flurries and scream past standard bends with dramatic 3-fret (1.5-step) overbends.',
          theoryExplanation:
            'A 16th-note triplet (sextuplet) packs six sleek notes into a single beat—ideal for explosive legato trills (`5-7-8-8-7-5`) and blazing descending cascades. Pairing those flashes with a 1.5-step (3-fret) overbend—pushing `10.2` (A) up to C or `12.1` (E) up to G—creates jaw-dropping high-voltage tension.',
          mechanics: {
            frettingHand:
              'For 1.5-step overbends (`10.2{b (0 6)}` and `12.1{b (0 6)}`), stack ALL THREE fingers (index + middle + ring) firmly behind the bending fret, hook your thumb solidly over the neck edge, and rotate your forearm deeply until the pitch matches three frets higher!',
            pickingHand:
              'On the Bar 1 legato sextuplets, pick only beat 1 and beat 2 cleanly and let left-hand hammer/pulls carry all six notes per beat; on Bar 3, drive crisp alternate-picked sextuplets straight into the 12th-fret overbend.',
          },
          practiceSteps: [
            'Check both 1.5-step reference pitches first: play `13.2` (C), then bend `10.2` up to match it; play `15.1` (G), then bend `12.1` up to match it.',
            'Practice Bar 1 at 66 BPM counting "1-ta-la-2-ta-la" (6 even notes per beat) for each fluid legato wave.',
            'In Bar 2 and Bar 4, control the 3-fret overbend release smoothly so the string glides back down without popping.',
            'Ramp carefully from 66 BPM to 96 BPM—warm up your fretting fingertips and never strain if a string feels tight.',
          ],
          commonMistakes: [
            {
              mistake: 'Stopping a 1.5-step overbend at 1 full step out of habit, sounding flat of the minor-3rd target.',
              fix: 'Listen explicitly for the bright minor-3rd leap (A→C on 10.2, E→G on 12.1) before stopping your wrist twist.',
            },
            {
              mistake: 'Compressing the six notes of a sextuplet unevenly into a rushed smear.',
              fix: 'Feel two rapid groups of three (`1-2-3, 4-5-6`) inside every beat so all six notes sparkle evenly.',
            },
          ],
          checklist: [
            '16th-note triplets deliver six evenly spaced notes per beat in Bars 1 and 3',
            'Both 1.5-step overbends (`10.2` A→C and `12.1` E→G) reach full 3-fret pitch cleanly',
            'Controlled downward release on Bars 2 and 4 at 96 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'Legato 16th-note triplet waves on B and E strings launching into an E-8 bend.' },
            { bars: 'Bar 2', note: 'Dramatic 1.5-step overbend (A→C at 10.2) with vocal release.' },
            { bars: 'Bars 3–4', note: 'Descending picked sextuplet cascade into screaming 12.1 (E→G) overbend and release.' },
          ],
        },
        zh: {
          title: '16 分三连音疾速爆发与 1.5 音大跨度推弦',
          summary: '驾驭每拍六音的 16 分三连音闪电风暴，并突破常规全音界限，攻克震撼人心的三品（1.5 音）超幅推弦。',
          theoryExplanation:
            '16 分三连音（六连音）在一拍内密集塞入六个流星般的音符，是金属速弹连奏波浪与下行风暴的终极武器；再配上直冲云霄的三品（1.5 音）大跨度推弦——将 B 弦 10 品（A）直推至 C、将 1 弦 12 品（E）直推至 G——能瞬间引爆全场肾上腺素。',
          mechanics: {
            frettingHand: '大跨度 1.5 音推弦务必将食指、中指、无名指三指紧紧并排压在同一根弦上，大拇指牢固扣住琴颈上沿作强力杠杆，充分旋拧前臂直达高三品目标音！',
            pickingHand: '第 1 小节六连音连奏只需清脆拨响每拍首音，其余五音交给左手击勾；第 3 小节以凌厉交替拨弦扫下两拍六连音直冲 12 品超幅推弦。',
          },
          practiceSteps: [
            '先听准三品目标参照音：弹响 13.2（C）后由 10.2 推至同音；弹响 15.1（G）后由 12.1 推至同音。',
            '在 66 BPM 下练熟第 1 小节每拍六音（心里拆作“1-2-3 4-5-6”两小簇），确保颗颗等距。',
            '第 2 与第 4 小节稳健控制 1.5 音超幅推弦的缓释回落，切忌松手弹飞。',
            '做好指尖热身，由 66 BPM 循序渐进提速至 96 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '受全音推弦习惯限制，推到两品就提前停住导致音高明显偏低。',
              fix: '用耳朵死死咬住小三度跳跃感（A→C、E→G），旋转手腕推满整整三品。',
            },
            {
              mistake: '六连音速度忽快忽慢糊成一团滑音。',
              fix: '把每拍 6 个音精准锚定为“前半拍 3 个 + 后半拍 3 个”的清晰脉冲。',
            },
          ],
          checklist: [
            '第 1、3 小节 16 分三连音每拍六音清晰均匀、不抢不拖',
            '10.2（A→C）与 12.1（E→G）三品 1.5 音大推弦音准完全推到位',
            '96 BPM 下大推弦可控回落顺滑自然',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: 'B 弦与 1 弦连奏六连音闪电波浪直击 8.1 全音推弦。' },
            { bars: '第 2 小节', note: 'B 弦 10 品（A→C）震撼 1.5 音大推弦与缓释还原。' },
            { bars: '第 3–4 小节', note: '下行拨弦六连音风暴引爆 1 弦 12 品（E→G）极限超幅推弦收官。' },
          ],
        },
      },
      {
        id: 'ch05-06-ch05-solo-study',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 106,
        tuning: 'E Standard',
        techniques: ['Scale Sequences', 'Dorian Mode', '16th-Note Triplets', 'Overbends', 'Solo Etude'],
        tracks: mkLeadTracks(
          `:8 5.3 7.3 5.2 7.2 :4 7.2{v} 5.2 | :16 5.2 7.2 8.2 5.1 7.2 8.2 5.1 7.1 :4 8.1{b (0 4)} 7.1 | :8{tu 3} 8.1 7.1 5.1 7.1 5.1 8.2 5.1 8.2 7.2 8.2 7.2 5.2 | :8 7.3 5.3 7.4 5.3 :2 7.2{v} | :16{tu 3} 5.2{h} 7.2{h} 8.2 8.2{h} 7.2{h} 5.2 :16{tu 3} 5.1{h} 7.1{h} 8.1 8.1{h} 7.1{h} 5.1 :4 10.2{b (0 6)} 10.2{v} | :8 10.2{b (0 6 0)} 8.2 7.2 5.2 :4 7.3{v} r | :16 5.3 7.3 5.2 7.2 7.3 5.2 7.2 8.2 5.2 7.2 8.2 5.1 :4 12.1{b (0 6)} | :4 12.1{b (0 6 0)} 10.1 :2 10.2{v} |`,
          `:8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} | :8 (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) 3.6{pm} | :8 (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) :2 (5.5 7.4) | :8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} | :8 (3.6 5.5) 3.6{pm} (3.6 5.5) 3.6{pm} (5.5 7.4) 5.5{pm} (5.5 7.4) 5.5{pm} | :1 (5.6 7.5) |`,
          `:8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 5.3 5.3 5.3 5.3 5.3 5.3 5.3 5.3 | :8 3.4 3.4 3.4 3.4 3.4 3.4 3.4 3.4 | :8 5.3 5.3 5.3 5.3 :2 5.3 | :8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 5.3 5.3 5.3 5.3 5.3 5.3 5.3 5.3 | :8 3.4 3.4 3.4 3.4 5.3 5.3 5.3 5.3 | :1 5.4 |`,
        ),
        en: {
          title: 'Chapter 5 Solo Study: Dorian Velocity',
          summary:
            'Unleash a virtuoso 8-bar A-Dorian solo combining 3- and 4-note modal sequences, 16th-note triplet legato waves, and soaring 1.5-step overbends.',
          theoryExplanation:
            'Set over a driving A5 → D5 → G5 → D5 Dorian rock progression, this showpiece welds technical firepower directly to modal beauty. Bars 1–4 open with gleaming F# (`7.2`) phrasing and a full-bar descending Dorian triplet sequence; Bars 5–8 ignite sextuplet legato flurries, a 4-note ascending cascade, and twin screaming 1.5-step overbends.',
          mechanics: {
            frettingHand:
              'Keep `5–7–8` Dorian fingering locked across strings 2–1 throughout Bars 1–5, then launch boldly up to fret 12 for Bar 7–8’s soaring 1.5-step climax.',
            pickingHand:
              'Pivot smoothly among eighth notes, triplets, 16ths, and legato sextuplets without ever rushing beat 1.',
          },
          practiceSteps: [
            'Master Bars 1–4 first at 74 BPM, paying close attention to the full-measure descending Dorian triplet sequence in Bar 3.',
            'Isolate Bar 5–6 at 74 BPM so the legato sextuplets glide seamlessly into the `10.2` 1.5-step overbend and release.',
            'Drill the Bar 7–8 finale: 3 beats of ascending 4-note Dorian sequence jumping straight into the `12.1` 1.5-step overbend!',
            'Assemble all 8 bars cleanly and ramp progressively from 74 BPM up to 106 BPM.',
          ],
          commonMistakes: [
            {
              mistake: 'Slipping back to Natural Minor `6.2` during Bar 3’s fast descending triplet sequence.',
              fix: 'Drill Bar 3 slowly until `8.2 → 7.2 → 5.2` (ring finger on fret 7) becomes automatic muscle memory.',
            },
            {
              mistake: 'Undershooting the jump from `5.1` up to `12.1` on Bar 7 beat 4.',
              fix: 'Spot the 12th-fret double dot with your eyes during beat 3 so your three stacked fingers land dead on 12.1.',
            },
          ],
          checklist: [
            'Luminous A-Dorian F# (`7.2`) shines clearly throughout all sequences and resolutions',
            'Clean rhythmic gear-shifts across 8ths, triplets, 16ths, and 16th-note triplets',
            'Both 1.5-step overbends (`10.2` and `12.1`) hit exact 3-fret pitch at 106 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Dorian F# hook expanding via a 4-note 16th sequence into an E-8 bend.' },
            { bars: 'Bars 3–4', note: 'Full-measure descending Dorian 3-note triplet cascade landing back on F#.' },
            { bars: 'Bars 5–6', note: 'Sextuplet legato sparks launching into a 10.2 (A→C) 1.5-step overbend + release.' },
            { bars: 'Bars 7–8', note: 'Three-beat ascending 4-note Dorian sprint into a screaming 12.1 overbend finale.' },
          ],
        },
        zh: {
          title: '第 5 章独奏练习曲：多利亚疾风',
          summary: '在动感 A5 → D5 → G5 → D5 多利亚律动上奏响炫技级 8 小节独奏，融会三/四音模进、16 分三连音连奏与三品 1.5 音极限推弦。',
          theoryExplanation:
            '这首炫技独奏将高速技巧与明澈的多利亚调式完美合体：第 1–4 小节以清亮大六度 F#（7.2）开篇并倾泻出整小节下行多利亚三连音模进；第 5–8 小节引爆六连音连奏闪电、四音上行冲刺以及两记震彻天际的 1.5 音大推弦高潮。',
          mechanics: {
            frettingHand: '前 5 小节牢牢锁定 2–1 弦 5–7–8 多利亚指型，第 7–8 小节果断跃升至 12 品三指合力引爆超幅大推弦。',
            pickingHand: '在八分、三连音、16 分与六连音四种节奏档位间游刃有余切换，绝不丢失正拍中心。',
          },
          practiceSteps: [
            '在 74 BPM 下先攻克第 1–4 小节，重点打磨第 3 小节整小节下行多利亚三连音模进。',
            '单独精练第 5–6 小节，让两拍六连音闪电无缝切入 10.2（A→C）1.5 音大推弦与缓释。',
            '攻克第 7–8 小节终极收尾：三拍四音上行模进大跳直击 12.1 1.5 音大推弦！',
            '贯通全曲 8 小节，从 74 BPM 稳步加速至 106 BPM。',
          ],
          commonMistakes: [
            {
              mistake: '第 3 小节高速下行时惯性滑落至 6.2，破坏多利亚明澈色彩。',
              fix: '慢速反复巩固无名指按 7.2 的下行模进路径（8.2→7.2→5.2）。',
            },
            {
              mistake: '第 7 小节从 5.1 大跳上 12.1 落点偏品。',
              fix: '第 3 拍眼神提前盯住 12 品双点，第 4 拍三指并排稳稳空降。',
            },
          ],
          checklist: [
            '清亮多利亚大六度 F#（7.2）贯穿全曲模进与落点',
            '八分、三连音、16 分与六连音四档变速切换丝滑精准',
            '106 BPM 下 10.2 与 12.1 两处 1.5 音大推弦音准全满',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '多利亚 F# 主题经四音 16 分模进推向 8.1 全音推弦。' },
            { bars: '第 3–4 小节', note: '整小节下行多利亚三连音模进瀑布回落至 F# 揉弦。' },
            { bars: '第 5–6 小节', note: '六连音连奏迸发直连 10.2（A→C）1.5 音大推弦还原。' },
            { bars: '第 7–8 小节', note: '三拍四音多利亚冲刺跃升 12.1 极限大推弦华丽终章。' },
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
      title: 'Chapter 6 — Harmonics, Whammy & Two-Hand Tapping',
      summary:
        'Master bell-like natural harmonics, expressive whammy-style pitch dips, classic two-hand tapping arpeggio triplets, tapping-legato speed drills, and the Volume 1 Capstone Lead Solo Study.',
      overview:
        'Chapter 6 unveils the signature fireworks of heavy metal lead guitar before uniting the entire book in a 12-bar graduation solo. You will ring crystal-clear natural harmonics at the 5th, 7th, and 12th frets, shape dramatic whammy-bar pitch dips and soaring vibrato, command Eddie Van Halen–inspired two-hand tapping arpeggios, link tapping smoothly across chord changes, and conquer the 12-bar Volume 1 Capstone Solo Study.',
      keyConcepts: [
        'Produce ringing natural harmonics by touching the string directly over the 12th, 7th, and 5th fret wires—never behind them.',
        'Control whammy-bar pitch dips cleanly (or emulate subtle pitch scoops) while keeping unused strings completely muted.',
        'Coordinate right-hand index/middle finger fretboard tapping with crisp left-hand pull-offs and hammer-ons.',
        'Combine every Volume 1 skill—pentatonic bends, Aeolian/Dorian lines, sequences, harmonics, whammy, and tapping—in a complete multi-track solo.',
      ],
    },
    zh: {
      title: '第 6 章 — 自然泛音、摇把控制与双手点弦',
      summary:
        '掌握晶莹剔透的自然泛音、富有戏剧张力的摇把压音、经典双手点弦琶音三连音、点弦连奏提速与第一册毕业综合独奏曲。',
      overview:
        '第 6 章揭开重金属主奏最具视觉与听觉震撼力的三大绝技，并在 12 小节第一册毕业独奏曲中实现全面大成。你将奏响 5/7/12 品钟声般清澈的自然泛音，精准控制摇把压音下潜回弹，驾驭范·海伦式的经典双手点弦三连音琶音，并在完整节奏+贝斯伴奏上完成巅峰毕业独奏。',
      keyConcepts: [
        '轻触 12、7、5 品品丝正上方（而非品格中央）并瞬间离指，激发清澈宏亮的自然泛音。',
        '可控下压摇把实现精准音程下潜与回弹，全程保持其余琴弦绝对静音。',
        '严密协同右手食指/中指点弦敲击与左手勾弦/击弦，奏出流畅飞驰的点弦三连音琶音。',
        '将第一册全部招式——五声推弦、自然小调、多利亚、模进、泛音、摇把与点弦——融为一首完整演出级 Solo。',
      ],
    },
    exercises: [
      {
        id: 'ch06-01-natural-harmonics-lead',
        type: 'exercise',
        difficulty: 'Beginner',
        targetBpm: 94,
        tuning: 'E Standard',
        techniques: ['Natural Harmonics', 'Lead Phrasing', 'Vibrato'],
        tracks: mkLeadTracks(
          `:4 12.3{nh} 12.2{nh} 12.1{nh} 7.3{nh} | :4 7.2{nh} 7.1{nh} 5.3{nh} 5.2{nh} | :8 0.6 7.3{nh} 12.2{nh} 7.2{nh} :4 5.3{nh} 12.3{nh} | :8 12.1{nh} 7.1{nh} 12.2{nh} 7.2{nh} :2 5.1{nh} |`,
          `:1 (0.6 2.5) | :1 (3.6 5.5) | :1 (5.6 7.5) | :1 (0.6 2.5) |`,
          `:1 0.4 | :1 3.4 | :1 5.4 | :1 0.4 |`,
        ),
        en: {
          title: 'Bell-Like Natural Harmonics (12th, 7th & 5th Frets)',
          summary:
            'Chime crystal-clear natural harmonics across frets 12, 7, and 5 and weave them into an atmospheric heavy metal melodic motif.',
          theoryExplanation:
            'Touching a guitar string lightly at exact mathematical node points splits its vibration into pure upper overtones: fret 12 divides the string in half (1 octave up), fret 7 divides it into thirds (octave + 5th), and fret 5 divides it into quarters (2 full octaves up!). Under high-gain bridge-pickup tone, they chime like steel bells.',
          mechanics: {
            frettingHand:
              'Rest your fingertip feather-lightly directly OVER the metal fret wire (not behind it in the wood space!) and lift your finger cleanly away immediately after picking so the harmonic rings unimpeded.',
            pickingHand:
              'Pick briskly and firmly closer to the bridge pickup—higher string tension near the bridge makes 5th-fret harmonics explode with bell-like sustain.',
          },
          practiceSteps: [
            'Test fret 12 first at 66 BPM (easiest node): touch right above the 12th fret wire, pick briskly near the bridge, and pull your fretting finger straight off.',
            'Move to fret 7, then fret 5 (which requires a firmer bridge-side pick attack and razor-exact placement directly over the 5th fret wire).',
            'Practice the melodic harmonic hook in Bars 3–4 so every chime rings pure with zero dead thuds.',
            'Ramp up to 94 BPM with clear separation and shimmering high-register sustain.',
          ],
          commonMistakes: [
            {
              mistake: 'Touching in the middle of the fret box like a regular note, producing only a dull muffled click.',
              fix: 'Slide your fingertip squarely onto the exact vertical line directly above the metal fret wire.',
            },
            {
              mistake: 'Leaving your fretting finger resting on the string too long after picking, choking the harmonic.',
              fix: 'Time a crisp lift-off fraction of a second after the pick strikes so the open harmonic blooms freely.',
            },
          ],
          checklist: [
            '12th-, 7th-, and 5th-fret natural harmonics chime loudly and clearly on strings 3, 2, and 1',
            'Fingertip touches directly over the metal fret wire and lifts immediately after attack',
            'Atmospheric melodic phrase in Bars 3–4 rings cleanly at 94 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Systematic chime survey across 12th-, 7th-, and 5th-fret harmonic nodes.' },
            { bars: 'Bars 3–4', note: 'Heavy metal melodic harmonic theme resolving on a soaring 5th-fret high-E double-octave bell.' },
          ],
        },
        zh: {
          title: '钟鸣自然泛音（12、7、5 品节点）',
          summary: '激发 12、7、5 品清澈宏亮的自然泛音，并将其编织成充满金属氛围感的旋律主题。',
          theoryExplanation:
            '在琴弦的整数等分节点轻触琴弦会激发出纯净高次泛音：12 品为 1/2 节点（高八度）、7 品为 1/3 节点（高八度加五度）、5 品为 1/4 节点（高两个八度）。在高增益琴桥拾音器下，这些自然泛音宛如钢铁钟鸣极具震撼力。',
          mechanics: {
            frettingHand: '指尖如羽毛般极轻搭在金属品丝正上方（绝非按在品格木头里！），拨响瞬间迅速垂直离弦，让泛音充分绽放。',
            pickingHand: '靠近琴桥拾音器果断有力拨弦——琴桥附近高张力能让较难激发的 5 品泛音依然宏亮持久。',
          },
          practiceSteps: [
            '在 66 BPM 下先从最易发声的 12 品练起：轻触品丝正上方，琴桥侧果断拨弦并同步抬指。',
            '依次进阶至 7 品与 5 品（5 品节点最精细，务必精准对准金属丝且拨弦更有力）。',
            '精练第 3–4 小节金属氛围泛音旋律，确保每一声都如水晶铃铛般透亮无闷音。',
            '提速至 94 BPM，聆听泛音在失真声场中的迷人延音。',
          ],
          commonMistakes: [
            {
              mistake: '像普通按弦一样把手指放在品格中间，结果只发出沉闷的“嗒”声。',
              fix: '把指尖正对金属品丝垂直正上方，且绝对不能向下压弯琴弦。',
            },
            {
              mistake: '拨完弦手指一直赖在弦上不抬走，迅速吸干了泛音延音。',
              fix: '拨弦瞬间立刻轻巧离指，放任泛音自由共鸣。',
            },
          ],
          checklist: [
            '3、2、1 弦上的 12、7、5 品自然泛音全部宏亮清澈',
            '精准触碰金属品丝正上方并及时离弦释放延音',
            '94 BPM 下第 3–4 小节泛音主题晶莹通透',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '系统点亮 12、7、5 品三组高音弦泛音节点。' },
            { bars: '第 3–4 小节', note: '重金属氛围泛音旋律，终结于高两个八度的 5 品 1 弦天籁泛音。' },
          ],
        },
      },
      {
        id: 'ch06-02-whammy-dips-and-vibrato',
        type: 'riff',
        difficulty: 'Intermediate',
        targetBpm: 96,
        tuning: 'E Standard',
        techniques: ['Whammy Bar', 'Pitch Dip', 'Natural Harmonics', 'Vibrato'],
        tracks: mkLeadTracks(
          `:4 7.3{tb (0 -4 0)} 5.3{v} :8 7.4 5.3 :4 7.3{v} | :4 8.2{tb (0 -2 0)} 5.2{v} :8 8.2 5.2 :4 7.3{tb (0 -4 0)} | :2 7.3{nh tb (0 -4 0)} :2 5.3{nh tb (0 -4 0)} | :4 12.2{nh tb (0 -4 0)} :8 8.2 7.3 :2 5.1{v} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Whammy-Bar Pitch Dips, Harmonic Dives & Vibrato',
          summary:
            'Shape vocal whammy-bar dips (half-step and full-step) on fretted notes and ringing harmonics with clean return intonation.',
          theoryExplanation:
            'A tremolo/whammy bar lets you dip pitch below a note and swoop smoothly back up—something standard upward string bends cannot do. Combining whammy dips with 7th-, 5th-, and 12th-fret natural harmonics (`Bars 3–4`) produces the soaring, liquid dive-bomb shimmer iconic to heavy metal.',
          mechanics: {
            frettingHand:
              'Keep unused strings muted with lightly resting fretting fingers during every dive so slackened neighbor strings don’t rumble.',
            pickingHand:
              'Cup the whammy arm gently with your ring/pinky fingers (no need to drop your pick!) and press smoothly down by a measured half-step or full-step, releasing cleanly back to neutral pitch. On fixed-bridge guitars, substitute wide vocal finger vibrato or subtle neck-edge inflection.',
          },
          practiceSteps: [
            'Practice the controlled full-step dip-and-return `{tb (0 -4 0)}` on G-string fret 7 at 68 BPM—dip smoothly down to F and return squarely to D.',
            'In Bar 2, contrast a delicate half-step shimmer dip (`8.2`) against a deeper full-step dip (`7.3`).',
            'In Bars 3–4, chime each natural harmonic first (`7.3`, `5.3`, `12.2`), lift your fretting hand cleanly, and ride the smooth pitch dip while the bell tone glows.',
            'Ramp up to 96 BPM with dramatic polish and spotless string muting.',
          ],
          commonMistakes: [
            {
              mistake: 'Jerking the whammy arm wildly down and snapping it back, knocking the guitar out of tune or losing musical pitch.',
              fix: 'Treat the tremolo bar like a violinist’s bow—smooth, controlled, rhythmic dips right back to center.',
            },
            {
              mistake: 'Letting the open E and A strings boom while pressing the bar on harmonics.',
              fix: 'Lightly drape your fretting thumb or palm edge across the low strings right after triggering the harmonic.',
            },
          ],
          checklist: [
            'Controlled half-step and full-step pitch dips return cleanly to accurate center pitch',
            'Harmonic whammy dives in Bars 3–4 ring clearly with zero low-string rumble',
            'Expressive integration with regular fretted lead notes and vibrato at 96 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–2', note: 'Vocal full-step and half-step whammy dips woven into A minor lead phrasing.' },
            { bars: 'Bars 3–4', note: 'Singing 7th-, 5th-, and 12th-fret natural harmonic dips resolving on high A.' },
          ],
        },
        zh: {
          title: '摇把音高下潜、泛音俯冲与表现力揉弦',
          summary: '在实音与自然泛音上精准施展半音/全音摇把下潜回弹，塑造普通推弦无法企及的下行歌唱弧度。',
          theoryExplanation:
            '摇把（Whammy Bar）赋予吉他向低音方向顺滑俯冲再优雅回弹的魔力。把摇把下潜与第 3–4 小节的 7、5、12 品自然泛音结合，即可绽放出 80 年代重金属独奏最具标志性的液态俯冲光彩。',
          mechanics: {
            frettingHand: '下压摇把瞬间，其余左手手指轻护闲置琴弦，避免琴弦变松时产生多余低频轰鸣。',
            pickingHand: '无需放下拨片，用无名指与小指轻勾摇把臂，匀速下压精准半音或全音再平稳归零；若使用固定琴桥吉他，可用饱满宽广的手指揉弦替代。',
          },
          practiceSteps: [
            '在 68 BPM 下练习 G 弦 7 品全音下潜回弹（D→C→D），用耳朵控制下潜深度而非盲目猛压。',
            '第 2 小节对比细腻的半音微颤下潜（8.2）与饱满的全音下潜（7.3）。',
            '第 3–4 小节先激发清澈自然泛音（7.3、5.3、12.2），左手瞬间离弦，再由右手从容压出宽广的泛音俯冲曲线。',
            '提速至 96 BPM，兼顾戏剧张力与干净利落的静音控制。',
          ],
          commonMistakes: [
            {
              mistake: '粗暴猛砸摇把并突然松手，既毫无音高美感又容易跑音。',
              fix: '把摇把当作歌唱的呼吸，动作柔和连贯，精准按拍子压下并回正。',
            },
            {
              mistake: '泛音俯冲时 6 弦、5 弦跟着嗡嗡共振。',
              fix: '激发泛音离弦后顺势以左手轻触或掌缘屏蔽低音弦。',
            },
          ],
          checklist: [
            '半音与全音摇把下潜动作柔顺可控、回正音准准确',
            '第 3–4 小节自然泛音摇把俯冲饱满澄澈、无低音串扰',
            '96 BPM 下摇把、泛音与常规揉弦衔接自然大气',
          ],
          measureNotes: [
            { bars: '第 1–2 小节', note: '融入 A 小调乐句的全音与半音摇把下潜呼吸。' },
            { bars: '第 3–4 小节', note: '7、5、12 品自然泛音华丽俯冲，稳健落定高音 A。' },
          ],
        },
      },
      {
        id: 'ch06-03-two-hand-tapping-triplets',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Two-Hand Tapping', 'Triplets', 'Arpeggios'],
        tracks: mkLeadTracks(
          `:8{tu 3} 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 | :8{tu 3} 10.1{t} 3.1{h} 7.1 10.1{t} 3.1{h} 7.1 10.1{t} 3.1{h} 7.1 10.1{t} 3.1{h} 7.1 | :8{tu 3} 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 13.1{t} 5.1{h} 8.1 13.1{t} 5.1{h} 8.1 | :8{tu 3} 12.1{t} 4.1{h} 7.1 12.1{t} 4.1{h} 7.1 :2 12.1{v} |`,
          `:1 (5.6 7.5) | :1 (3.6 5.5) | :1 (1.6 3.5) | :1 (0.6 2.5) |`,
          `:1 5.4 | :1 3.4 | :1 1.4 | :1 0.4 |`,
        ),
        en: {
          title: 'Two-Hand Tapping Arpeggio Triplets (Am–G–F–E)',
          summary:
            'Command classic Eddie Van Halen–style two-hand tapping triplets outlining Am, G, F, and E triads cleanly on the high E string.',
          theoryExplanation:
            'Two-hand tapping turns your picking hand into an extra fretting finger, unlocking wide triad arpeggios impossible to stretch with one hand: Bar 1 outlines A minor (`E–A–C` = `12–5–8`), Bar 2 outlines G major (`D–G–B` = `10–3–7`), Bar 3 shifts the tapped note from E to F (`13–5–8`, F major!), and Bar 4 outlines E major (`E–G#–B` = `12–4–7`).',
          mechanics: {
            frettingHand:
              'Keep your index finger firmly planted on the lowest note (`5.1`, `3.1`, `4.1`) BEFORE your right finger taps, and strike your ring/pinky hammer-on sharply on the third note of each triplet.',
            pickingHand:
              'Tuck your pick briefly or tap using your middle finger right behind the fret wire (`12`, `10`, `13`); flick slightly upward/sideways off the string to pull off loudly onto your anchored left index finger while resting your right forearm gently over strings 6–2 to keep them dead silent!',
          },
          practiceSteps: [
            'Practice Bar 1 alone at 68 BPM with metronome triplets ("Tap – Pull – Hammer | Tap – Pull – Hammer"). Make all three notes identical in volume and timing!',
            'Notice the sleek transition in Bar 3: your left hand stays completely still on `5–8` while your tapping finger simply moves up one fret from 12 to 13—instant F major!',
            'Practice the Bar 2 (G major `10–3–7`) and Bar 4 (E major `12–4–7`) left-hand shifts smoothly without losing triplet flow.',
            'Ramp progressively from 68 BPM to 108 BPM—clean string muting is what makes tapping sound studio-pro!',
          ],
          commonMistakes: [
            {
              mistake: 'Lifting your right tapping finger straight up instead of flicking sideways, causing the middle triplet note (`5.1`) to disappear.',
              fix: 'Give a tiny upward pluck/flick off the high E string as your tapping finger releases so the left index note rings loud and crisp.',
            },
            {
              mistake: 'Unmuted B and G strings humming loudly under high distortion.',
              fix: 'Rest the heel of your right palm gently across strings 6–2 while tapping on string 1—instant total silence!',
            },
          ],
          checklist: [
            'All three notes per triplet (Tap → Pull-off → Hammer-on) match in volume and rhythmic spacing',
            'Right palm rests over strings 6–2 keeping unwanted string noise at zero',
            'Clean chord-arpeggio transitions across Am, G, F, and E at 108 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1 (Am)', note: '12(T)–5–8 triplet arpeggio outlining E–A–C.' },
            { bars: 'Bar 2 (G)', note: '10(T)–3–7 triplet arpeggio outlining D–G–B.' },
            { bars: 'Bar 3 (Am → F)', note: 'Tapping finger walks 12→13 over stationary 5–8 to bloom into F major.' },
            { bars: 'Bar 4 (E)', note: '12(T)–4–7 dramatic E major triad resolving into singing high E vibrato.' },
          ],
        },
        zh: {
          title: '双手点弦三连音琶音（Am–G–F–E）',
          summary: '掌握范·海伦式经典双手点弦三连音，在 1 弦上清晰勾勒 Am、G、F、E 四个宽广三和弦琶音。',
          theoryExplanation:
            '双手点弦让右手化身额外手指，轻松突破单手跨度极限奏出宏伟三和弦琶音：第 1 小节 A 小三和弦（12–5–8 = E–A–C）、第 2 小节 G 大三和弦（10–3–7 = D–G–B）、第 3 小节左手不动右手移至 13 品瞬变 F 大三和弦（13–5–8）、第 4 小节 E 大三和弦（12–4–7 = E–G#–B）。',
          mechanics: {
            frettingHand: '右手点弦前左手食指必须提前稳按在最低音（5、3、4 品），每组三连音第三音由无名指/小指清脆击响。',
            pickingHand: '用右手中指（不必放下拨片！）或食指垂直敲击目标品丝后缘（12、10、13 品），离开时略微向上侧向轻勾带响左手食指音；右手掌根全程轻搭 6–2 弦彻底消音！',
          },
          practiceSteps: [
            '在 68 BPM 下精练第 1 小节三连音循环（点–勾–击 | 点–勾–击），确认三个音的音量与时值完全均等！',
            '体验第 3 小节的精妙和声变化：左手稳守 5–8 不动，右手仅右移一品（12→13）立刻点亮 F 大三和弦。',
            '打磨第 2 小节（10–3–7）与第 4 小节（12–4–7）的左手平移衔接，保持三连音不断链。',
            '稳步从 68 BPM 提速至 108 BPM——干净无杂音的护弦才是点弦惊艳的关键！',
          ],
          commonMistakes: [
            {
              mistake: '右手点弦后直接垂直抬起，导致中间那个左手食指音微弱听不清。',
              fix: '右手离弦瞬间顺势做一个微小向上的拨勾动作，干脆拉响食指按音。',
            },
            {
              mistake: '高增益下 B 弦和 G 弦跟着嗡嗡共振杂音一片。',
              fix: '点弦时把右手掌根轻压在 6–2 弦上当天然消音棉，瞬间如录音室般洁净！',
            },
          ],
          checklist: [
            '每组三连音“点 → 勾 → 击”三音音量均衡、节奏等距',
            '右手掌根精准护住 6–2 弦，全程零杂音串鸣',
            '108 BPM 下 Am、G、F、E 四个点弦琶音转换丝滑华丽',
          ],
          measureNotes: [
            { bars: '第 1 小节（Am）', note: '12(点)–5–8 勾勒 E–A–C 小三和弦。' },
            { bars: '第 2 小节（G）', note: '10(点)–3–7 勾勒 D–G–B 大三和弦。' },
            { bars: '第 3 小节（Am→F）', note: '左手守住 5–8，右手 12→13 移位点亮 F 大三和弦。' },
            { bars: '第 4 小节（E）', note: '12(点)–4–7 勾勒 E 大三和弦并收于高音 E 揉弦。' },
          ],
        },
      },
      {
        id: 'ch06-04-tapping-legato-speed-drill',
        type: 'exercise',
        difficulty: 'Intermediate',
        targetBpm: 100,
        tuning: 'E Standard',
        techniques: ['Two-Hand Tapping', '16th-Note Triplets', 'Speed Drill'],
        tracks: mkLeadTracks(
          `:16{tu 3} 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 :16{tu 3} 12.2{t} 5.2{h} 8.2 12.2{t} 5.2{h} 8.2 :16{tu 3} 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 :16{tu 3} 15.1{t} 5.1{h} 8.1 15.1{t} 5.1{h} 8.1 | :16{tu 3} 13.1{t} 5.1{h} 8.1 13.1{t} 5.1{h} 8.1 :16{tu 3} 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 :16{tu 3} 10.1{t} 5.1{h} 8.1 10.1{t} 5.1{h} 8.1 :16{tu 3} 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 | :16{tu 3} 12.2{t} 5.2{h} 8.2 12.2{t} 5.2{h} 8.2 :16{tu 3} 12.3{t} 5.3{h} 7.3 12.3{t} 5.3{h} 7.3 :16{tu 3} 12.2{t} 5.2{h} 8.2 12.2{t} 5.2{h} 8.2 :16{tu 3} 12.1{t} 5.1{h} 8.1 15.1{t} 5.1{h} 8.1 | :4 17.1{t} 15.1{t} :2 12.1{v} |`,
          `:1 (5.6 7.5) | :1 (1.6 3.5) | :1 (3.6 5.5) | :1 (5.6 7.5) |`,
          `:1 5.4 | :1 1.4 | :1 3.4 | :1 5.4 |`,
        ),
        en: {
          title: 'High-Speed Tapping & String-Crossing Sextuplet Drill',
          summary:
            'Accelerate two-hand tapping into dazzling 16th-note triplets (6 notes per beat) while crossing cleanly across strings 1, 2, and 3 and moving the tapped melody line.',
          theoryExplanation:
            'Once triplet tapping feels natural, doubling the rate into 16th-note triplets creates the waterfall-like shred tapestry heard in classic 80s and modern metal solos. Notice how Bar 2 sings a descending melody purely with your right tapping finger (`13 → 12 → 10 → 12`) while your left hand holds an effortless pedal on `5–8`!',
          mechanics: {
            frettingHand:
              'Keep your left hand light and synchronized when crossing strings 1 ↔ 2 ↔ 3 in Bars 1 and 3—shift your index and ring/pinky as a compact block right on the beat.',
            pickingHand:
              'Keep your tapping finger arched and bouncy, floating effortlessly across frets `12 → 15 → 13 → 10 → 17` while your right palm glides smoothly to mute unused lower strings.',
          },
          practiceSteps: [
            'Start at 65 BPM and count two rapid triplet cycles per beat ("Tap-Pull-Ham Tap-Pull-Ham").',
            'Isolate Bar 2 first (single string, moving tapped melody `13 → 12 → 10 → 12`)—it builds immediate speed confidence with zero string crossings.',
            'Isolate Bar 1 and Bar 3 at 68 BPM to synchronize left + right string transfers between strings 1, 2, and 3 cleanly.',
            'Ramp up progressively from 65 BPM to 100 BPM and hit Bar 4’s dramatic tapped 17→15→12 landing with swagger!',
          ],
          commonMistakes: [
            {
              mistake: 'Rushing the second triplet inside each beat, making the sextuplets wobble unevenly.',
              fix: 'Subtly accent the first tap of every beat so all six notes lock symmetrically inside the metronome click.',
            },
            {
              mistake: 'Right hand crossing to string 2 before the left hand arrives, causing a dead clank.',
              fix: 'Move both hands onto the new string together on the exact beat boundary.',
            },
          ],
          checklist: [
            'Clean, even 6-notes-per-beat tapping flow with zero gallop or rhythmic drift',
            'Synchronized two-hand string crossings across strings 1, 2, and 3 (Bars 1 and 3)',
            'Clear descending tapped melody (`13 → 12 → 10 → 12`) and crisp Bar 4 finish at 100 BPM',
          ],
          measureNotes: [
            { bars: 'Bar 1', note: 'String-crossing E↔B sextuplet tapping climbing up to 15th-fret G.' },
            { bars: 'Bar 2', note: 'Right-hand melody line (13→12→10→12) singing over a stationary 5–8 pedal.' },
            { bars: 'Bars 3–4', note: 'Three-string tapping cascade (B → G → B → E) peaking at fret 17 and landing on 12.1.' },
          ],
        },
        zh: {
          title: '高速跨弦点弦六连音速弹训练',
          summary: '将双手点弦提速至每拍六音的 16 分三连音瀑布，熟练完成 1/2/3 弦跨弦点弦与右手流动旋律线。',
          theoryExplanation:
            '掌握基础三连音点弦后，翻倍至 16 分三连音（六连音）即可编织出如银河倾泻般的金属速弹华彩。留意第 2 小节：左手轻松稳守 5–8 持续音，单靠右手点弦指尖即可唱出 13 → 12 → 10 → 12 的动听下行旋律！',
          mechanics: {
            frettingHand: '第 1、3 小节在 1 ↔ 2 ↔ 3 弦间切换时，左手食指与无名指/小指整体紧凑随拍平移。',
            pickingHand: '右手点弦指尖轻盈有弹性地在 12、15、13、10、17 品间灵动跳跃，掌根随换弦同步移动持续护住低音弦。',
          },
          practiceSteps: [
            '在 65 BPM 下每拍完成两组紧密的“点-勾-击 | 点-勾-击”。',
            '先单练第 2 小节（单弦不换弦，右手走 13→12→10→12 旋律），迅速建立高速流畅信心。',
            '在 68 BPM 下精练第 1 与第 3 小节，让左右手在正拍瞬间完全同步跨上目标琴弦。',
            '由 65 BPM 稳步推升至 100 BPM，并在第 4 小节干净利落敲响 17→15→12 收尾！',
          ],
          commonMistakes: [
            {
              mistake: '每拍第二组三连音抢拍，导致六连音出现跛脚晃动感。',
              fix: '在每拍首记点弦施加清晰微重音，确保每六个音工整镶嵌在一拍之内。',
            },
            {
              mistake: '右手已经跨到 2 弦点下，左手还没到位导致空响杂音。',
              fix: '把左右手换弦视作同一拍点上的联合动作，慢速反复同步演练。',
            },
          ],
          checklist: [
            '每拍六音高速点弦均匀对称，不抢拍不打滑',
            '第 1、3 小节 1/2/3 弦双手同步跨弦清脆干净',
            '100 BPM 下第 2 小节右手旋律清晰动听、第 4 小节干脆收束',
          ],
          measureNotes: [
            { bars: '第 1 小节', note: '1/2 弦跨弦六连音点弦跃升至 15 品高音 G。' },
            { bars: '第 2 小节', note: '左手稳守 5–8 持续音，右手奏出 13→12→10→12 下行旋律。' },
            { bars: '第 3–4 小节', note: 'B→G→B→E 三弦点弦瀑布冲顶 17 品后落回 12.1。' },
          ],
        },
      },
      {
        id: 'ch06-05-ch06-capstone-solo-study',
        type: 'etude',
        difficulty: 'Intermediate',
        targetBpm: 108,
        tuning: 'E Standard',
        techniques: ['Minor Pentatonic', 'Natural Minor', 'Scale Sequences', 'Harmonics', 'Two-Hand Tapping', 'Capstone Solo'],
        tracks: mkLeadTracks(
          `:8 5.4{pm} 7.4{pm} 5.3{sl} 7.3 :4 7.3{b (0 4)} 5.2 | :4 8.2{b (4 4 0)} :8 5.2 7.3 8.3 7.3 :4 5.3{v} | :8 5.3 7.3 9.3 6.2 :4 5.2{v} 6.2 | :4 7.3{nh tb (0 -4 0)} :4 12.2{nh tb (0 -4 0)} :2 9.3{v} | :16 5.3 7.3 5.2 8.2 7.3 5.2 8.2 5.1 :4 8.1{b (0 4)} 5.1 | :8{tu 3} 8.1 7.1 5.1 7.1 5.1 8.2 5.1 8.2 7.2 :4 7.2{v} | :16 5.4 7.4 9.4 5.3 7.3 9.3 6.2 8.2 10.2 7.1 8.1 10.1 :4 10.1{b (0 4)} | :4 10.1{b (0 4 0)} 8.1 :2 10.2{v} | :8{tu 3} 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 15.1{t} 5.1{h} 8.1 | :8{tu 3} 13.1{t} 5.1{h} 8.1 13.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 10.1{t} 5.1{h} 8.1 | :16{tu 3} 12.1{t} 5.1{h} 8.1 12.1{t} 5.1{h} 8.1 :16{tu 3} 15.1{t} 5.1{h} 8.1 15.1{t} 5.1{h} 8.1 :4 12.1{b (0 6)} 12.1{b (0 6 0)} | :4 10.1 8.1 :2 10.2{v} |`,
          `:8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) 3.6{pm} 3.6{pm} (3.6 5.5) 3.6{pm} | :8 (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} | :8 (0.6 2.5) 0.6{pm} 0.6{pm} (0.6 2.5) :2 (0.6 2.5) | :8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} 5.5{pm} (5.5 7.4) 5.5{pm} | :8 (1.6 3.5) 1.6{pm} (1.6 3.5) 1.6{pm} (3.6 5.5) 3.6{pm} (3.6 5.5) 3.6{pm} | :8 (0.6 2.5) 0.6{pm} (0.6 2.5) 0.6{pm} :2 (0.6 2.5) | :8 (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} 5.6{pm} (5.6 7.5) 5.6{pm} | :8 (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} 1.6{pm} (1.6 3.5) 1.6{pm} | :8 (3.6 5.5) 3.6{pm} (3.6 5.5) 3.6{pm} (0.6 2.5) 0.6{pm} (0.6 2.5) 0.6{pm} | :1 (5.6 7.5) |`,
          `:8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 3.4 3.4 3.4 3.4 3.4 3.4 3.4 3.4 | :8 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 | :8 0.4 0.4 0.4 0.4 :2 0.4 | :8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 5.3 5.3 5.3 5.3 5.3 5.3 5.3 5.3 | :8 1.4 1.4 1.4 1.4 3.4 3.4 3.4 3.4 | :8 0.4 0.4 0.4 0.4 :2 0.4 | :8 5.4 5.4 5.4 5.4 5.4 5.4 5.4 5.4 | :8 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 | :8 3.4 3.4 3.4 3.4 0.4 0.4 0.4 0.4 | :1 5.4 |`,
        ),
        en: {
          title: 'Vol. 1 Capstone Solo Study: Crown of Lightning',
          summary:
            'Perform a complete 12-bar concert-grade heavy metal solo uniting pentatonic bends, blues pre-bends, Aeolian & Dorian lines, natural harmonics with whammy dips, 3/4-note sequences, two-hand tapping, and a screaming 1.5-step overbend finale.',
          theoryExplanation:
            'This 12-bar graduation solo brings every single chapter of Heavy Metal Lead Vol. 1 to life in three thrilling acts over Rhythm Guitar + Electric Bass. Act I (Bars 1–4) tells a vocal story with pentatonic bends, blues pre-bend releases, Aeolian tension, and harmonic whammy dives; Act II (Bars 5–8) ignites 4-note sequences, Dorian triplets, and a blazing 3-note-per-string Aeolian surge; Act III (Bars 9–12) erupts into two-hand tapping arpeggios, sextuplet tapping, and a jaw-dropping 12th-fret 1.5-step overbend finale!',
          mechanics: {
            frettingHand:
              'Treat each 4-bar act with distinct posture: vocal wrist leverage in Act I, compact sequence precision in Act II, and anchored `5–8` left-hand stability in Act III before jumping cleanly to the Bar 11 `12.1` overbend.',
            pickingHand:
              'Keep your pick tucked/ready during the Bar 9–11 tapping run (tap with your middle finger so you can pick Bar 11 beat 3’s screaming 1.5-step overbend instantaneously without dropping the pick!).',
          },
          practiceSteps: [
            'Master each 4-bar act separately with A–B Loop at 76 BPM: Act I (Bars 1–4), Act II (Bars 5–8), and Act III (Bars 9–12).',
            'Practice the smooth Bar 8 → Bar 9 transition: hold B-10 vibrato, release smoothly, and drop your left index on `5.1` while your right middle finger taps `12.1` right on Bar 9 beat 1!',
            'Drill Bar 11’s explosive finish: two beats of sextuplet tapping (`12` then `15`) launching instantly into a picked `12.1` 1.5-step overbend + release.',
            'Chain all 12 bars together and use Progressive Speed Training (76 → 108 BPM) to graduate Heavy Metal Lead Vol. 1—then try muting the Lead track in the Mixer to shred live with the band!',
          ],
          commonMistakes: [
            {
              mistake: 'Fumbling the pick between Bar 8 and Bar 9 when entering the two-hand tapping act.',
              fix: 'Tap with your right middle finger while keeping the pick gripped normally between thumb and index—zero hand fumble entering or exiting tapping!',
            },
            {
              mistake: 'Rushing Bar 1–4 because you are anticipating the faster Acts II and III.',
              fix: 'Breathe deeply and let Act I sing with spacious authority—contrasting soulful phrasing against Act III fireworks makes the solo unforgettable.',
            },
          ],
          checklist: [
            'Act I (Bars 1–4): in-tune bends, silent pre-bend, Aeolian melody, and clean harmonic whammy dives',
            'Act II (Bars 5–8): crisp 4-note sequence, Dorian F# triplet cascade, and 3-note-per-string ascent',
            'Act III (Bars 9–12): spotless two-hand tapping triplets/sextuplets into screaming 12.1 overbend at 108 BPM',
          ],
          measureNotes: [
            { bars: 'Bars 1–4 (Act I)', note: 'Pentatonic/blues opening, pre-bend release, Aeolian half-step, and harmonic whammy dives.' },
            { bars: 'Bars 5–8 (Act II)', note: '4-note sequence lick, Dorian F# triplet cascade, and 3-note-per-string Aeolian sprint.' },
            { bars: 'Bars 9–12 (Act III)', note: 'Two-hand tapping arpeggios accelerating to sextuplets into a climactic 12.1 overbend finale.' },
          ],
        },
        zh: {
          title: '第一册毕业综合独奏曲：闪电之冠',
          summary: '在完整节奏吉他+电贝斯伴奏上奏响 12 小节演唱会级金属独奏，集大成展现五声推弦、预推弦、自然小调、多利亚、泛音摇把、模进速弹、双手点弦与 1.5 音大推弦巅峰终章。',
          theoryExplanation:
            '这首 12 小节毕业综合独奏以三幕剧形式浓缩《重金属主奏吉他 · 第一册》全部精髓：第一幕（1–4 小节）以歌唱五声推弦、预推弦释放、自然小调张力与泛音摇把深情叙事；第二幕（5–8 小节）点燃四音模进、多利亚三连音瀑布与每弦三音疾速冲刺；第三幕（9–12 小节）彻底引爆双手点弦三连音/六连音风暴与 12 品 1.5 音极限推弦华丽加冕！',
          mechanics: {
            frettingHand: '三幕分明：第一幕注重手腕歌唱推弦，第二幕保持紧凑精准的模进指型，第三幕稳守 5–8 点弦支点再于第 11 小节果断起跳三指合力大推弦。',
            pickingHand: '强烈建议用右手中指点弦（拇指与食指照常握稳拨片！），这样在第 9 小节切入点弦与第 11 小节第 3 拍切回拨片引爆 12.1 超幅推弦时实现零停顿无缝衔接！',
          },
          practiceSteps: [
            '在 76 BPM 下用 A–B 循环分别攻克三幕：第一幕（1–4）、第二幕（5–8）、第三幕（9–12）。',
            '重点练熟第 8 → 第 9 小节过渡：B 弦 10 品揉弦收束后左手稳落 5.1、右手中指准点敲响 12.1 开启点弦狂潮！',
            '精抠第 11 小节终极爆发：两拍高速六连音点弦（12→15 品）瞬间切回拨片引爆 12.1 三品大推弦与缓释。',
            '贯通全部 12 小节并开启渐进变速（76 → 108 BPM）正式毕业——通关后别忘了在混音器静音主奏轨，亲自上阵与乐队伴奏尽情飙琴！',
          ],
          commonMistakes: [
            {
              mistake: '第 8 与第 9 小节之间手忙脚乱藏拨片，导致点弦晚半拍切入。',
              fix: '坚持中指点弦法，拨片始终稳握在食指与拇指间，进出点弦毫秒级丝滑切换！',
            },
            {
              mistake: '因为想着后面有速弹和点弦，第一幕不自觉越弹越赶。',
              fix: '深呼吸稳住第一幕的歌唱从容——正是前慢后快、先抑后扬的巨大反差，才成就史诗级 Solo！',
            },
          ],
          checklist: [
            '第一幕（1–4 小节）推弦、静默预推、自然小调与泛音摇把精准动人',
            '第二幕（5–8 小节）四音模进、多利亚三连音与每弦三音爬升清晰犀利',
            '第三幕（9–12 小节）108 BPM 下双手点弦三/六连音无缝引爆 12.1 极限大推弦终章',
          ],
          measureNotes: [
            { bars: '第 1–4 小节（第一幕）', note: '五声/布鲁斯起势、静默预推、自然小调旋律与泛音摇把俯冲。' },
            { bars: '第 5–8 小节（第二幕）', note: '四音模进乐句、多利亚 F# 三连音瀑布与每弦三音高速冲刺。' },
            { bars: '第 9–12 小节（第三幕）', note: '双手点弦三连音加速至六连音风暴，12.1 三品大推弦荣耀收官。' },
          ],
        },
      },
    ],
  },
];
