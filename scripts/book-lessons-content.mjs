/**
 * Handcrafted English instructional content for:
 * "Heavy Metal Rhythm Guitar — Vol. 2" (Chapters 7–12, 32 exercises).
 *
 * Every chapter primer and exercise guide is original, musician-grade prose
 * tailored directly to the exact chords, frets, meters, and bars in each .gp file.
 */

export const CHAPTER_PRIMERS = {
  ch07: {
    overview:
      'Chapter 7 expands your rhythm vocabulary beyond basic power chords into full movable barre shapes, syncopated phrasing, and percussive texture. You will anchor 6th- and 5th-string root shapes anywhere on the neck, lock your strumming hand into an unbroken eighth-note pendulum over rests, contrast tight palm mutes with natural harmonics, and recognize how metal songwriters turn short motifs into memorable four-bar riff forms.',
    keyConcepts: [
      'Map any major or minor chord across the neck using movable E-shape (6th-string root) and A-shape (5th-string root) barre forms.',
      'Maintain a continuous down-up strumming pendulum so syncopated upbeats and silent rests stay locked to the groove.',
      'Use light single-finger fret-wire touch to ring natural harmonics (frets 5, 7, 12) cleanly over tight palm-muted chugs.',
      'Organize riffs into classic four-bar song structures (AAAA, ABAB, ABAC, AAAB) that balance repetition with turnaround tension.',
    ],
  },
  ch08: {
    overview:
      'Chapter 8 connects fretboard mechanics to practical rock and metal harmony in major keys. Starting from the seven diatonic triads of the major scale, you will learn to transpose chord progressions by fretboard geometry, borrow the punchy bVII Mixolydian chord, dress clean and mid-gain passages with sus2/sus4/add9 suspensions, and weave smooth stepwise bass lines with slash inversions before tying everything together in a half-time study.',
    keyConcepts: [
      'Internalize the major-key chord map (I–ii–iii–IV–V–vi–vii°) and transpose progressions by interval shape rather than isolated fret numbers.',
      'Deploy the borrowed bVII chord (e.g., D in E major) to give major-key riffs an aggressive hard-rock cadence.',
      'Create melodic motion inside static chords using sus2, sus4, add9, and common-tone anchor fingers.',
      'Build cinematic descending bass movement with first-inversion slash chords (D/F#, C/E) and control half-time feel transitions.',
    ],
  },
  ch09: {
    overview:
      'Chapter 9 enters the core harmonic language of heavy metal: natural minor keys, modal interchange, and dark chromatic intervals. You will master the iconic i–bVI–bVII–i cadence, shift minor riffs cleanly across keys, inject neoclassical drama with borrowed major V and IV chords, weaponize the Phrygian bII and tritone bV intervals, and lock your picking wrist into relentless 16th-note gallops backed by thick inverted power chords.',
    keyConcepts: [
      'Command natural minor diatonic harmony (i, bIII, iv, v, bVI, bVII) and transpose movable minor riff boxes cleanly across the 6th string.',
      'Create harmonic tension with borrowed chords: harmonic-minor major V, Dorian major IV, and the dramatic Picardy major I.',
      'Apply the two signature dark metal intervals—Phrygian bII (half-step above root) and tritone bV (six semitones above root).',
      'Execute relaxed, wrist-driven 16th-note gallops (down–down-up) and thicken rhythm parts with inverted low-5th power chords.',
    ],
  },
  ch10: {
    overview:
      'Chapter 10 sharpens your rhythmic precision and full-neck command to studio-grade levels. You will isolate accented "e" and "a" 16th-note subdivisions, build thrash downpicking stamina without forearm tension, connect the remaining CAGED barre shapes (D, G, and C forms), make single-note riff accents scream with pinch harmonics, inject funky 7th/9th syncopation, and navigate asymmetrical 7/8 and 5/4 progressive metal meters.',
    keyConcepts: [
      'Control 16th-note subdivisions (1-e-&-a) with strict alternate picking and deliberate upstroke accents on offbeats.',
      'Maintain relaxed, angled downpicking bursts for uniform thrash attack without locking the wrist or forearm.',
      'Connect full and partial CAGED voicings across the entire neck and cut through riffs with bridge-pickup pinch harmonics.',
      'Count and feel asymmetrical progressive meters cleanly by grouping 7/8 as (2+2+3) and 5/4 as (3+2).',
    ],
  },
  ch11: {
    overview:
      'Chapter 11 explores high-gain clarity, triplet feels, and alternate tunings. Because full six-string chords often turn muddy under heavy distortion, you will replace them with punchy two-note dyads and dissonant major/minor 2nds. From there you will master 8th-note triplets, 12/8 metal shuffles, and 3-against-2 quarter-note triplets before detuning to Drop D and Eb Standard for massive modern rhythm weight.',
    keyConcepts: [
      'Use two-note dyads (thirds, fourths, fifths) and dissonant minor/major 2nd intervals for high-gain clarity and modern metal tension.',
      'Divide beats evenly into 8th-note triplets (D-U-D, U-D-U) without slipping into an uneven gallop feel.',
      'Distinguish compound 12/8 and 6/8 triplet grooves from cross-rhythmic quarter-note triplets in 4/4 time.',
      'Unlock one-finger barred power chords and open-D pedal riffs in Drop D tuning, plus darker string feel in Eb Standard.',
    ],
  },
  ch12: {
    overview:
      'Chapter 12 is your graduation showcase, uniting every harmonic, rhythmic, and picking discipline from Chapters 7 through 11 into two performance-ready pieces. First you will drill the toughest 7/8 Phrygian gallop and harmonic transitions in isolation; then you will perform a full 12-bar Drop D capstone etude moving seamlessly through gallops, dissonant dyads, triplet fills, pinch harmonics, and a soaring half-time chorus.',
    keyConcepts: [
      'Transition seamlessly between odd-meter 7/8 Phrygian gallops and straight 4/4 turnarounds without losing pulse.',
      'Combine 16th-note gallops, 8th-note triplets, dyads, natural harmonics, and pinch harmonics inside one multi-section arrangement.',
      'Divide long etudes into 4-bar study loops and ramp each section independently before stitching the complete piece together.',
    ],
  },
};

export const EXERCISE_LESSONS = {
  // ============================ CHAPTER 7 ============================
  'ch07-01-e-shape-major-minor-barre': {
    summary:
      'Build effortless fret-hand endurance by shifting 6th-string root E-shape major and minor barre chords across frets 1, 3, 5, and open position.',
    theoryExplanation:
      'An E-shape barre chord simply moves the open E major or E minor voicing up the neck using your index finger as a movable nut. The note under your index finger on the 6th string names the chord (fret 1 = F, fret 3 = G, fret 5 = A), while your middle finger on the 3rd string controls the single half-step difference between major (raised 3rd) and minor (flat 3rd).',
    mechanics: {
      frettingHand:
        'Roll your index finger slightly outward onto its firmer thumb-side edge right behind the fret wire, and keep your thumb centered behind the back of the neck opposite your middle finger—never hooked over the top.',
      pickingHand:
        'Strum smoothly across all six strings with consistent downstrokes on each quarter-note beat so you can hear every individual string ring without masking muted inner strings.',
    },
    practiceSteps: [
      'Switch to a clean or light-crunch tone and set the speed to 70 BPM; arpeggiate each barre chord slowly from low E to high E to verify zero dead strings.',
      'Loop Bars 1–2 and focus on lifting your middle finger cleanly from major to minor without disturbing your index barre pressure.',
      'Practice the bar 3 descending shift (A → Am → G → F) by relaxing grip pressure slightly during each slide so your hand glides silently.',
      'Use Ramp to Target (70 → 100 BPM) once all four bars sound full and buzz-free.',
    ],
    commonMistakes: [
      {
        mistake: 'The G or B string buzzes or sounds muted inside the barre.',
        fix: 'Shift your index finger 1–2 mm closer to the metal fret wire and roll slightly onto its bony side rather than laying the soft fleshy pad flat.',
      },
      {
        mistake: 'Your hand cramps halfway through Bar 2.',
        fix: 'Stop squeezing from the thumb alone—pull back gently with your fretting arm weight while bracing the guitar body with your picking forearm.',
      },
    ],
    checklist: [
      'All six strings ring cleanly on F, Fm, G, Gm, A, and Am with no buzzing inner strings',
      'Major-to-minor middle-finger lifts happen cleanly on beat 3 without breaking index anchor',
      'Played 4 consecutive loops cleanly at 100 BPM with zero forearm fatigue',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'F major → F minor at fret 1 (highest nut tension—stay close to the fret wire).' },
      { bars: 'Bar 2', note: 'G major → G minor at fret 3; notice the noticeably lighter fretting pressure required.' },
      { bars: 'Bar 3', note: 'One chord per beat (A → Am → G → F): anticipate each shift just before the beat.' },
      { bars: 'Bar 4', note: 'Release into open E major → E minor to feel how the barre mirrors open position.' },
    ],
  },

  'ch07-02-a-shape-barre-shifts': {
    summary:
      'Master 5th-string root A-shape major and minor barre voicings while keeping the unused 6th string completely silent.',
    theoryExplanation:
      'Pair A-shape barre chords (root on the 5th string: fret 2 = B, fret 3 = C, fret 5 = D, fret 7 = E) with E-shape barres and you can play any major or minor chord within a 3-fret span anywhere on the neck. In A-shape major, the major 3rd sits on the B string two frets above the root; dropping that note one fret with your middle finger transforms it into A-shape minor.',
    mechanics: {
      frettingHand:
        'Let the very tip of your index finger touch the side of the 6th string to mute it passively. For A-shape major, flatten your ring finger across strings 4, 3, and 2 (mini-barre) so transitions are instant.',
      pickingHand:
        'Aim your downstroke entry cleanly at the 5th string; even if your pick brushes the low E string, your index fingertip mute keeps the chord tight.',
    },
    practiceSteps: [
      'Start at 75 BPM and isolate the C major → C minor switch in Bar 1, paying attention to your ring finger pivoting from a mini-barre to its fingertip.',
      'Loop Bar 3 (Bm → C → D) to drill rapid minor-to-major shape reconfigurations across frets 2–5.',
      'Verify the 6th string stays muted by deliberately brushing it during a slow pass—you should hear only a dead percussive click, never an open E pitch.',
      'Ramp smoothly from 75 to 104 BPM until all shifts land flush on the downbeat.',
    ],
    commonMistakes: [
      {
        mistake: 'Open low E string drones underneath C, D, or Bm chords.',
        fix: 'Nudge your index finger 2 mm higher across the fretboard so its fingertip gently rests against the underside of the 6th string.',
      },
      {
        mistake: 'A-shape major ring-finger mini-barre accidentally frets the high E string.',
        fix: 'Allow the knuckle of your ring finger to arch slightly backward so it mutes the 1st string cleanly—for rock rhythm, strings 5–2 deliver the strongest punch.',
      },
    ],
    checklist: [
      'Low E string remains completely silent throughout all 5th-string root shapes',
      'Clean switch between ring-finger mini-barre (major) and standard minor voicing on C and D',
      'Played cleanly across frets 2–7 at 104 BPM with zero hesitation on Bar 3',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'C → Cm (fret 3) and D → Dm (fret 5) contrasting major mini-barre vs minor shape.' },
      { bars: 'Bar 3', note: 'Bm (fret 2) stepping up through C and D—anchor your index slide along the A string.' },
      { bars: 'Bar 4', note: 'Em (fret 7) dropping cleanly back to open A major.' },
    ],
  },

  'ch07-03-alternate-strumming-syncopation': {
    summary:
      'Lock your picking hand to an unbroken down-up eighth-note grid so offbeat chord anticipations and crisp eighth-note rests groove tightly.',
    theoryExplanation:
      'Syncopation happens when accents land on weak offbeats ("&" of 1, 2, 3, or 4) instead of predictable downbeats. If you stop your picking arm during rests, you lose your internal clock and rush the next chord; keeping a constant down-on-the-beat, up-on-the-"&" pendulum turns syncopated rock riffs into muscle memory.',
    mechanics: {
      frettingHand:
        'Execute crisp eighth-note rests by instantly relaxing finger pressure—keeping your fingers touching the strings without lifting off the neck so no open strings ring out.',
      pickingHand:
        'Keep your wrist swinging down on every numbered beat (1, 2, 3, 4) and up on every "&". Miss the strings silently on rests and strike "&" anticipations with confident upstrokes.',
    },
    practiceSteps: [
      'Turn on the Metronome at 80 BPM and count aloud "1 & 2 & 3 & 4 &" while air-strumming the pattern before touching the frets.',
      'Loop Bar 1 alone, exaggerating the silent rest on the "&" of beat 1 and beat 3—your palm and fretting fingers should stop the chord dead.',
      'Add Bar 2 where the chord anticipates on the "&" of beat 1 (upstroke after a downbeat rest).',
      'Link all four bars and use Ramp to Target (80 → 112 BPM) while keeping upstrokes equal in volume to downstrokes.',
    ],
    commonMistakes: [
      {
        mistake: 'Playing offbeat anticipations with downstrokes, breaking the steady hand pendulum.',
        fix: 'Watch your picking hand in slow motion at 75 BPM: force every "&" attack to be an upstroke so the groove stays effortless.',
      },
      {
        mistake: 'Chords bleed across the written eighth-note rests.',
        fix: 'Combine a split-second fretting pressure release with a light picking-palm touch on the strings right on the rest beat.',
      },
    ],
    checklist: [
      'Picking hand maintains an unbroken down-up eighth-note pendulum even across rests',
      'All eighth-note rests stop completely dead with zero ringing overtones',
      'Offbeat upstroke power chords match downstroke tone and volume at 112 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'E5 stabs with rests on 1-&, 3, and 4—G5 and A5 jump in on the "&" of 3 and "&" of 4.' },
      { bars: 'Bar 2', note: 'Downbeat rest on beat 1! Enter with an upstroke on A5 (& of 1) and resolve to E5 on & of 4.' },
      { bars: 'Bars 3–4', note: 'Climbing G5–A5–E5(7th)–D5 back down through C5–B5 into a punchy Bar 4 quarter-note stop.' },
    ],
  },

  'ch07-04-muted-harmonics-groove': {
    summary:
      'Fuse tight, percussive bridge palm mutes with shimmering natural harmonics at frets 5, 7, and 12.',
    theoryExplanation:
      'Natural harmonics occur at exact fractional nodes along a vibrating string: fret 12 divides the string in half (one octave up), fret 7 divides it into thirds (octave + fifth), and fret 5 divides it into quarters (two octaves up). Unlike multi-finger dead mutes, touching a single string lightly directly over the metal fret wire suppresses the fundamental pitch while letting the high bell-like overtone sing over heavy distortion.',
    mechanics: {
      frettingHand:
        'Lay the pad of a single finger lightly directly ABOVE the metal fret wire (not behind it in the wood space) at frets 5, 7, or 12, and lift your finger right after the pick strikes so the harmonic rings freely.',
      pickingHand:
        'Anchor the outer edge of your palm right where the strings leave the bridge saddles for chunky low-E mutes, then lift slightly when plucking the D and G string harmonics closer to the bridge pickup for brighter chime.',
    },
    practiceSteps: [
      'At 80 BPM, test each natural harmonic in isolation (7th fret D, 5th fret D, 12th fret G, 7th fret G, 5th fret G) until every one chimes clearly on the first pick.',
      'Loop Bar 1 and keep the three low-E palm mutes tight and uniform so the fret-7 and fret-5 harmonics pop out dynamically.',
      'Practice Bar 2’s rapid jump from the fret-12 harmonic on the G string back down to fret-3 G5 and fret-5 A5 power chords.',
      'Ramp cleanly from 85 to 118 BPM while keeping your bridge mute anchor dead quiet between notes.',
    ],
    commonMistakes: [
      {
        mistake: 'Harmonics sound like dull thuds instead of ringing bells.',
        fix: 'Check finger placement—your fingertip must hover directly over the metal fret bar itself, touching with feather-light pressure (never pressing the string to the fretboard).',
      },
      {
        mistake: 'Palm-muted low E notes sound thin or choked out completely.',
        fix: 'Slide your picking palm 3–5 mm closer toward the bridge saddles until you feel the tight low-end resonant "thump" without killing pitch.',
      },
    ],
    checklist: [
      'Fret 5, 7, and 12 natural harmonics chime clearly with bell-like sustain on both D and G strings',
      'Palm-muted low E eighth notes stay percussive, even, and free of unwanted open-string bleed',
      'Clean transition between fret-12 harmonics and low power chords at 118 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Low E chug pocket punctuated by D-string harmonics at fret 7 (& of 2) and fret 5 (beat 4).' },
      { bars: 'Bar 2', note: 'High G-string 12th-fret chime answered by G5–A5 power chords.' },
      { bars: 'Bars 3–4', note: 'G-string fret 7 & 5 harmonics leading into a descending A5–G5–F#5–E5 turnaround ending on a 12th-fret chime.' },
    ],
  },

  'ch07-05-riff-forms-aaaa-abac-aaab': {
    summary:
      'Analyze and perform classic four-bar heavy metal riff architecture using an AAAB phrase with a chromatic turnaround.',
    theoryExplanation:
      'Great metal riffs rarely wander randomly—they rely on memorable four-bar forms like AAAA (pure hypnotic repetition), ABAB (call-and-response), ABAC (varied answer), and AAAB (three identical hooks building tension until Bar 4 breaks the pattern with a turnaround). Hearing the form makes memorizing full songs dramatically faster and sharpens your own riff writing.',
    mechanics: {
      frettingHand:
        'Keep your index finger poised at fret 5 and ring/pinky ready for fret 7 during Bars 1–3 so the E5 (7th fret A) and D5 (5th fret A) power chords snap with zero excess movement, then slide up to F5 (fret 8) on Bar 4.',
      pickingHand:
        'Drive the riff with authoritative downstrokes—mute every open low-E pedal stroke tightly and lift your palm completely on the accented A-string power chords.',
    },
    practiceSteps: [
      'Loop Bar 1 (Motif A) at 85 BPM until the palm-mute-to-accent contrast between open E and the 7th/5th-fret power chords feels automatic.',
      'Loop Bar 4 (Turnaround B) separately to nail the fast descending 8–7–5–3–2–3–2–0 power-chord cascade.',
      'Play all four bars continuously and listen to how repeating Motif A three times builds anticipation for Bar 4’s descent.',
      'Ramp from 85 to 122 BPM while keeping every power-chord attack crisp and synchronized with the bass track.',
    ],
    commonMistakes: [
      {
        mistake: 'Open low E string keeps ringing while fretting the 7th- and 5th-fret A-string power chords.',
        fix: 'Let the tip of your index finger brush against the underside of the 6th string on every A-string chord, and keep your picking palm lightly gating the low E.',
      },
      {
        mistake: 'Rushing the eighth-note power-chord cascade in Bar 4.',
        fix: 'Keep your eyes one chord ahead of your fingers and lock downstrokes strictly to the metronome clicks.',
      },
    ],
    checklist: [
      'Clear dynamic contrast between tight muted low-E pedals and full unmuted power chords',
      'Bar 4 descending turnaround (F5–E5–D5–C5–B5–C5–B5–E5) lands cleanly with zero string noise',
      'Played 4 full AAAB cycles locked in the pocket at 122 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–3', note: 'Motif A repeated three times: open-E palm-muted pedal alternating with E5 (7th) and D5 (5th).' },
      { bars: 'Bar 4', note: 'Turnaround B: chromatic F5 (fret 8) launching a driving descent back to low E5.' },
    ],
  },

  'ch07-06-iron-horizon-etude': {
    summary:
      'Unite E/A barre chords, syncopated rests, natural harmonics, and AAAB phrasing in an 8-bar Chapter 7 performance etude.',
    theoryExplanation:
      'Iron Horizon puts every Chapter 7 skill into a realistic two-section rock arrangement: Bars 1–4 establish an aggressive AAAB verse riff with rests and harmonic fills, while Bars 5–8 open up into resonant full E- and A-shape barre chords before a closing power-chord run back to E.',
    mechanics: {
      frettingHand:
        'Prepare your barre grip on the final beat of Bar 3 so C major (fret 3) and D major (fret 5) land cleanly, then pivot smoothly from 6th-string G/A barres (Bar 5) to 5th-string Bm/C/D barres (Bar 6).',
      pickingHand:
        'Shift effortlessly between tight bridge-anchored downstrokes in the verse bars, open alternate strums on the syncopated barre chords, and delicate harmonic touches in Bars 2 and 6.',
    },
    practiceSteps: [
      'Divide the etude into Section A (Bars 1–4) and Section B (Bars 5–8) using Measure Loop at 90 BPM.',
      'Master the transition from Bar 4’s Em–D barre hits into Bar 5’s syncopated G and A full barre chords.',
      'Isolate Bar 7’s fast eighth-note turnaround (E5–D5–C5–B5–G5–A5) until it flows cleanly into the Bar 8 E5 resolution.',
      'Remove the section loop and run Progressive BPM Ramp from 90 → 126 BPM across all 8 bars.',
    ],
    commonMistakes: [
      {
        mistake: 'Losing tempo during the shift from power-chord riffs (Bars 1–3) to full barre chords (Bars 4–6).',
        fix: 'Loop Bars 3–5 specifically so your hand learns the exact timing of the grip change without dropping a beat.',
      },
      {
        mistake: 'Forgetting to silence the written rests in Bars 1, 3, 5, and 6.',
        fix: 'Treat every rest as an active mute—silence gives the following chord double the impact.',
      },
    ],
    checklist: [
      'Section A (Bars 1–4) balances tight mutes, clean rests, and chiming fret 7/5 harmonics',
      'Section B (Bars 5–6) rings full G, A, Bm, C, and D barre chords cleanly without buzz',
      'Complete 8-bar etude played smoothly twice through at 126 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–3', note: 'Syncopated E5–G5–A5 main hook with natural harmonics (7th/5th fret) answering in Bar 2.' },
      { bars: 'Bar 4', note: 'A-shape barre lift: C → D → Em → D setting up the chorus feel.' },
      { bars: 'Bars 5–6', note: 'Full E-shape (G, A) and A-shape (Bm, C, D) syncopated barre progression with 12th-fret harmonic fill.' },
      { bars: 'Bars 7–8', note: 'Descending power-chord turnaround locking with the bass into a bold E5 finish.' },
    ],
  },

  // ============================ CHAPTER 8 ============================
  'ch08-01-diatonic-major-triads': {
    summary:
      'Play and hear all seven diatonic chords of the G major scale (I–ii–iii–IV–V–vi–vii°–I) across movable fretboard shapes.',
    theoryExplanation:
      'Every major key produces the exact same sequence of chord qualities when you stack thirds from its scale: Major (I), minor (ii), minor (iii), Major (IV), Major (V), minor (vi), and diminished (vii°). In G major that gives G, Am, Bm, C, D, Em, and F#dim—once you know this blueprint, you can decode or write rock progressions in any major key immediately.',
    mechanics: {
      frettingHand:
        'Use clean 4-string barre grips on strings 6–3 for G, Am, and Bm, then jump smoothly to 5th-string root shapes for C, D, Em, F#dim (9-10-11), and octave G (fret 10).',
      pickingHand:
        'Let each half-note triad sustain cleanly for two full beats with balanced pick attack so you can clearly hear the bright vs. minor vs. tense diminished qualities.',
    },
    practiceSteps: [
      'Play slowly at 65 BPM and say both the chord name and Roman numeral aloud ("G is one, Am is two, Bm is three…").',
      'Loop Bars 3–4 to get comfortable with the compact F#dim voicing at frets 9–10–11 resolving up one fret to G.',
      'Listen closely to the contrast between the stable major chords (I, IV, V) and the emotional minor chords (ii, iii, vi).',
      'Bring the full ascending scale cleanly up to 96 BPM with seamless half-note connections.',
    ],
    commonMistakes: [
      {
        mistake: 'Rushing past the F#dim chord in Bar 4 or accidentally playing a regular minor shape.',
        fix: 'Visualize F#dim (9th fret A, 10th fret D, 11th fret G) as a compact diagonal stair-step pointing straight into the 10th-fret G major resolution.',
      },
      {
        mistake: 'Gaps of silence between half-note chords.',
        fix: 'Move your fingers as a pre-formed shape in mid-air rather than placing one finger at a time.',
      },
    ],
    checklist: [
      'Can recite and play I–ii–iii–IV–V–vi–vii°–I in G major without looking at the tab',
      'Every chord rings cleanly for its full two-beat half-note duration',
      'Smooth transition from F#dim (vii°) into octave G major (I) at 96 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'I (G major, fret 3) → ii (A minor, fret 5) on 6th-string roots.' },
      { bars: 'Bar 2', note: 'iii (B minor, fret 7) shifting across to IV (C major, fret 3 on A string).' },
      { bars: 'Bar 3', note: 'V (D major, fret 5) → vi (E minor, fret 7) on 5th-string roots.' },
      { bars: 'Bar 4', note: 'vii° (F# diminished, frets 9–10–11) resolving to octave I (G major, fret 10).' },
    ],
  },

  'ch08-02-e-major-rock-progressions': {
    summary:
      'Drive a classic I–V–vi–IV arena progression in E major and transpose the exact fretboard geometry up three frets to G major.',
    theoryExplanation:
      'Transposition is a guitarist’s superpower: because every fret equals one half-step, moving a chord progression to fit a singer’s range or another guitar’s key simply means preserving the same Roman-numeral relationships (here I–V–vi–IV: E–B–C#m–A in Bars 1–2, transposed up a minor third to G–D–Em–C in Bars 3–4).',
    mechanics: {
      frettingHand:
        'Notice the identical root geometry in both keys: I sits on the 6th string, V sits one string higher and two frets up on the 5th string, vi slides two frets up from V, and IV drops cleanly below I.',
      pickingHand:
        'Maintain driving, consistent eighth-note downstrokes across the middle four strings so the progression sounds like a tight arena rhythm track.',
    },
    practiceSteps: [
      'Loop Bars 1–2 at 75 BPM and lock in the E → B → C#m → A changes with steady eighth-note strumming.',
      'Loop Bars 3–4 (G → D → Em → C) and notice how the finger shapes mirror Bars 1–2—except open E and open A are now fretted barres.',
      'Practice the key-change jump from Bar 2 (open A) straight into Bar 3 (fret-3 G major barre) without missing beat 1.',
      'Ramp steadily from 75 to 110 BPM using consistent downstroke energy.',
    ],
    commonMistakes: [
      {
        mistake: 'Playing C#m (Bar 2) as C# major by forgetting the minor 3rd on the B string.',
        fix: 'Remember that vi is always minor in a major key—verify your middle finger frets the 5th fret on the B string for C#m and 8th fret for Em.',
      },
      {
        mistake: 'Strumming slows down right before each chord change.',
        fix: 'Keep your right wrist moving at a constant metronomic speed and lift the fretting hand on the final "&" eighth note to arrive on beat 1 on time.',
      },
    ],
    checklist: [
      'Both E major (E–B–C#m–A) and G major (G–D–Em–C) progressions ring clearly with driving eighth notes',
      'Clean jump from Bar 2 (A) into the transposed Bar 3 (G barre) with zero timing stutter',
      'Consistent downstroke tone and energy at 110 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'Key of E major: I (E) → V (B) → vi (C#m) → IV (A).' },
      { bars: 'Bars 3–4', note: 'Same I–V–vi–IV pattern transposed up 3 semitones to G major: G → D → Em → C.' },
    ],
  },

  'ch08-03-flat-seven-rock-riff': {
    summary:
      'Add unmistakable hard-rock attitude to major keys using the borrowed bVII Mixolydian cadence (I–bVII–IV–I).',
    theoryExplanation:
      'Strict major keys have a bright, polite leading tone (vii°), which can sound too classical for heavy rock. Borrowing the major chord built a whole step below the root—the bVII chord from the Mixolydian mode (D5 in the key of E, or G5 in the key of A)—creates the roaring anthem cadence heard across decades of classic hard rock and arena metal.',
    mechanics: {
      frettingHand:
        'Keep your power-chord shape compact as you leap from open E5 up to D5 (fret 5 A string) and down to A5, then shift smoothly up to A5 (fret 5 E string) and G5 (fret 3 E string) in Bar 3.',
      pickingHand:
        'Contrast authoritative, unmuted downstroke chord strikes against tight, chugging palm-muted pedal tones on the low E string (Bars 1–2) and fretted 5th-fret A pedal (Bar 3).',
    },
    practiceSteps: [
      'Loop Bars 1–2 at 85 BPM and listen for the punchy E5 → D5 → A5 → D5 → E5 rock hook.',
      'Loop Bar 3 alone to get comfortable palm-muting a fretted root note (5th fret low E) rather than an open string.',
      'Make sure the final Bar 4 E major chord (0-2-2-1) rings out bright and major so you hear the Mixolydian contrast clearly.',
      'Ramp from 85 to 124 BPM with aggressive, locked-in downpicking.',
    ],
    commonMistakes: [
      {
        mistake: 'Fretted pedal notes in Bar 3 sound loose or ring into the G5/D5 chords.',
        fix: 'Keep your index finger pressing fret 5 firmly during the muted pedal strokes and slide your picking palm slightly closer to the bridge.',
      },
      {
        mistake: 'Chords rush ahead of the beat after the two palm-muted chugs.',
        fix: 'Subdivide steady eighth notes with the metronome and give both muted strokes identical spacing.',
      },
    ],
    checklist: [
      'Sharp dynamic contrast between palm-muted pedals and full unmuted I–bVII–IV power chords',
      'Fretted 5th-fret A pedal in Bar 3 sounds as tight and punchy as open low E in Bars 1–2',
      'Bar 4 resolves cleanly on a ringing E major triad at 124 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'Key of E Mixolydian hook: E5 (I) → D5 (bVII) → A5 (IV) over muted low-E pedals.' },
      { bars: 'Bar 3', note: 'Modulates up to A Mixolydian: A5 (I) → G5 (bVII) → D5 (IV) over a fretted A pedal.' },
      { bars: 'Bar 4', note: 'G5 → D5 punchy quarter-note cadence resolving triumphantly into E major.' },
    ],
  },

  'ch08-04-sus-and-add9-voicings': {
    summary:
      'Weave soaring clean intros and power-ballad bridges by decorating open chords with sus2, sus4, and add9 color tones.',
    theoryExplanation:
      'A suspended chord temporarily replaces the chord’s 3rd with either the 2nd (sus2) or 4th (sus4), creating open harmonic yearning that wants to resolve back to the 3rd. An add9 chord keeps the 3rd intact while adding the 9th (same pitch class as the 2nd, one octave up) on top for shimmering width—a staple of clean metal intros.',
    mechanics: {
      frettingHand:
        'Keep your index (2nd fret G) and ring (3rd fret B) fingers anchored throughout Bars 1–2 while only your middle finger and pinky move on the high E string (0 → 2 → 3 → 2). Arch every knuckle high so adjacent open strings ring cleanly.',
      pickingHand:
        'Use relaxed alternate picking (or inside-out arpeggio picking) across strings 4–1 with an even, singing tone—avoid digging in harshly.',
    },
    practiceSteps: [
      'Switch to Studio Clean tone and set speed to 70 BPM so you can hear every single arpeggiated note ring into the next.',
      'Loop Bars 1–2 (Dsus2 → D → Dsus4 → D) focusing on keeping your anchor fingers completely stationary.',
      'Practice Bars 3–4 (Cadd9 → Asus2 → Asus4) ensuring the open G and high E strings never get choked by neighboring finger pads.',
      'Gradually bring the clean arpeggio up to 102 BPM with smooth, harp-like sustain.',
    ],
    commonMistakes: [
      {
        mistake: 'High E string is muted on Dsus2 or Cadd9 by the underside of the ring finger.',
        fix: 'Drop your thumb slightly lower behind the neck so your ring finger stands vertically on its fingertip on the 3rd fret B string.',
      },
      {
        mistake: 'Notes cut off abruptly instead of overlapping like a ringing chord.',
        fix: 'Hold all fretted notes down for the entire measure—never lift a finger until the chord actually changes.',
      },
    ],
    checklist: [
      'Every note in Dsus2, D, Dsus4, Cadd9, Asus2, and Asus4 rings out together with zero accidental muting',
      'Anchor fingers stay planted smoothly across Bars 1–2 without unnecessary lifting',
      'Even, expressive eighth-note arpeggio flow at 102 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Dsus2 (open high E) resolving up to D major (2nd fret high E).' },
      { bars: 'Bar 2', note: 'Dsus4 (3rd fret high E with pinky) resolving cleanly back to D major.' },
      { bars: 'Bar 3', note: 'Cadd9 arpeggio (3-2-0-3-3) letting the sparkling D (9th) and G ring together.' },
      { bars: 'Bar 4', note: 'Asus2 (open B string) moving cleanly into Asus4 (3rd fret B string).' },
    ],
  },

  'ch08-05-slash-chords-common-tones': {
    summary:
      'Create cinematic descending bass movement with slash-chord inversions while holding upper common tones stationary.',
    theoryExplanation:
      'A slash chord like D/F# tells you to play a D major chord with F# (its major 3rd—a first inversion) in the bass. Connecting G → D/F# → Em7 → C/E walks the lowest voice smoothly down the scale (G–F#–E) while the upper D note on the B string stays locked as a common tone, giving rock ballads and epic metal bridges emotional gravity.',
    mechanics: {
      frettingHand:
        'Keep your ring finger planted on the 3rd fret of the B string across G, D/F#, and Em7 as an immovable pivot; fret the 2nd-fret F# bass note on D/F# with your index finger (or thumb if comfortable).',
      pickingHand:
        'Emphasize the lowest bass string slightly on each quarter-note strum so the stepwise bass melody sings out clearly, then tighten up for the muted A-pedal inversion hits in Bar 3.',
    },
    practiceSteps: [
      'Loop Bars 1–2 at 75 BPM and listen strictly to the lowest notes moving G (3) → F# (2) → E (0) → E (0) → F# (2).',
      'Keep your ring finger glued to fret 3 on the B string throughout Bar 1 and the first half of Bar 2.',
      'Isolate Bar 3’s open-A pedal riff where descending dyads (7/6 → 5/5 → 4/2) outline A → Am7/G → D/F# harmony over a single bass drone.',
      'Stitch all four bars together and build cleanly to 108 BPM.',
    ],
    commonMistakes: [
      {
        mistake: 'Lifting all fingers between G and D/F#, causing a choppy pause.',
        fix: 'Leave your ring finger anchored on the 3rd fret B string—it acts as a hinge while your index and middle fingers pivot effortlessly into D/F#.',
      },
      {
        mistake: 'Open A string clashes with D/F# in Bars 1–2.',
        fix: 'Let the underside of your index finger fretting 2nd-fret low E lightly mute the 5th string.',
      },
    ],
    checklist: [
      'Stepwise bass line (G → F# → E → F# → G) projects clearly above the chord texture',
      'Ring-finger common-tone anchor stays stationary across G, D/F#, and Em7 transitions',
      'Bar 3 muted open-A pedal transitions cleanly into the Bar 4 A → D/F# → G resolution at 108 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'G → D/F# → Em7 → C/E → D/F# descending/ascending slash-chord walk.' },
      { bars: 'Bar 3', note: 'Open A string palm-muted pedal supporting descending upper chord voicings.' },
      { bars: 'Bar 4', note: 'A → D/F# → G cadence closing the phrase smoothly.' },
    ],
  },

  'ch08-06-solar-anthem-etude': {
    summary:
      'Perform an 8-bar anthem combining bVII rock hooks, crisp 16th-note pickups, and a wide half-time slash-chord breakdown.',
    theoryExplanation:
      'Solar Anthem demonstrates how dynamic contrast makes major-key metal feel huge. Bars 1–4 drive forward in standard time with E Mixolydian bVII punches and tight 16th-note bursts, then Bars 5–6 suddenly drop into spacious half-time slash chords (G → D/F# → Em → C) before building back into a triumphant full-chord E major finale.',
    mechanics: {
      frettingHand:
        'Prepare the jump from Bar 4’s E major straight into Bar 5’s G major barre and D/F# slash voicing so the half-time feel lands with instant confidence.',
      pickingHand:
        'Use crisp alternate picking (D-U-D-U) on the four-note 16th-note palm-muted bursts in Bars 2 and 6 so they stay relaxed and dead-on the grid.',
    },
    practiceSteps: [
      'Loop Bar 2 alone at 80 BPM to nail the four 16th-note palm mutes on beat 3 ("3-e-&-a") launching cleanly into D5–A5 on beat 4.',
      'Loop Bars 5–6 separately to feel the sudden spacious half-time drop on G → D/F# → Em → C followed by the Bar 6 16th-note pickup into D5.',
      'Run Bars 1–4 and Bars 5–8 separately before playing the complete 8-bar arrangement.',
      'Ramp smoothly from 80 to 116 BPM without rushing the 16th-note bursts.',
    ],
    commonMistakes: [
      {
        mistake: 'Rushing the four 16th notes in Bars 2 and 6 so beat 4 arrives early.',
        fix: 'Count "3-e-&-a-4" aloud with the metronome—the final "a" upstroke should flow straight into the beat-4 downstroke.',
      },
      {
        mistake: 'Cutting off the half-note chords in Bar 5 too early.',
        fix: 'Let G and D/F# ring for their full two beats to maximize the dramatic contrast against the tight verse.',
      },
    ],
    checklist: [
      '16th-note palm-muted bursts in Bars 2 and 6 stay locked to the metronome with D-U-D-U alternate picking',
      'Half-time slash chords (G → D/F# → Em → C) ring clearly with smooth bass movement',
      'Full 8-bar etude flows effortlessly at 116 BPM into the sustained Bar 8 E major finish',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'E–D–A Mixolydian drive with a tight 16th-note muted pickup on beat 3 of Bar 2.' },
      { bars: 'Bars 3–4', note: 'Descending C#5–B5–A5–D5 line resolving cleanly to E major.' },
      { bars: 'Bars 5–6', note: 'Half-time breakdown: G → D/F# → Em → C punctuated by a 16th-note chug into D5.' },
      { bars: 'Bars 7–8', note: 'Driving eighth-note A5–D5–B5 build resolving into a full 6-string E major whole note.' },
    ],
  },

  // ============================ CHAPTER 9 ============================
  'ch09-01-natural-minor-diatonic-chords': {
    summary:
      'Command the backbone of heavy metal harmony: natural minor power chords centered on the iconic i–bVI–bVII–i cadence.',
    theoryExplanation:
      'The natural minor scale (Aeolian mode) produces a darker diatonic chord palette: i, ii°, bIII, iv, v, bVI, and bVII. In E minor, moving from Em (i) through C (bVI) and D (bVII) back to Em (i) creates the triumphant, driving "gallop-era" metal cadence used in countless anthems, while G (bIII), Am (iv), and Bm (v) fill out the rest of the key.',
    mechanics: {
      frettingHand:
        'Use sturdy three-note power chords (root–fifth–octave) across frets 0–7, shifting cleanly between 6th-string roots (E5, G5) and 5th-string roots (A5, B5, C5, D5).',
      pickingHand:
        'Strike cleanly across the bottom three strings of each chord with firm quarter-note downstrokes, listening to how each scale degree pulls toward or away from home (E5).',
    },
    practiceSteps: [
      'Play slowly at 75 BPM and call out each Roman numeral aloud: Bars 1–2 (i → bVI → bVII → i), Bar 3 (i → bIII → iv → v), Bar 4 (bVI → bVII → i).',
      'Notice how shifting between G5 (3rd fret E string) and A5 (open A string) in Bar 3 keeps your hand in one compact zone.',
      'Try soloing the Electric Bass track briefly, then bring Rhythm Guitar back in to hear how tightly the root notes lock.',
      'Bring the exercise smoothly up to 104 BPM with full, resonant chord sustain.',
    ],
    commonMistakes: [
      {
        mistake: 'Accidentally hitting the open low E string on C5, D5, A5, or B5.',
        fix: 'Mute the 6th string gently with the tip of your index finger on every 5th-string power chord.',
      },
      {
        mistake: 'Dragging the jump from E5 (open) to C5 (fret 3 A string).',
        fix: 'Keep your index finger hovering near fret 2–3 during open E5 so it drops straight onto C5 on beat 3.',
      },
    ],
    checklist: [
      'Can identify and play i, bIII, iv, v, bVI, and bVII in E minor on command',
      'Clean 6th-string muting on all A-string power chords (A5, B5, C5, D5)',
      'Played smoothly with even quarter-note tone at 104 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'Core metal cadence: E5 (i) → C5 (bVI) → D5 (bVII) → E5 (i).' },
      { bars: 'Bar 3', note: 'Ascending natural minor degrees: E5 (i) → G5 (bIII) → A5 (iv) → B5 (v).' },
      { bars: 'Bar 4', note: 'Classic C5 (bVI) → D5 (bVII) → E5 (i) closing resolution.' },
    ],
  },

  'ch09-02-transposing-minor-riffs': {
    summary:
      'Execute a palm-muted single-note and power-chord minor riff in A minor, then transpose it down a whole step to G minor.',
    theoryExplanation:
      'Open-string E-minor riffs are easy to play but impossible to move into another key without rethinking the fingerings. By building a minor riff off a fretted 6th-string root (A at fret 5 in Bars 1–2), you can slide the exact same box down two frets to G (fret 3 in Bars 3–4)—or anywhere else on the fretboard—for instant key transposition.',
    mechanics: {
      frettingHand:
        'Anchor your index finger on the root fret (fret 5 in A minor, fret 3 in G minor) and assign one finger per fret so your pinky handles the b3 (fret 8 / fret 6) and your ring finger grabs the 4th (fret 7 / fret 5 on the A string).',
      pickingHand:
        'Maintain tight palm muting on the fretted low-string pedal notes while lifting slightly on the unmuted scale tones and power-chord stabs.',
    },
    practiceSteps: [
      'Loop Bars 1–2 (A minor) at 85 BPM until the pinky reach to fret 8 on the low E and A strings feels effortless.',
      'Loop Bars 3–4 (G minor) at 85 BPM—notice the wider fret spacing down at frets 1–6 requires slightly lower thumb placement.',
      'Practice the pivot in Bar 4 where G minor climbs onto C5 (fret 3 A) and D5 (fret 5 A) before snapping back to G5.',
      'Play all four bars seamlessly and ramp from 85 to 120 BPM.',
    ],
    commonMistakes: [
      {
        mistake: 'Reaching for the b3 (fret 8 or 6) with the ring finger instead of the pinky, causing hand strain.',
        fix: 'Commit to the pinky for all 3-fret stretches—it keeps your index finger anchored over the root and makes fast riffs far cleaner.',
      },
      {
        mistake: 'Fretted palm mutes sound duller than open-string chugs.',
        fix: 'Shift your picking palm slightly closer to the bridge saddle when muting fretted notes to keep the pitch clear and punchy.',
      },
    ],
    checklist: [
      'Index stays anchored on fret 5 (A minor) and fret 3 (G minor) while pinky cleanly frets the b3 and b5/4th tones',
      'Clean contrast between muted root pedal strokes and unmuted melodic/chord accents',
      'Seamless transposition from A minor (Bars 1–2) to G minor (Bars 3–4) at 120 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'A minor riff at fret 5 using A–C–D–Eb/D melody over muted A pedal, answered by G5–A5–F5–G5–A5.' },
      { bars: 'Bars 3–4', note: 'Transposed down 2 frets to G minor (fret 3) with F5–G5 and C5–D5–G5 turnaround.' },
    ],
  },

  'ch09-03-borrowed-major-v-iv-i': {
    summary:
      'Break out of strict natural minor using harmonic-minor major V (B), Dorian major IV (A), and a dramatic Picardy major I (E).',
    theoryExplanation:
      'Modal interchange borrows chords from parallel modes sharing the same root. In E minor, swapping the natural minor v (Bm) for a major V (B major—from E harmonic minor) introduces the razor-sharp leading tone D#, which pulls intensely back to E. Borrowing a major IV (A major—from E Dorian) lifts the mood briefly, while ending on a major I (E major—the "Picardy third") delivers an unforgettable gothic/neoclassical twist.',
    mechanics: {
      frettingHand:
        'Hear and feel the major 3rd inside each borrowed chord: fret 2 on the B string for A major, fret 4 on the B string for B major (the D# leading tone!), and fret 1 on the G string for the closing E major.',
      pickingHand:
        'Strum across strings 5–2 cleanly on the A-shape major chords in Bars 1–2, then tighten into punchy palm-muted low-E eighth notes for Bar 3 before letting Bar 4 ring wide.',
    },
    practiceSteps: [
      'Play Bars 1–2 slowly at 75 BPM and listen closely to how A major (Dorian IV) brightens Em and how B major (harmonic-minor V) creates dramatic tension.',
      'Loop Bar 3 to practice jumping cleanly from muted low-E chugs straight into full A major, C major, and B major voicings.',
      'Let the Bar 4 cadence (B major → E major) ring out completely so your ear absorbs the surprise Picardy major resolution.',
      'Ramp cleanly up to 112 BPM with confident, ringing chord tone.',
    ],
    commonMistakes: [
      {
        mistake: 'Playing power chords only, which erases the major 3rd and hides the modal interchange color.',
        fix: 'Make sure the B string (for A, C, and B major) and G string (for E major) ring clearly in every chord.',
      },
      {
        mistake: 'B major mini-barre at fret 2–4 sounds choked on the B string.',
        fix: 'Press your ring finger firmly across frets 4–4–4 (D, G, B strings) right next to the 4th fret wire.',
      },
    ],
    checklist: [
      'Major 3rd sings clearly on borrowed A major (IV), B major (V), and Picardy E major (I)',
      'Tight low-E palm mutes in Bar 3 never bleed into the upper A/C/B chords',
      'Played smoothly with clear dramatic phrasing at 112 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Em (i) moving into borrowed Dorian major IV (A major).' },
      { bars: 'Bar 2', note: 'Natural minor bVI (C major) stepping down into harmonic-minor major V (B major).' },
      { bars: 'Bar 3', note: 'Driving eighth-note palm-muted E pedal linking Em, A, C, and B major.' },
      { bars: 'Bar 4', note: 'Dominant B major resolving dramatically to a Picardy E major chord.' },
    ],
  },

  'ch09-04-tritone-b5-phrygian-b2': {
    summary:
      'Master the two darkest intervals in heavy metal—the Phrygian bII (F5) and the menacing tritone bV (Bb5) over an E pedal.',
    theoryExplanation:
      'Nothing signals pure heavy metal faster than tension just a half-step above the root (bII, from the Phrygian mode: F over E) and the tritone six semitones above the root (bV: Bb over E, historically nicknamed the "devil’s interval"). Alternating these two dissonant power chords against a relentless palm-muted E pedal builds instant thrash and doom menace.',
    mechanics: {
      frettingHand:
        'Keep your index finger hovering cleanly over fret 1 for instant F5 snaps, and pivot quickly up to fret 6 (Bb5) and fret 5 (A5) using a single relaxed forearm shift rather than stretching blindly.',
      pickingHand:
        'Use fierce, uniform downstrokes across the whole riff—tight bridge palm mutes on every single open low-E stroke, exploding into unmuted downstrokes on the bII and bV power chords.',
    },
    practiceSteps: [
      'Start at 90 BPM and loop Bar 1 to practice the wide fret-1 (F5) → fret-6 (Bb5) → fret-5 (A5) leap accurately.',
      'Loop Bar 3 where every offbeat chord alternates with a single palm-muted open E (Bb5 → A5 → G5 → F5) to build crisp left/right sync.',
      'Drill Bar 4’s aggressive descending run (F5–Bb5–A5–G5–F5–E5) slowly until every shift lands squarely behind the fret wire.',
      'Use Progressive BPM Ramp from 90 → 132 BPM while keeping your picking wrist relaxed and snapping from the bridge.',
    ],
    commonMistakes: [
      {
        mistake: 'Overshooting fret 6 (Bb5) when leaping up from fret 1 (F5).',
        fix: 'Spot the 5th-fret dot marker with your eyes before moving—aim your index finger one fret past the dot so Bb5 lands dead-on every time.',
      },
      {
        mistake: 'Open E pedal bleeds into the F5 chord at fret 1, creating muddy rumble.',
        fix: 'Keep your picking palm glued to the bridge during every 0.6 stroke and lift just long enough for the 2-string power chord to bark.',
      },
    ],
    checklist: [
      'Accurate, buzz-free leaps between fret 1 (F5), fret 3 (G5), fret 5 (A5), and fret 6 (Bb5)',
      'Every open low-E pedal stroke is sharply palm-muted against aggressive unmuted chords',
      'Locked all-downstroke execution across all 4 bars at 132 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Phrygian bII (F5) followed by tritone bV (Bb5 → A5) crunch over open-E chugs.' },
      { bars: 'Bar 2', note: 'Lower-position Phrygian hook (F5 → G5 → F5) tightening the groove.' },
      { bars: 'Bars 3–4', note: 'Syncopated tritone-to-Phrygian descent (Bb5–A5–G5–F5) slamming home into E5.' },
    ],
  },

  'ch09-05-sixteenth-gallops-extended-power': {
    summary:
      'Build effortless wrist stamina on classic metal 16th-note gallops paired with heavy inverted (low-5th) power chords.',
    theoryExplanation:
      'The signature metal "gallop" rhythm combines one eighth note with two sixteenth notes inside a single beat ("1 - & a", counted da-da-da). Paired with extended inverted power chords—adding the 5th below the root on the 6th string (e.g., 3-3-5 for C5/G or 5-5-7 for D5/A)—you get a huge, chest-thumping wall of rhythm guitar.',
    mechanics: {
      frettingHand:
        'Flatten your index finger across strings 6 and 5 at fret 3 (3-3-5) and fret 5 (5-5-7) for instant inverted power chords, then lift cleanly to open low E for the gallops.',
      pickingHand:
        'Pick every gallop with a relaxed wrist motion: Down (eighth) – Down – Up (two sixteenths). Never stiffen your elbow; keep the pick tip shallow against the wound 6th string.',
    },
    practiceSteps: [
      'At 90 BPM, loop only Beat 1 and Beat 2 of Bar 1 (pure open-E gallops) until your Down – Down-Up wrist rhythm feels completely loose and automatic.',
      'Practice placing the inverted power chords (3-3-5 and 5-5-7) on beats 3 and 4 of Bar 1 while immediately dropping back into the two 16th-note mutes.',
      'Loop Bar 2 to smooth out the higher A-string power-chord stabs (E5–D5–C5–B5) between gallops.',
      'Use Ramp to Target (95 → 136 BPM) in +5 BPM increments, stopping to shake out your wrist if any forearm tension creeps in.',
    ],
    commonMistakes: [
      {
        mistake: 'Playing the gallop as uneven triplets instead of crisp eighth + two sixteenths.',
        fix: 'Turn on the Metronome and mentally hear "1 (wait) & a 2"—the two fast strokes happen right at the back half of each beat.',
      },
      {
        mistake: 'Tension builds in the bicep/elbow above 120 BPM.',
        fix: 'Shrink your pick stroke to 3–4 mm and drive the Down–Down-Up burst strictly from a loose rotational wrist flick.',
      },
    ],
    checklist: [
      'Clean, crisp Down–Down-Up gallop rhythm with zero triplet drift',
      'Inverted power chords (3-3-5 and 5-5-7) ring thick and punchy on beats 3–4',
      'Relaxed wrist endurance through all 4 bars at 136 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Open-E gallops launching into thick inverted C5/G (3-3-5) and D5/A (5-5-7) power chords.' },
      { bars: 'Bar 2', note: 'Gallop-punctuated descent across E5 (7th), D5 (5th), C5 (3rd), and B5 (2nd).' },
      { bars: 'Bars 3–4', note: 'Phrygian F5–G5 gallop climb closing with a crisp D5–C5–B5–E5 break.' },
    ],
  },

  'ch09-06-obsidian-pulse-etude': {
    summary:
      'Bring together every Chapter 9 weapon—gallops, Phrygian bII, tritone bV, and harmonic-minor major V—in an 8-bar metal showcase.',
    theoryExplanation:
      'Obsidian Pulse weaves all four dark harmonic colors of Chapter 9 into a relentless thrash/traditional-metal etude: Bars 1–2 pit Phrygian F5 and tritone Bb5 against 16th-note gallops, Bars 3–4 descend through E natural minor into a harmonic-minor B major turn, and Bars 5–8 build through C–D–E power grooves and a tense B major dominant pedal into a final E5 impact.',
    mechanics: {
      frettingHand:
        'Keep shifts economical between open-E gallops and frets 1, 3, 5, and 6 (Bars 1–2), then reposition smoothly to frets 2–7 for the mid-neck chord work in Bars 3–7.',
      pickingHand:
        'Maintain tight Down–Down-Up gallop precision in Bars 1–3, then shift smoothly into driving straight eighth-note downstrokes for the heavy chorus lift in Bars 5–7.',
    },
    practiceSteps: [
      'Set a Measure Loop on Bars 1–2 at 95 BPM to lock the gallop-to-F5/Bb5/A5 jumps before touching the second half.',
      'Loop Bars 3–4 to nail the rapid turnaround into B major (2-4-4-4) on beat 3 of Bar 4.',
      'Loop Bars 5–8 to master the B-string/A-string fretted palm-muted pedal on B (fret 2) in Bar 7 before the final E5 whole note.',
      'Stitch all 8 bars together and ramp from 95 → 134 BPM with Ramp to Target.',
    ],
    commonMistakes: [
      {
        mistake: 'Rushing out of the Bar 1–3 gallops into the straight eighth notes of Bar 4.',
        fix: 'Keep tapping your foot strictly on quarter notes—your foot never changes speed even when the subdivision shifts from gallops to eighths.',
      },
      {
        mistake: 'Missing the D# major 3rd inside the B major chord in Bars 4 and 7.',
        fix: 'Use a solid ring-finger mini-barre across frets 4-4-4 so the harmonic-minor tension cuts cleanly through the mix.',
      },
    ],
    checklist: [
      'Gallops in Bars 1–3 stay even and relaxed during wide jumps to F5 (1), Bb5 (6), and E5 (7)',
      'Smooth gear shift from gallops into straight eighth-note drive in Bars 4–7',
      'Complete 8-bar etude executed cleanly at 134 BPM with authoritative B major → E5 resolution',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'Phrygian (F5–G5–F5) and tritone (Bb5–A5–G5–F5) gallop assault.' },
      { bars: 'Bars 3–4', note: 'High E5–D5–C5 gallop descent resolving through B5–C5–D5–C5 into harmonic-minor B major.' },
      { bars: 'Bars 5–6', note: 'Heavy C5–D5–E5 groove answered by a chromatic Bb5–A5–G5–F5–E5–F5 hook.' },
      { bars: 'Bars 7–8', note: 'Fretted B-pedal dominant build slamming into a sustaining Bar 8 E5.' },
    ],
  },

  // ============================ CHAPTER 10 ============================
  'ch10-01-sixteenth-offbeat-accents': {
    summary:
      'Gain surgical right-hand precision by firing accented power chords on the "e" and "a" 16th-note offbeats over muted pulses.',
    theoryExplanation:
      'Every quarter-note beat splits into four sixteenth notes counted "1 - e - & - a". Most guitarists only feel the strong downbeat ("1") and "&", leaving the weaker upstroke subdivisions ("e" and "a") sloppy. Deliberately placing unmuted power-chord stabs on "e" and "a" unlocks tight modern metal, funk-rock, and progressive syncopation.',
    mechanics: {
      frettingHand:
        'Keep your power-chord fingers hovering millimeters above frets 0, 3, 5, and 7 so each offbeat stab drops onto the strings right at the exact 16th-note subdivision.',
      pickingHand:
        'Commit to strict D-U-D-U alternate picking on every four-note group—every downbeat ("1") and "&" is a Downstroke, while every "e" and "a" accent is a crisp Upstroke.',
    },
    practiceSteps: [
      'Enable the Metronome at 65 BPM and count "1-e-&-a, 2-e-&-a" aloud while playing Bar 1 slowly.',
      'Focus intently on the upstroke accents: Bar 1 hits on 1-e (E5), 2-& (G5), 3-e (A5), and 4-a (G5).',
      'Loop Bar 2 separately—notice how the accents weave rapidly across A-string power chords (D5–E5–D5–C5–B5).',
      'Ramp slowly from 70 → 100 BPM; prioritize razor-sharp subdivision accuracy over raw speed.',
    ],
    commonMistakes: [
      {
        mistake: 'Breaking alternate picking to hit the "e" or "a" chords with a downstroke.',
        fix: 'Lock your right hand into an unbreakable D-U-D-U motor—when "e" and "a" are always upstrokes, your timing automatically snaps to the grid.',
      },
      {
        mistake: 'Upstroke power chords sound thinner than muted downstrokes.',
        fix: 'Slightly lift your palm on the accented upstroke and sweep cleanly across both strings of the power chord.',
      },
    ],
    checklist: [
      'Strict D-U-D-U alternate picking maintained across every 16th-note group',
      'Accented "e" and "a" power-chord upstrokes pop cleanly above the quiet muted pulses',
      'Played all 4 bars cleanly synchronized with the metronome at 100 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Offbeat accent map: 1-e (E5), 2-& (G5), 3-e (A5), 4-a (G5).' },
      { bars: 'Bar 2', note: 'Syncopated A-string chord weave (D5–E5–D5–C5–B5) riding continuous 16th pulses.' },
      { bars: 'Bars 3–4', note: 'Faster alternating E5–G5–A5–E5–D5–C5 syncopations closing on a tight B5–C5–E5 stop.' },
    ],
  },

  'ch10-02-downpicked-sixteenths-thrash': {
    summary:
      'Build relentless thrash-metal downpicking precision and endurance across tight 4-note 16th-note bursts and chord accents.',
    theoryExplanation:
      'All-downstroke picking produces a heavier, more uniform low-mid punch than alternate picking because every attack strikes the string from the exact same angle and weight. Grouping bursts of four fast downpicked 16ths followed by two eighth-note power chords gives your wrist micro-recovery windows so you can sustain ferocious thrash tempos cleanly.',
    mechanics: {
      frettingHand:
        'Keep your hand positioned cleanly at fret 5–8 in Bars 1–2 so the D5–E5–F5–C5–B5 chord hits require minimal shifting, then slide down to frets 1–6 for Bar 4’s chromatic descent.',
      pickingHand:
        'Tilt the pick edge ~15–20° toward the neck so it slices smoothly off the wound low E string rather than snagging flat. Keep strokes compact (3–4 mm) driven purely from the wrist.',
    },
    practiceSteps: [
      'Start at 80 BPM (never force speed early) and check that all four 16th-note downstrokes on beats 1 and 3 sound completely identical in volume and spacing.',
      'Use the eighth-note power chords on beats 2 and 4 as brief wrist-relaxation moments—consciously release grip tension during those chords.',
      'Loop Bars 1–2 for 60 seconds straight at 90 BPM to build clean aerobic picking endurance.',
      'Step up via Ramp to Target (+5 BPM steps) toward 116 BPM only when the 16ths stay 100% locked and tension-free.',
    ],
    commonMistakes: [
      {
        mistake: 'Pick catches on the low E string during the 4-note burst, causing a stumble.',
        fix: 'Increase pick slant slightly (~20°) and choke up so only 2–3 mm of the pick tip contacts the string.',
      },
      {
        mistake: 'Forearm burns up after two bars.',
        fix: 'Drop the tempo 15 BPM immediately and lighten your grip on the pick—death-gripping the pick is the #1 cause of downpicking fatigue.',
      },
    ],
    checklist: [
      'All four 16th-note downstrokes in every burst sound identical in attack and spacing',
      'Wrist remains loose and relaxed with minimal pick travel across all 4 bars',
      'Clean chromatic Bb5–A5–G5–F5–E5 Bar 4 finale at 116 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'Four-16th muted thrash bursts answering D5–E5, F5–E5, D5–C5, and B5–C5.' },
      { bars: 'Bar 3', note: 'Wide leap from E5–D5 down to low G5–A5 while maintaining unbroken 16th bursts.' },
      { bars: 'Bar 4', note: 'Heavy all-downstroke chromatic descent (Bb5–A5–G5–F5) into twin E5 hits.' },
    ],
  },

  'ch10-03-caged-d-g-c-barre-shapes': {
    summary:
      'Map a single G major chord across the entire fretboard by connecting E-, D-, C-, A-, and G-form CAGED barre shapes.',
    theoryExplanation:
      'Every major chord can be played in five interlocking neck positions named after the five open chord shapes—C, A, G, E, and D. Most rock guitarists only know E-form and A-form barres; learning the D-form (fret 5), C-form (fret 7–10), and compact top-4-string G-form (fret 12–15) lets you layer shimmering upper-register rhythm parts that never clash with a second guitarist.',
    mechanics: {
      frettingHand:
        'For the D-form (5-7-8-7), use index on the 4th-string root; for C-form (10-9-7-8-7), barre strings 3–1 at fret 7 with your index while pinky/ring/middle form a C shape above; for G-form partial (12-12-12-15), mini-barre fret 12 and stretch pinky to fret 15.',
      pickingHand:
        'Target only the exact strings in each voicing (strings 4–1 on D-form and G-form, strings 5–1 on C-form) so every inversion sounds clean and studio-ready.',
    },
    practiceSteps: [
      'Play slowly at 65 BPM with a clean tone and listen to how every single shape produces the exact same G major harmony in a higher timbre.',
      'Loop Bar 1–2 to drill the shift from E-form (fret 3) → D-form (fret 5) → C-form (fret 7–10) → A-form (fret 10).',
      'Isolate the Bar 3 upper G-form partial (12-12-12-15) moving back into C-form (10-9-7-8) until your pinky lands cleanly on fret 15.',
      'Run the complete ascending-and-descending neck tour smoothly at 96 BPM.',
    ],
    commonMistakes: [
      {
        mistake: 'Trying to play all six strings on the C-form or G-form barre, causing impossible stretches.',
        fix: 'Real studio players use 4- and 5-string partial shapes (as tabbed here)—they sound cleaner and sit far better in a dense band mix.',
      },
      {
        mistake: 'Losing track of where the G root note sits inside each new shape.',
        fix: 'Locate the G root in each position: E-form (3rd fret 6th), D-form (5th fret 4th), C-form (10th fret 5th), A-form (10th fret 5th), G-form (12th fret 3rd & 15th fret 1st).',
      },
    ],
    checklist: [
      'All five CAGED G-major shapes ring cleanly with zero muffled or buzzing strings',
      'Can identify the G root note location inside D-form, C-form, and G-form voicings',
      'Smooth ascending and descending neck sweep across frets 3–15 at 96 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'E-form full barre (fret 3) shifting cleanly up to D-form (frets 5–8 on strings 4–1).' },
      { bars: 'Bar 2', note: 'C-form barre (frets 10–7) pivoting on the 10th-fret A-string root into A-form (fret 10).' },
      { bars: 'Bar 3', note: 'High G-form partial (12-12-12-15) descending back to C-form.' },
      { bars: 'Bar 4', note: 'D-form (fret 5) returning home to E-form (fret 3).' },
    ],
  },

  'ch10-04-pinch-harmonics-in-riffs': {
    summary:
      'Make single-note metal accents scream with bridge-pickup pinch harmonics and wide vibrato woven into tight palm-muted riffs.',
    theoryExplanation:
      'A pinch (artificial) harmonic is produced with your picking hand alone: the edge of your picking thumb brushes the string a split-second after the pick strikes, canceling the fundamental tone and exciting a piercing upper overtone. Different spots along the string between the neck and bridge pickups yield different harmonic pitches ("sweet spots"), turning simple 3rd- and 5th-fret notes into signature metal squeals.',
    mechanics: {
      frettingHand:
        'Press the target fret (3, 5, or 7) solidly and immediately apply controlled wide vibrato right as the harmonic rings to sustain the squeal dramatically.',
      pickingHand:
        'Choke up near the very tip of your pick so only ~2 mm protrudes; twist your wrist slightly so the flesh on the side of your thumb kisses the string instantaneously after the downstroke.',
    },
    practiceSteps: [
      'Select your guitar’s bridge pickup with strong overdrive (or try OpenTab’s Rock Cabinet tone preset) and experiment on fret 3 of the low E string to map out your guitar’s loudest harmonic sweet spot.',
      'Loop Bar 1 at 85 BPM, snapping cleanly from palm-muted low E into screaming pinch harmonics on fret 3 and fret 5.',
      'Loop Bar 3 to practice hitting pinch harmonics across three different strings (5th fret A, 7th fret A, 5th fret D) without losing your sweet spot.',
      'Ramp smoothly up to 124 BPM while keeping the palm-muted low-E chugs dead tight between squeals.',
    ],
    commonMistakes: [
      {
        mistake: 'Thumb chokes the string dead instead of producing a squeal.',
        fix: 'Your thumb must barely graze the string and bounce away immediately—never rest your thumb on the string after picking.',
      },
      {
        mistake: 'Pinch harmonics work on fret 5 but vanish on fret 3.',
        fix: 'Because the string’s active length changes with each fret, shift your picking position 1–2 cm forward or back along the pickups to find the harmonic node for that specific fret.',
      },
    ],
    checklist: [
      'Pinch harmonics speak consistently on frets 3, 5, and 7 across strings 6, 5, and 4',
      'Controlled vibrato adds expressive sustain immediately after each squeal',
      'Tight palm-muted groove maintained seamlessly between harmonics at 124 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Low-E palm-muted pocket showcasing screaming pinch harmonics on frets 3 and 5.' },
      { bars: 'Bar 2', note: 'A-string fret-7 pinch harmonic resolving through G5–A5 into a fret-3 squeal.' },
      { bars: 'Bars 3–4', note: 'Ascending pinch-harmonic climb (5.5 → 7.5 → 5.4) into an A5–G5–F5–pinch–E5 closing hook.' },
    ],
  },

  'ch10-05-seventh-ninth-funk-metal': {
    summary:
      'Inject swaggering funk-metal attitude into heavy riffs with dominant 7#9, 9th chords, and percussive left-hand muting.',
    theoryExplanation:
      'The dominant 7#9 chord (E7#9: frets 7-6-7-8 on strings 5–2) stacks a major 3rd (G#) beneath a sharp 9th/minor 3rd (G natural), creating crunchy blues-funk tension immortalized in rock and funk-metal. Pairing E7#9 with snappy D9, A9, and B9 chord stabs and crisp left-hand silence transforms a heavy riff into an irresistible pocket groove.',
    mechanics: {
      frettingHand:
        'Grip E7#9 with middle (7th A), index (6th D), ring (7th G), and pinky (8th B). Immediately relax pressure on every written rest so each stab cuts off like a snare drum.',
      pickingHand:
        'Stay loose and bouncy in the wrist—strike the middle four strings briskly on chord stabs and drop quickly to the 6th string for the tight twin 16th-note palm mutes.',
    },
    practiceSteps: [
      'Start at 80 BPM and practice grabbing E7#9 (7-6-7-8) and D9 (5-4-5-5) cleanly from scratch until your fingers land simultaneously.',
      'Loop Bar 1 to lock the swaggering stab → rest → twin 16th-note chug → stab pocket.',
      'Isolate Bar 2’s high A9 (5-4-5-5 on strings 4–1) → B9 (7-6-7-7) slide so your ring-finger mini-barre glides smoothly.',
      'Ramp from 80 to 114 BPM while keeping the rests razor-sharp and groovy.',
    ],
    commonMistakes: [
      {
        mistake: 'Chords ring through the rests, turning a funky groove into muddy noise.',
        fix: 'Treat the moment you release fretting pressure as part of the rhythm—snap your fingers flat against the strings on every rest.',
      },
      {
        mistake: 'Pinky misses the 8th fret B string on E7#9.',
        fix: 'Curve your pinky slightly and bring your elbow slightly closer to your ribcage so all four fingers arch comfortably.',
      },
    ],
    checklist: [
      'E7#9 (7-6-7-8), D9, A9, and B9 voicings sound crisp with zero string buzz',
      'Left-hand release muting makes every eighth-note rest razor sharp',
      'Locked funk-metal groove with smooth twin 16th-note pickups at 114 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'E7#9 stab → twin 16th low-E pickup → E7#9 → D9 → E7#9 call-and-response.' },
      { bars: 'Bar 2', note: 'Offbeat E7#9 answer followed by bright top-4-string A9 and B9 stabs.' },
      { bars: 'Bars 3–4', note: 'E7#9–D9–E7#9 hook into bold B7 → A7 → E7#9 turnaround.' },
    ],
  },

  'ch10-06-voltage-drive-etude': {
    summary:
      'Master asymmetrical progressive metal meters by navigating 7/8 (2+2+3), 5/4 (3+2), and 4/4 in one driving Chapter 10 etude.',
    theoryExplanation:
      'Odd meters sound intimidating only when you count every individual eighth note to 7 or 10. Progressive metal musicians group odd bars into simple 2- and 3-note feels: hear Bars 1–4 (7/8) as "ONE-two, ONE-two, ONE-two-three" (2+2+3), and Bars 5–6 (5/4) as a heavy three-beat push plus a two-beat tail (3+2) before exploding back into familiar 4/4.',
    mechanics: {
      frettingHand:
        'Stay poised across frets 0–7 for quick power-chord shifts, pinch harmonics on the final beat of Bars 1 and 5, and clean E7#9 / D9 stabs in Bar 4.',
      pickingHand:
        'Anchor your internal feel to the grouped accents—downstrokes drive the 7/8 and 5/4 riffs, switching cleanly to D-U-D-U alternate picking for the 16th-note bursts in Bar 7.',
    },
    practiceSteps: [
      'Loop Bars 1–4 (7/8 section) at 85 BPM and tap/count "1-2, 1-2, 1-2-3" aloud until the truncated final beat feels natural instead of rushed.',
      'Loop Bars 5–6 (5/4 section) separately, feeling the long 10-eighth-note phrase (1-2-3-4-5) descend from E5/F5 down to low E5.',
      'Loop Bars 7–8 (4/4 section) to nail the switch back into straight 16th-note bursts and the E7#9 → E5 resolution.',
      'Connect all 8 bars and ramp smoothly from 85 → 126 BPM while keeping meter transitions seamless.',
    ],
    commonMistakes: [
      {
        mistake: 'Adding an accidental extra eighth note at the end of 7/8 bars (turning them into 4/4).',
        fix: 'Listen closely to the companion bass line and feel beat 1 arriving one eighth note "early" right after the 3-note tail.',
      },
      {
        mistake: 'Stumbling on the meter change from Bar 4 (7/8) into Bar 5 (5/4).',
        fix: 'Loop Bars 4–5 directly so you hear how the Bar 4 E5 chord launches immediately into the Bar 5 low-E pedal.',
      },
    ],
    checklist: [
      '7/8 bars (1–4) groove naturally in a 2+2+3 pulse with zero hesitation on bar lines',
      '5/4 bars (5–6) maintain steady eighth-note drive through the bar-5 pinch harmonic',
      'Clean return to 4/4 16th-note bursts and E7#9 → E5 finale at 126 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–3', note: '7/8 time (2+2+3): muted E pedal alternating with E5, G5, A5, D5, C5, B5, and Bb5.' },
      { bars: 'Bar 4', note: '7/8 funk-metal turnaround: E7#9 → D9 → G5–A5–E5.' },
      { bars: 'Bars 5–6', note: '5/4 time (3+2): descending E5–D5–C5–B5 and F5–E5–D5–C5–B5–E5 riffs.' },
      { bars: 'Bars 7–8', note: 'Return to 4/4 with 16th-note bursts closing on E7#9 → E5.' },
    ],
  },

  // ============================ CHAPTER 11 ============================
  'ch11-01-double-stop-dyads-thirds-fourths': {
    summary:
      'Cut effortlessly through high-gain mixes using punchy two-note fourths and thirds (dyads) on the D and G strings.',
    theoryExplanation:
      'Under heavy distortion, full 5- and 6-string chords generate competing overtones that can turn muddy. Two-note dyads—especially inverted power chords (perfect fourths barred at the same fret on the D and G strings, like 5-5, 7-7, and 9-9) and crisp thirds (7-5, 5-4)—deliver razor-sharp midrange clarity and classic heavy rock bark.',
    mechanics: {
      frettingHand:
        'Roll your index or ring finger into a clean mini-barre across the D and G strings for same-fret fourths, and use index + ring for the thirds in Bar 2. Let unused fingertips lightly mute the B and high E strings.',
      pickingHand:
        'Mute the open A pedal (Bars 1–2) and open E pedal (Bar 3) tightly at the bridge, then snap cleanly across just the D and G strings on each dyad hit.',
    },
    practiceSteps: [
      'Loop Bar 1 at 80 BPM focusing on crisp jumps from the muted open A string to the 5th-, 7th-, and 9th-fret D/G fourths.',
      'Loop Bar 2 separately to nail the switching between minor thirds (7.4/5.3), major thirds (5.4/4.3), and fourths (7.4/7.3, 5.4/5.3).',
      'Pay special attention to Bar 3’s wider string skip from the open low E string up to the D and G strings.',
      'Ramp cleanly from 80 to 116 BPM with zero unwanted open B or high E string noise.',
    ],
    commonMistakes: [
      {
        mistake: 'Hitting the open B string accidentally when striking D/G double stops.',
        fix: 'Let the underside of your index finger lightly drape across the B string while fretting the D and G strings.',
      },
      {
        mistake: 'Double-stop notes sound staggered instead of simultaneous.',
        fix: 'Use a firm, compact wrist snap across both strings so the two pitches speak as one unified voice.',
      },
    ],
    checklist: [
      'Every D/G dyad rings cleanly as two crisp pitches with zero adjacent string bleed',
      'Clean string-skipping accuracy from open A (Bars 1–2) and open E (Bar 3) to strings 4–3',
      'Locked, biting double-stop groove at 116 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Open-A pedal alternating with ascending inverted fourths at frets 5, 7, and 9.' },
      { bars: 'Bar 2', note: 'Harmonic color contrast: thirds (7/5, 5/4) resolving back to punchy fourths.' },
      { bars: 'Bars 3–4', note: 'String-skipping from open low E into descending fourths (9–7–5–4) closing on fret 2.' },
    ],
  },

  'ch11-02-major-minor-second-dissonance': {
    summary:
      'Generate crushing modern-metal harmonic tension using ringing minor-2nd and major-2nd dyads across adjacent strings.',
    theoryExplanation:
      'A minor 2nd (two notes one half-step apart, such as E on fret 7 of the A string + F on fret 3 of the D string) creates intense acoustic "beating" when played simultaneously through distortion. Mixing minor 2nds (4-fret spread: 7/3, 6/2, 8/4) with slightly wider major 2nds (3-fret spread: 7/4, 5/2) is a cornerstone of modern progressive, sludge, and djent riffing.',
    mechanics: {
      frettingHand:
        'Drop your thumb behind the center of the neck to open your palm comfortably for the 4-fret stretch (pinky on fret 7 A string, index on fret 3 D string). Curve your fingers so both notes ring equally without bumping each other.',
      pickingHand:
        'Strike firmly across the A and D strings together so both pitches match in volume—if one note is quieter, you lose the dissonant grinding effect.',
    },
    practiceSteps: [
      'Start slowly at 80 BPM and test the stretch shapes statically: (7.5 3.4), (7.5 4.4), (6.5 2.4), and (5.5 2.4) until both notes ring completely clear.',
      'Loop Bars 1–2 to practice gliding smoothly from muted low-E chugs straight into the dissonant dyads without collapsing the stretch.',
      'Isolate Bar 3’s higher reach to (8.5 4.4) descending smoothly back to (7.5 3.4) and (5.5 2.4).',
      'Ramp gradually from 85 to 122 BPM, keeping your fretting wrist neutral and relaxed.',
    ],
    commonMistakes: [
      {
        mistake: 'Hand hurts or index pulls flat during the 4-fret stretch (7.5 / 3.4).',
        fix: 'Raise the guitar neck slightly higher (classical angle) and drop your thumb lower on the back of the neck—your fingers will span 4 frets effortlessly.',
      },
      {
        mistake: 'One note of the dyad dominates while the dissonant half-step vanishes.',
        fix: 'Listen closely on a slow pass at 75 BPM and balance pick pressure across both the A and D strings.',
      },
    ],
    checklist: [
      'Both pitches of every minor-2nd and major-2nd dyad ring equally with unmistakable dissonant bite',
      'Comfortable, tension-free pinky-to-index 4-fret span across frets 2–8',
      'Clean contrast between tight low-E palm mutes and ringing dissonant stabs at 122 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Minor 2nd (7/3: E+F) contrasted directly against Major 2nd (7/4: E+F#) over low E.' },
      { bars: 'Bar 2', note: 'Syncopated tritone-tension dyads (6/2 and 5/2) grinding against single muted E hits.' },
      { bars: 'Bars 3–4', note: 'Peak minor-2nd tension at (8/4) stepping down cleanly into a heavy Bar 4 E5 resolution.' },
    ],
  },

  'ch11-03-eighth-note-triplets-chug': {
    summary:
      'Master rolling 8th-note metal triplets ("1-trip-let, 2-trip-let") using strict alternate picking across beats.',
    theoryExplanation:
      'An eighth-note triplet divides one quarter-note beat into three perfectly equal notes rather than two or four. Because three is an odd number, strict alternate picking flips the starting stroke on back-to-back triplets (Beat 1 = Down-Up-Down, Beat 2 = Up-Down-Up)—mastering that stroke reversal unlocks blazing triplet chug riffs.',
    mechanics: {
      frettingHand:
        'Keep your power-chord hand relaxed above frets 3, 5, 6, and 7 so the quarter-note chord impacts land squarely right after each 3-note burst, then prepare clean single-note descending triplets in Bar 4 (5–3–2, 3–2–0).',
      pickingHand:
        'Count "1-trip-let" evenly with D-U-D on single triplets, and commit to D-U-D → U-D-U on the consecutive Bar 2 and Bar 4 triplets.',
    },
    practiceSteps: [
      'Turn on the Metronome at 85 BPM and loop Bar 1, making sure the three muted low-E notes are 100% evenly spaced (not bunched up like a gallop).',
      'Loop Bar 2 separately—focus on Beat 2’s Up-Down-Up stroke reversal so the two consecutive triplets flow as one seamless six-note roll.',
      'Isolate Bar 4’s descending single-note triplet run (5–3–2, 3–2–0 on low E) before the half-note E5 finish.',
      'Ramp from 90 to 128 BPM while keeping your foot tapping steady quarter notes.',
    ],
    commonMistakes: [
      {
        mistake: 'Accidentally playing a gallop (long-short-short) instead of equal triplets.',
        fix: 'Say "tri-pl-et" or "1-and-a" with completely equal syllables per click—every note gets 1/3 of the beat.',
      },
      {
        mistake: 'Stumbling on Beat 2 of Bar 2 by restarting with a downstroke.',
        fix: 'Practice D-U-D / U-D-U slowly on one open string at 75 BPM while accenting the first note of each triplet (DOWN-up-down, UP-down-up).',
      },
    ],
    checklist: [
      'Every triplet divides the beat into three completely equal, non-galloping notes',
      'Smooth D-U-D → U-D-U alternate picking across consecutive triplets in Bars 2 and 4',
      'Clean single-note Bar 4 run locking into the E5 ending at 128 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Triplet chug → G5 (beat 2) → triplet chug → A5 (beat 4).' },
      { bars: 'Bar 2', note: 'Two consecutive muted triplets (D-U-D, U-D-U) launching into tritone Bb5 → A5.' },
      { bars: 'Bars 3–4', note: 'Mid-neck E5–D5 triplet groove closing with a descending 5–3–2 / 3–2–0 triplet fill into E5.' },
    ],
  },

  'ch11-04-twelve-eight-shuffle-and-quarter-triplets': {
    summary:
      'Feel the heavy triplet swing of 12/8 compound time (Bars 1–2) and contrast it with broad 3-against-2 quarter-note triplets in 4/4 (Bars 3–4).',
    theoryExplanation:
      'In 12/8 time, there are four large dotted-quarter beats per bar, each subdivided naturally into three eighth notes (giving a rolling blues-metal shuffle when you hold beats 1–2 and pick beat 3: "LONG-short, LONG-short"). In Bars 3–4, the meter switches to 4/4 with quarter-note triplets—fitting three equal chords across the space of two beats for a hypnotic, stretched polyrhythmic feel.',
    mechanics: {
      frettingHand:
        'Use clean two-note power chords across frets 0–7 so your focus stays 100% on the rhythmic feel shift between Bars 2 and 3.',
      pickingHand:
        'In 12/8 (Bars 1–2), let each quarter-note chord ring for two triplet eighths before snapping the muted low-E pickup on the third eighth. In Bars 3–4, strike broad, authoritative downstrokes on each quarter-note triplet.',
    },
    practiceSteps: [
      'Loop Bars 1–2 (12/8 shuffle) at 75 BPM and count "1-2-3, 4-5-6, 7-8-9, 10-11-12", striking the chord on 1 and the muted pickup on 3.',
      'Loop Bars 3–4 (4/4 quarter-note triplets) separately—mentally subdivide two eighth-note triplets ("1-trip-let 2-trip-let") and play on EVERY OTHER syllable ("1", "let", "trip").',
      'Practice the bar-line transition from Bar 2 (12/8 dotted-quarter E5) straight into Bar 3 (4/4 quarter-note triplets) without rushing.',
      'Bring the full rhythmic study cleanly up to 108 BPM.',
    ],
    commonMistakes: [
      {
        mistake: 'Playing quarter-note triplets in Bars 3–4 as "dotted-eighth + dotted-eighth + eighth" instead of three equal chords.',
        fix: 'Listen carefully to the companion bass track playing the exact 3-against-2 spacing and match its even three-note arc over beats 1–2 and beats 3–4.',
      },
      {
        mistake: 'Rushing the muted low-E pickup in 12/8 so it sounds like a straight dotted-eighth/sixteenth.',
        fix: 'Keep the rolling triplet count ("1-2-THREE, 4-5-SIX") relaxed and swinging.',
      },
    ],
    checklist: [
      '12/8 bars (1–2) swing smoothly with clear LONG-short shuffle spacing',
      '4/4 quarter-note triplets (Bars 3–4) space all three chords evenly across every two-beat span',
      'Seamless meter transition between 12/8 and 4/4 at 108 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: '12/8 blues-metal shuffle: E5–G5–A5–G5 and D5–C5–B5–E5 with muted triplet pickups.' },
      { bars: 'Bars 3–4', note: '4/4 time with broad 3-against-2 quarter-note triplets climbing E5–G5–A5–E5–D5–C5 and descending A5–G5–F5–E5.' },
    ],
  },

  'ch11-05-drop-d-power-riffs': {
    summary:
      'Tune your 6th string down a whole step to D2 to unleash blazing one-finger barred power chords and open-D hammer-on riffs.',
    theoryExplanation:
      'Lowering only the 6th string from E down to D (D–A–D–G–B–E) aligns the lowest three strings into an instant open D5 power chord (Root–5th–Octave). Any single fret barred across strings 6, 5, and 4 now produces a huge three-note power chord (fret 3 = F5, fret 5 = G5, fret 7 = A5, fret 8 = Bb5), enabling blistering chord leaps impossible in E Standard.',
    mechanics: {
      frettingHand:
        'Lay your index finger cleanly across strings 6–5–4 for fret 1, 3, and 5 chords, and use ring/pinky or quick index slides for frets 7 and 8. On Bar 3’s hammer-ons (0h3 and 5h7), snap the fretting finger down like a tiny hammer right behind the fret wire.',
      pickingHand:
        'Drive all power-chord hits across the bottom three strings with punchy downstrokes, keeping the slightly looser low-D string tightly palm-muted on pedal strokes so it never goes sharp.',
    },
    practiceSteps: [
      'Use OpenTab’s built-in Chromatic Tuner (Tools → Tuner → Drop D preset) to tune your 6th string cleanly down to D2 before practicing.',
      'Loop Bar 1–2 at 90 BPM to enjoy how effortlessly one-finger barred chords leap across 0–3–5–7–8.',
      'Loop Bar 3 separately to drill crisp, loud hammer-ons (0h3 and 5h7 on the low D string) that match your picked note volume.',
      'Ramp from 90 to 132 BPM while keeping pick pressure controlled on the lower-tension 6th string.',
    ],
    commonMistakes: [
      {
        mistake: 'Pressing too hard on the looser low D string, bending chords slightly sharp.',
        fix: 'Use a lighter touch on the 6th string than you would in E Standard—just enough pressure for clean fret contact.',
      },
      {
        mistake: 'Bar 3 hammer-ons sound weak or quiet compared to picked notes.',
        fix: 'Snap the hammer-on finger sharply from 1–2 cm above the string directly behind the fret wire.',
      },
    ],
    checklist: [
      '6th string accurately tuned to D2 with clean, in-tune one-finger barred power chords',
      'Bar 3 low-D hammer-ons (0h3, 5h7) ring out with full volume and rhythmic precision',
      'Tight, aggressive Drop D groove locked across all 4 bars at 132 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: 'Open D5 → F5 (3) → G5 (5) → F5 (3) → D5 one-finger power-chord groove.' },
      { bars: 'Bar 2', note: 'Fast upper-neck chord run: A5 (7) → Bb5 (8) → A5 (7) → G5 (5) → F5 (3).' },
      { bars: 'Bars 3–4', note: 'Hammer-on riff (0h3, 5h7) launching into Bb5–A5–G5–F5–Eb5–D5 closing drop.' },
    ],
  },

  'ch11-06-crimson-waltz-etude': {
    summary:
      'Explore half-step-down Eb Standard tuning inside a dark, swaying 6/8 heavy metal waltz combining power chords and midrange dyads.',
    theoryExplanation:
      'Tuning every string down a half-step (Eb–Ab–Db–Gb–Bb–Eb) lowers string tension for slinkier feel while shifting the guitar’s natural resonance into a darker, heavier midrange growl favored by countless metal legends. In 6/8 compound duple time, accent beats 1 and 4 ("ONE-2-3, FOUR-5-6") to create a brooding, hypnotic metal waltz.',
    mechanics: {
      frettingHand:
        'Play familiar E-minor shapes (sounding in Eb minor due to tuning), contrasting thick low-string power chords (Bars 1–2) with cutting fourth dyads on strings 4 and 3 (Bars 3–4).',
      pickingHand:
        'Give beat 1 and beat 4 clear downstroke weight while keeping beats 2–3 and 5–6 lightly palm-muted so the 6/8 waltz sway breathes naturally.',
    },
    practiceSteps: [
      'Loop Bars 1–4 at 85 BPM and feel the two big swaying pulses per bar ("ONE-2-3, FOUR-5-6").',
      'Focus on the clean timbre jump in Bars 3–4 from low power chords up to ringing D/G dyads (7/7 → 5/5 → 4/4 → 5/5 → 7/7) resolving onto a dotted-quarter B5.',
      'Loop Bars 5–8 to master the fretted C5 and D5 palm-muted waltz pedals in Bar 5 and the dramatic Phrygian climb in Bar 7.',
      'Perform the complete 8-bar etude smoothly at 124 BPM.',
    ],
    commonMistakes: [
      {
        mistake: 'Playing all six eighth notes at the same flat volume, losing the 6/8 waltz sway.',
        fix: 'Exaggerate the dynamic pulse: strong unmuted hits on beats 1 and 4, quiet muted chugs on 2–3 and 5–6.',
      },
      {
        mistake: 'Cutting off the dotted-quarter B5 in Bar 4 before beat 6 finishes.',
        fix: 'Count "4-5-6" while holding the dotted-quarter chord so Bar 5’s C5 enters right on the pocket.',
      },
    ],
    checklist: [
      'Distinct 6/8 waltz accent feel on beats 1 and 4 throughout all 8 bars',
      'Clean transition between low power chords and crisp D/G fourth dyads in Bars 3–4',
      'Smooth phrasing through the Bar 6–7 descending/Phrygian turnaround into the Bar 8 finish at 124 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–2', note: 'Dark Eb-Standard 6/8 main motif (i–bIII–iv–bV–iv–bIII).' },
      { bars: 'Bars 3–4', note: 'Midrange fourth dyads (7/7, 5/5, 4/4) resolving to a ringing dotted-quarter B5.' },
      { bars: 'Bars 5–6', note: 'C5 and D5 waltz pedals launching a dramatic 6-chord descent (E5–D5–C5–B5–G5–F5).' },
      { bars: 'Bars 7–8', note: 'Phrygian climb (F5–G5–A5–B5) resolving to a full dotted-half Eb5.' },
    ],
  },

  // ============================ CHAPTER 12 ============================
  'ch12-01-citadel-rhythm-breakdown': {
    summary:
      'Isolate the most demanding rhythmic transitions in the workbook: 7/8 Phrygian gallops, natural harmonics, and 4/4 turnarounds.',
    theoryExplanation:
      'Before tackling a multi-section metal showcase, pros isolate the highest-friction bars into a focused drill. Citadel fuses Chapter 9’s 16th-note gallops and Phrygian/tritone intervals with Chapter 10’s asymmetrical 7/8 meter and Chapter 7’s natural harmonics—forcing both hands to stay razor-sharp through rapid metric and technical gear shifts.',
    mechanics: {
      frettingHand:
        'Keep shifts minimal between fret 1 (F5), fret 3 (G5), and fret 6/5 (Bb5/A5), and float a light single finger right over the fret-7 (Bar 2) and fret-5 (Bar 3) D-string wires for instant harmonic chimes.',
      pickingHand:
        'Lock your wrist into Down–Down-Up gallops at the start of Bars 1, 2, and 3, snapping immediately into tight downstrokes for the odd-meter chord endings.',
    },
    practiceSteps: [
      'Loop Bars 1–2 (7/8 Phrygian gallops) at 85 BPM and count "1-e-a, 2, 3, 4, 5, 6, 7" until the 7/8 turnaround feels rock-solid.',
      'Loop Bars 3–4 (4/4 section) separately to nail the fret-5 natural harmonic on the final "&" of Bar 3 launching straight into the chromatic Bb5–A5–G5–F5 Bar 4 finish.',
      'Stitch Bars 2→3 specifically so the transition from 7/8 into 4/4 happens with zero timing hiccup.',
      'Ramp steadily from 90 → 130 BPM using Progressive BPM Ramp.',
    ],
    commonMistakes: [
      {
        mistake: 'Rushing the fret-7 natural harmonic in Bar 2 so it comes out muted.',
        fix: 'Keep your index/middle finger ready near the 7th fret wire during the F5 chord so it touches cleanly on beat 4.',
      },
      {
        mistake: 'Losing the downbeat when switching from 7/8 (Bar 2) back to 4/4 (Bar 3).',
        fix: 'Feel Bar 2’s closing G5–F5 as a tight two-step launchpad straight into Bar 3’s heavy downbeat gallop.',
      },
    ],
    checklist: [
      'Clean 7/8 Phrygian gallop phrasing across Bars 1–2 with ringing fret-7 harmonic',
      'Seamless metric switch into 4/4 gallops and fret-5 harmonic in Bar 3',
      'Aggressive, locked chromatic turnaround in Bar 4 at 130 BPM',
    ],
    measureNotes: [
      { bars: 'Bar 1', note: '7/8 Phrygian + tritone gallop (E gallop → F5–G5 → Bb5–A5).' },
      { bars: 'Bar 2', note: '7/8 gallop answered by fret-7 D-string natural harmonic and G5–F5.' },
      { bars: 'Bars 3–4', note: 'Return to 4/4 gallops (E5–D5–C5–B5 + fret-5 harmonic) slamming into a chromatic Bb5–A5–G5–F5–E5 close.' },
    ],
  },

  'ch12-02-citadel-capstone-etude': {
    summary:
      'Complete Heavy Metal Rhythm Guitar Vol. 2 with a 12-bar Drop D capstone uniting gallops, dyads, triplets, pinch harmonics, and a half-time chorus.',
    theoryExplanation:
      'Citadel of Steel is your graduation piece, structured like a real three-part heavy metal arrangement in Drop D tuning: Section A (Bars 1–4) unleashes relentless 16th-note Drop D gallops with pinch and natural harmonics; Section B (Bars 5–8) shifts gears into rolling 8th-note triplets punctuated by biting fourth dyads and dissonant 2nds; and Section C (Bars 9–12) opens into a massive half-time arena chorus.',
    mechanics: {
      frettingHand:
        'Use effortless one-finger Drop D power-chord barres across frets 0, 1, 3, 5, 7, 8, and 10, pivoting smoothly onto D/G dyads (7/7, 5/5, and dissonant 8/7) in Bars 5–6.',
      pickingHand:
        'Execute three distinct right-hand engines in one continuous take: loose Down–Down-Up gallops (Bars 1–3), strict D-U-D alternate triplets (Bars 5–7), and wide, full-arm sustained chorus strums (Bars 9–12).',
    },
    practiceSteps: [
      'Master each 4-bar section independently first using Measure Loop at 95 BPM: Section A (Bars 1–4), Section B (Bars 5–8), and Section C (Bars 9–12).',
      'Isolate the Section A → Section B seam (Bars 4–5) where the fret-5 natural harmonic transitions directly into 8th-note triplets.',
      'Isolate Bar 8’s pinch harmonic with vibrato (7.4) launching cleanly into Bar 9’s wide half-time Bb5 → C5 chorus.',
      'Connect all 12 bars and use Ramp to Target (95 → 138 BPM) to earn your Vol. 2 mastery badge!',
    ],
    commonMistakes: [
      {
        mistake: 'Trying to play all 12 bars at 138 BPM immediately and getting sloppy in the triplet bridge.',
        fix: 'Build Section B (Bars 5–8) to 138 BPM cleanly on its own first—those dyad skips and the Bar 6 descending triplet run (7–5–3) demand clean muscle memory.',
      },
      {
        mistake: 'Losing pick control on the dissonant (8.4 7.3) dyad in Bar 6.',
        fix: 'Prepare your middle finger on fret 8 (D string) and index on fret 7 (G string) right during the preceding muted low-D triplet.',
      },
    ],
    checklist: [
      'Section A (Bars 1–4): crisp Drop D gallops, fret-3 pinch harmonic, and fret-5 natural harmonic',
      'Section B (Bars 5–8): even 8th-note triplets, biting dyads (7/7, 5/5, 8/7), and fret-7 pinch vibrato',
      'Section C (Bars 9–12): massive half-time chorus (Bb5–C5–D5–F5–G5–A5–Bb5–A5–D5) played start-to-finish at 138 BPM',
    ],
    measureNotes: [
      { bars: 'Bars 1–4', note: 'Section A — Drop D Gallop Verse: 0–3–5–7–8–1 leaps with pinch (Bar 2) and natural (Bar 4) harmonics.' },
      { bars: 'Bars 5–8', note: 'Section B — Triplet & Dyad Bridge: rolling low-D triplets answering 7/7, 5/5, and dissonant 8/7 dyads into a Bar 8 pinch harmonic.' },
      { bars: 'Bars 9–12', note: 'Section C — Half-Time Chorus: soaring Bb5 → C5 → D5 → F5 progression building through G5–A5–Bb5–A5 to a final sustaining D5.' },
    ],
  },
};
