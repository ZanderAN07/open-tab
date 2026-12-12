/**
 * Generates original, CC0-1.0 public-domain sample Guitar Pro (.gp) and MusicXML (.musicxml)
 * tablature files using alphaTab's official AlphaTexImporter + Gp7Exporter, then verifies
 * every generated file round-trips cleanly through ScoreLoader.loadScoreFromBytes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as alphaTab from '@coderline/alphatab';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../public/samples');
fs.mkdirSync(outDir, { recursive: true });

function compileAlphaTexToGp(alphaTexSource) {
  const settings = new alphaTab.Settings();
  const importer = new alphaTab.importer.AlphaTexImporter();
  importer.initFromString(alphaTexSource, settings);
  const score = importer.readScore();

  const exporter = new alphaTab.exporter.Gp7Exporter();
  const bytes = exporter.export(score, settings);

  // Verify round-trip parsing through alphaTab's binary ScoreLoader
  const verified = alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes, settings);
  return { bytes, verified };
}

const K = '"Kick (hit)"';
const S = '"Snare (hit)"';
const H = '"Hi-Hat (closed)"';
const C = '"Crash high (hit)"';

const SAMPLES = [
  {
    fileName: 'emerald-drive.gp',
    tex: `
\\title "Emerald Drive"
\\subtitle "Original Drop-D Rock Practice Study"
\\artist "OpenTab Originals"
\\album "OpenTab Practice Suite"
\\copyright "CC0-1.0 Public Domain — Original composition for OpenTab"
\\tempo 124
\\track "Lead Guitar"
  \\staff {score tabs}
  \\instrument 30
  \\tuning (e4 b3 g3 d3 a2 d2)
  \\ts (4 4)
  :8 0.6{pm} 0.6{pm} 3.6{h} 5.6 0.6{pm} 0.6{pm} 5.5{sl} 7.5 |
  :8 7.4{v} 5.4 7.4{h} 8.4 7.4{p} 5.4 7.5{v} r |
  :8 0.6{pm} 0.6{pm} 3.6{h} 5.6 0.6{pm} 0.6{pm} 8.5{p} 7.5 |
  :4 10.3{b (0 4 4)} :8 10.3 8.3 :4 7.3{v} :4 r |
  :8 (0.6 0.5 0.4) 0.6{pm} 0.6{pm} (3.6 3.5) 0.6{pm} (5.6 5.5) 0.6{pm} (3.6 3.5) |
  :8 5.4{h} 7.4 5.3{h} 7.3 8.2{p} 7.2 10.2{v} r |
  :8 (8.6 8.5) 8.6{pm} (7.6 7.5) 7.6{pm} (5.6 5.5) 5.6{pm} (3.6 3.5) 0.6{pm} |
  :2 (0.6 0.5 0.4 2.3){v} :2 r |

\\track "Rhythm Guitar"
  \\staff {score tabs}
  \\instrument 29
  \\tuning (e4 b3 g3 d3 a2 d2)
  \\ts (4 4)
  :8 (0.6 0.5 0.4) 0.6{pm} 0.6{pm} (0.6 0.5 0.4) 0.6{pm} 0.6{pm} (3.6 3.5 3.4) 0.6{pm} |
  :8 (5.6 5.5 5.4) 5.6{pm} 5.6{pm} (5.6 5.5 5.4) 3.6{pm} 3.6{pm} (3.6 3.5 3.4) 0.6{pm} |
  :8 (0.6 0.5 0.4) 0.6{pm} 0.6{pm} (0.6 0.5 0.4) 0.6{pm} 0.6{pm} (8.6 8.5 8.4) 8.6{pm} |
  :4 (7.6 7.5 7.4) :4 (5.6 5.5 5.4) :2 (3.6 3.5 3.4) |
  :8 (0.6 0.5 0.4) 0.6{pm} 0.6{pm} (3.6 3.5 3.4) 0.6{pm} (5.6 5.5 5.4) 0.6{pm} (3.6 3.5 3.4) |
  :8 (5.6 5.5 5.4) 5.6{pm} (7.6 7.5 7.4) 7.6{pm} (8.6 8.5 8.4) 8.6{pm} (10.6 10.5 10.4) 0.6{pm} |
  :8 (8.6 8.5 8.4) 8.6{pm} (7.6 7.5 7.4) 7.6{pm} (5.6 5.5 5.4) 5.6{pm} (3.6 3.5 3.4) 0.6{pm} |
  :2 (0.6 0.5 0.4) :2 r |

\\track "Electric Bass"
  \\staff {score tabs}
  \\instrument 34
  \\tuning (g2 d2 a1 d1)
  \\ts (4 4)
  :8 0.4 0.4 0.4 0.4 0.4 0.4 3.4 0.4 |
  :8 5.4 5.4 5.4 5.4 3.4 3.4 3.4 0.4 |
  :8 0.4 0.4 0.4 0.4 0.4 0.4 8.4 8.4 |
  :4 7.4 :4 5.4 :2 3.4 |
  :8 0.4 0.4 0.4 3.4 0.4 5.4 0.4 3.4 |
  :8 5.4 5.4 7.4 7.4 8.4 8.4 10.4 0.4 |
  :8 8.4 8.4 7.4 7.4 5.4 5.4 3.4 0.4 |
  :2 0.4 :2 r |

\\track "Drums"
  \\staff {score}
  \\instrument percussion
  \\articulation defaults
  \\ts (4 4)
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) (${K} ${H}) (${S} ${H}) ${H} |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) ${H} (${S} ${H}) (${K} ${H}) |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) (${K} ${H}) (${S} ${H}) ${H} |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) ${H} (${S} ${H}) ${S} |
  :8 (${K} ${C}) ${H} (${S} ${H}) ${H} (${K} ${H}) (${K} ${H}) (${S} ${H}) ${H} |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) ${H} (${S} ${H}) (${K} ${H}) |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) ${H} (${S} ${H}) ${S} |
  :2 (${K} ${C}) :2 r |
`,
  },
  {
    fileName: 'midnight-arpeggio.gp',
    tex: `
\\title "Midnight Arpeggio"
\\subtitle "Original Fingerstyle Acoustic Etude in E Minor"
\\artist "OpenTab Originals"
\\album "OpenTab Practice Suite"
\\copyright "CC0-1.0 Public Domain — Original composition for OpenTab"
\\tempo 92
\\track "Acoustic Guitar"
  \\staff {score tabs}
  \\instrument 25
  \\tuning (e4 b3 g3 d3 a2 e2)
  \\ts (4 4)
  :8 0.6 2.5 2.4 0.3 0.2 0.3 2.4 2.5 |
  :8 3.5 2.4 0.3 1.2 0.1 1.2 0.3 2.4 |
  :8 3.6 2.5 0.4 0.3 3.2 0.3 0.4 2.5 |
  :8 0.4 2.3 3.2 2.1{h} 3.1 2.1{p} 3.2 2.3 |
  :8 0.6 2.5 2.4 0.3 3.2{sl} 5.2 3.2 0.3 |
  :8 3.5 2.4 0.3 1.2 3.1 1.2 0.3 2.4 |
  :8 2.5 4.4 4.3 3.2 2.1 3.2 4.3 4.4 |
  :2 (0.6 2.5 2.4 0.3 0.2 0.1){v} :2 r |

\\track "Acoustic Bass"
  \\staff {score tabs}
  \\instrument 32
  \\tuning (g2 d2 a1 e1)
  \\ts (4 4)
  :2 0.4 :2 0.4 |
  :2 3.3 :2 3.3 |
  :2 3.4 :2 3.4 |
  :2 0.2 :2 0.2 |
  :2 0.4 :2 2.4 |
  :2 3.3 :2 3.3 |
  :2 2.3 :2 2.3 |
  :2 0.4 :2 r |
`,
  },
  {
    fileName: 'velvet-groove.gp',
    tex: `
\\title "Velvet Groove"
\\subtitle "Original Clean Electric Blues-Soul Pocket"
\\artist "OpenTab Originals"
\\album "OpenTab Practice Suite"
\\copyright "CC0-1.0 Public Domain — Original composition for OpenTab"
\\tempo 104
\\track "Clean Guitar"
  \\staff {score tabs}
  \\instrument 27
  \\tuning (e4 b3 g3 d3 a2 e2)
  \\ts (4 4)
  :8 (5.6 5.4 5.3 5.2) r 5.4{h} 7.4 :8 (5.3 5.2) r 7.4{p} 5.4 |
  :8 (5.5 7.4 5.3 6.2) r 5.3{sl} 7.3 :8 5.2{v} r 7.3 5.3 |
  :8 (5.6 5.4 5.3 5.2) r 7.3{h} 9.3 :8 8.2{p} 7.2 9.3{v} r |
  :8 (7.5 7.4 7.3 7.2) r (5.5 5.4 5.3 5.2) r :4 7.4{sl} :4 5.4{v} |
  :8 5.4{h} 7.4 5.3 7.3{b (0 4 4)} :8 5.2 8.2{p} 5.2 7.3 |
  :8 5.3{h} 7.3 5.3 r :8 (5.4 5.3 5.2) r 7.4 5.4 |
  :8 (7.5 6.4 7.3 7.2) r (6.5 5.4 6.3 6.2) r :4 (5.6 5.4 5.3 5.2) :4 r |
  :2 (5.6 5.4 5.3 5.2 8.1){v} :2 r |

\\track "Fingered Bass"
  \\staff {score tabs}
  \\instrument 33
  \\tuning (g2 d2 a1 e1)
  \\ts (4 4)
  :4 5.4 :8 r 5.4 :8 7.3 5.3 7.4 5.4 |
  :4 5.3 :8 r 5.3 :8 7.2 5.2 7.3 5.3 |
  :4 5.4 :8 r 5.4 :8 7.4 8.4 9.4 7.4 |
  :4 7.3 :4 5.3 :4 3.4 :4 4.4 |
  :4 5.4 :8 r 5.4 :8 7.3 5.3 3.3 5.3 |
  :4 5.3 :8 r 5.3 :8 3.3 5.3 7.3 5.3 |
  :4 7.3 :4 6.3 :4 5.4 :4 3.4 |
  :2 5.4 :2 r |

\\track "Groove Kit"
  \\staff {score}
  \\instrument percussion
  \\articulation defaults
  \\ts (4 4)
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} ${H} (${K} ${H}) (${S} ${H}) ${H} |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) ${H} (${S} ${H}) ${H} |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} ${H} (${K} ${H}) (${S} ${H}) ${H} |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) ${H} (${S} ${H}) ${S} |
  :8 (${K} ${C}) ${H} (${S} ${H}) ${H} ${H} (${K} ${H}) (${S} ${H}) ${H} |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) ${H} (${S} ${H}) ${H} |
  :8 (${K} ${H}) ${H} (${S} ${H}) ${H} (${K} ${H}) ${H} (${S} ${H}) ${S} |
  :2 (${K} ${C}) :2 r |
`,
  },
];

for (const sample of SAMPLES) {
  const { bytes, verified } = compileAlphaTexToGp(sample.tex);
  const outPath = path.join(outDir, sample.fileName);
  fs.writeFileSync(outPath, bytes);
  console.log(
    `Generated ${sample.fileName} (${bytes.length} bytes) — "${verified.title}" by ${verified.artist}, ${verified.tracks.length} tracks, ${verified.masterBars.length} bars, ${verified.tempo} BPM`
  );
}

// Original CC0-1.0 MusicXML 6-string guitar piece verified with alphaTab ScoreLoader
const musicXml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="3.1">
  <work>
    <work-title>Autumn Etude (MusicXML)</work-title>
  </work>
  <identification>
    <creator type="composer">OpenTab Originals</creator>
    <rights>CC0-1.0 Public Domain — Original composition for OpenTab</rights>
  </identification>
  <part-list>
    <score-part id="P1">
      <part-name>Nylon Guitar</part-name>
      <score-instrument id="P1-I1">
        <instrument-name>Classical Guitar</instrument-name>
      </score-instrument>
      <midi-instrument id="P1-I1">
        <midi-channel>1</midi-channel>
        <midi-program>25</midi-program>
      </midi-instrument>
    </score-part>
  </part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>2</divisions>
        <key><fifths>0</fifths></key>
        <time><beats>4</beats><beat-type>4</beat-type></time>
        <clef><sign>TAB</sign><line>5</line></clef>
        <staff-details>
          <staff-lines>6</staff-lines>
          <staff-tuning line="1"><tuning-step>E</tuning-step><tuning-octave>2</tuning-octave></staff-tuning>
          <staff-tuning line="2"><tuning-step>A</tuning-step><tuning-octave>2</tuning-octave></staff-tuning>
          <staff-tuning line="3"><tuning-step>D</tuning-step><tuning-octave>3</tuning-octave></staff-tuning>
          <staff-tuning line="4"><tuning-step>G</tuning-step><tuning-octave>3</tuning-octave></staff-tuning>
          <staff-tuning line="5"><tuning-step>B</tuning-step><tuning-octave>3</tuning-octave></staff-tuning>
          <staff-tuning line="6"><tuning-step>E</tuning-step><tuning-octave>4</tuning-octave></staff-tuning>
        </staff-details>
      </attributes>
      <direction placement="above">
        <direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>100</per-minute></metronome></direction-type>
        <sound tempo="100"/>
      </direction>
      <note><pitch><step>A</step><octave>2</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>5</string><fret>0</fret></technical></notations></note>
      <note><pitch><step>E</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>4</string><fret>2</fret></technical></notations></note>
      <note><pitch><step>A</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>3</string><fret>2</fret></technical></notations></note>
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>2</string><fret>1</fret></technical></notations></note>
      <note><pitch><step>E</step><octave>4</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>1</string><fret>0</fret></technical></notations></note>
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>2</string><fret>1</fret></technical></notations></note>
      <note><pitch><step>A</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>3</string><fret>2</fret></technical></notations></note>
      <note><pitch><step>E</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>4</string><fret>2</fret></technical></notations></note>
    </measure>
    <measure number="2">
      <note><pitch><step>F</step><octave>2</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>6</string><fret>1</fret></technical></notations></note>
      <note><pitch><step>C</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>5</string><fret>3</fret></technical></notations></note>
      <note><pitch><step>F</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>4</string><fret>3</fret></technical></notations></note>
      <note><pitch><step>A</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>3</string><fret>2</fret></technical></notations></note>
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>2</string><fret>1</fret></technical></notations></note>
      <note><pitch><step>A</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>3</string><fret>2</fret></technical></notations></note>
      <note><pitch><step>F</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>4</string><fret>3</fret></technical></notations></note>
      <note><pitch><step>C</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>5</string><fret>3</fret></technical></notations></note>
    </measure>
    <measure number="3">
      <note><pitch><step>C</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>5</string><fret>3</fret></technical></notations></note>
      <note><pitch><step>E</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>4</string><fret>2</fret></technical></notations></note>
      <note><pitch><step>G</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>3</string><fret>0</fret></technical></notations></note>
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>2</string><fret>1</fret></technical></notations></note>
      <note><pitch><step>G</step><octave>4</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>1</string><fret>3</fret></technical></notations></note>
      <note><pitch><step>E</step><octave>4</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>1</string><fret>0</fret></technical></notations></note>
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>2</string><fret>1</fret></technical></notations></note>
      <note><pitch><step>G</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>3</string><fret>0</fret></technical></notations></note>
    </measure>
    <measure number="4">
      <note><pitch><step>E</step><octave>2</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>6</string><fret>0</fret></technical></notations></note>
      <note><pitch><step>B</step><octave>2</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>5</string><fret>2</fret></technical></notations></note>
      <note><pitch><step>E</step><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>4</string><fret>2</fret></technical></notations></note>
      <note><pitch><step>G</step><alter>1</alter><octave>3</octave></pitch><duration>1</duration><type>eighth</type><notations><technical><string>3</string><fret>1</fret></technical></notations></note>
      <note><pitch><step>B</step><octave>3</octave></pitch><duration>2</duration><type>quarter</type><notations><technical><string>2</string><fret>0</fret></technical></notations></note>
      <note><pitch><step>E</step><octave>4</octave></pitch><duration>2</duration><type>quarter</type><notations><technical><string>1</string><fret>0</fret></technical></notations></note>
    </measure>
  </part>
</score-partwise>
`;

const xmlPath = path.join(outDir, 'autumn-etude.musicxml');
const xmlBytes = new TextEncoder().encode(musicXml);
const verifiedXml = alphaTab.importer.ScoreLoader.loadScoreFromBytes(xmlBytes, new alphaTab.Settings());
fs.writeFileSync(xmlPath, musicXml, 'utf8');
console.log(
  `Generated autumn-etude.musicxml (${xmlBytes.length} bytes) — "${verifiedXml.title}" by ${verifiedXml.artist || 'OpenTab Originals'}, ${verifiedXml.tracks.length} tracks, ${verifiedXml.masterBars.length} bars, ${verifiedXml.tempo} BPM`
);
