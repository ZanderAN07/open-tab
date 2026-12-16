/**
 * Generates an original CC0 multi-track Guitar Pro 7 score (`studio-demo-emerald-groove.gp`)
 * AND a genuinely synchronized, studio-mastered stereo WAV backing track
 * (`studio-demo-emerald-groove.wav`) rendered via @coderline/alphatab + MuseScore_General.sf3 (MIT)
 * with warm stereo room ambiance and soft-clip mastering.
 *
 * Users can click "Try Original Audio Demo" in OpenTab's Audio popover to immediately
 * experience Synth <-> Original <-> Mix switching with zero setup.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as alphaTab from '@coderline/alphatab';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const outDir = path.join(repoRoot, 'public', 'audio');
const sf3Path = path.join(repoRoot, 'public', 'soundfont', 'MuseScore_General.sf3');

fs.mkdirSync(outDir, { recursive: true });

// 1. Build a genuinely musical 8-bar E-minor / G / D / A rock groove in AlphaTex -> GP7
const alphaTex = `
\\title "Emerald Groove (Original Audio Demo)"
\\artist "OpenTab Originals (CC0)"
\\tempo 112
\\track "Overdrive Guitar"
\\instrument 29
\\tuning (E4 B3 G3 D3 A2 E2)
:8 0.6 0.6 7.5 5.5 7.5 0.6 3.6 5.6 |
:8 0.6 0.6 7.5 5.5 7.5 9.5 7.5 5.5 |
:8 3.6 3.6 5.5 5.5 7.4 5.4 5.5 3.6 |
:8 5.5 5.5 7.4 7.4 9.3 7.3 7.4 5.5 |
:8 0.6 7.5 9.4 7.4 10.5 9.4 7.4 5.5 |
:8 3.6 5.5 7.4 5.4 7.4 9.4 7.4 5.5 |
:8 5.5 7.4 9.3 7.3 10.2 9.3 7.3 5.5 |
:4 (0.6 2.5 2.4) (3.6 5.5 5.4) (5.5 7.4 7.3) :4 (0.6 2.5 2.4) |

\\track "Clean Rhythm Guitar"
\\instrument 27
\\tuning (E4 B3 G3 D3 A2 E2)
:4 (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) |
:4 (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) |
:4 (3.6 2.5 0.4 0.3) (3.6 2.5 0.4 0.3) (3.6 2.5 0.4 0.3) (3.6 2.5 0.4 0.3) |
:4 (0.4 2.3 3.2 2.1) (0.4 2.3 3.2 2.1) (0.4 2.3 3.2 2.1) (0.4 2.3 3.2 2.1) |
:4 (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) (0.6 2.5 2.4 0.3) |
:4 (3.6 2.5 0.4 0.3) (3.6 2.5 0.4 0.3) (3.6 2.5 0.4 0.3) (3.6 2.5 0.4 0.3) |
:4 (0.4 2.3 3.2 2.1) (0.4 2.3 3.2 2.1) (0.4 2.3 3.2 2.1) (0.4 2.3 3.2 2.1) |
:4 (0.6 2.5 2.4 0.3) (3.6 2.5 0.4 0.3) (0.4 2.3 3.2 2.1) (0.6 2.5 2.4 0.3) |

\\track "Electric Bass"
\\instrument 34
\\tuning (G2 D2 A1 E1)
:8 0.4 0.4 0.4 0.4 0.4 0.4 3.4 5.4 |
:8 0.4 0.4 0.4 0.4 7.3 5.3 3.4 2.4 |
:8 3.4 3.4 3.4 3.4 3.4 3.4 5.4 3.4 |
:8 5.3 5.3 5.3 5.3 5.3 3.3 2.3 0.3 |
:8 0.4 0.4 7.3 5.3 0.4 0.4 3.4 5.4 |
:8 3.4 3.4 5.4 7.4 3.4 3.4 2.4 0.4 |
:8 5.3 5.3 5.3 7.3 5.3 3.3 2.3 0.3 |
:4 0.4 3.4 5.3 0.4 |
`;

const settings = new alphaTab.Settings();
const score = alphaTab.importer.ScoreLoader.loadScoreFromBytes(
  new TextEncoder().encode(alphaTex),
  settings,
);

// Export genuine GP7 binary
const exporter = new alphaTab.exporter.Gp7Exporter();
const gpBytes = exporter.export(score, settings);
const gpOutPath = path.join(outDir, 'studio-demo-emerald-groove.gp');
fs.writeFileSync(gpOutPath, gpBytes);
console.log(`Generated GP7 demo score: ${gpOutPath} (${gpBytes.length} bytes, ${score.tracks.length} tracks, ${score.masterBars.length} bars)`);

// 2. Render synchronized stereo PCM audio via alphaTab AlphaSynth + MuseScore_General.sf3
const dummyOutput = {
  sampleRate: 44100,
  open() {},
  play() {},
  pause() {},
  addSamples() {},
  resetSamples() {},
  destroy() {},
  activate() {},
  enumerateOutputDevices: async () => [],
  setOutputDevice: async () => {},
  getOutputDevice: async () => null,
  ready: { on() {}, off() {} },
  samplesPlayed: { on() {}, off() {} },
  sampleRequest: { on() {}, off() {} },
};

const synth = new alphaTab.synth.AlphaSynth(dummyOutput, 500);
const sf3Bytes = new Uint8Array(fs.readFileSync(sf3Path));
synth.loadSoundFont(sf3Bytes, false);

const midiFile = new alphaTab.midi.MidiFile();
const midiHandler = new alphaTab.midi.AlphaSynthMidiFileHandler(midiFile);
const generator = new alphaTab.midi.MidiFileGenerator(score, settings, midiHandler);
generator.generate();

const exportOpts = new alphaTab.synth.AudioExportOptions();
exportOpts.sampleRate = 44100;
exportOpts.masterVolume = 1.0;
exportOpts.metronomeVolume = 0;

const audioExporter = synth.exportAudio(
  exportOpts,
  midiFile,
  generator.syncPoints,
  new Map(),
);

const chunks = [];
let totalFrames = 0;
while (true) {
  const chunk = audioExporter.render(500);
  if (!chunk || !chunk.samples || chunk.samples.length === 0) break;
  if (!chunk.samples.every(Number.isFinite)) throw new Error("Invalid PCM samples in demo export");
  chunks.push(chunk.samples);
  totalFrames += chunk.samples.length / 2;
  if (totalFrames > 44100 * 40) break; // safety bound
}
if (typeof audioExporter.destroy === 'function') {
  audioExporter.destroy();
}

// Concatenate interleaved stereo float32 samples
const stereo = new Float32Array(totalFrames * 2);
let writePos = 0;
for (const c of chunks) {
  stereo.set(c, writePos);
  writePos += c.length;
}

// Apply subtle warm stereo studio mastering (gentle room reflection + soft tube saturation + -1 dB normalize)
const sampleRate = 44100;
const delayL = Math.round(sampleRate * 0.023);
const delayR = Math.round(sampleRate * 0.031);
const processed = new Float32Array(stereo.length);
let peak = 0.001;

for (let i = 0; i < totalFrames; i += 1) {
  const idx = i * 2;
  let l = stereo[idx] ?? 0;
  let r = stereo[idx + 1] ?? 0;

  if (i >= delayL) l += (stereo[(i - delayL) * 2 + 1] ?? 0) * 0.14;
  if (i >= delayR) r += (stereo[(i - delayR) * 2] ?? 0) * 0.14;

  // Warm soft saturation
  l = Math.tanh(l * 1.45);
  r = Math.tanh(r * 1.45);

  processed[idx] = l;
  processed[idx + 1] = r;
  const absMax = Math.max(Math.abs(l), Math.abs(r));
  if (absMax > peak) peak = absMax;
}

const normGain = 0.89 / peak;
const pcm16 = new Int16Array(processed.length);
for (let i = 0; i < processed.length; i += 1) {
  const s = Math.max(-1, Math.min(1, (processed[i] ?? 0) * normGain));
  pcm16[i] = Math.round(s * 32767);
}

// Write standard 16-bit stereo RIFF/WAVE file
const dataBytes = pcm16.byteLength;
const wavBuffer = new ArrayBuffer(44 + dataBytes);
const view = new DataView(wavBuffer);
const writeStr = (off, str) => {
  for (let i = 0; i < str.length; i += 1) view.setUint8(off + i, str.charCodeAt(i));
};
writeStr(0, 'RIFF');
view.setUint32(4, 36 + dataBytes, true);
writeStr(8, 'WAVE');
writeStr(12, 'fmt ');
view.setUint32(16, 16, true);
view.setUint16(20, 1, true); // PCM
view.setUint16(22, 2, true); // Stereo
view.setUint32(24, sampleRate, true);
view.setUint32(28, sampleRate * 4, true);
view.setUint16(32, 4, true);
view.setUint16(34, 16, true);
writeStr(36, 'data');
view.setUint32(40, dataBytes, true);
new Uint8Array(wavBuffer, 44).set(new Uint8Array(pcm16.buffer));

const wavOutPath = path.join(outDir, 'studio-demo-emerald-groove.wav');
fs.writeFileSync(wavOutPath, Buffer.from(wavBuffer));
const durationSec = (totalFrames / sampleRate).toFixed(2);
console.log(`Generated studio-mastered backing track: ${wavOutPath} (${(wavBuffer.byteLength / 1024).toFixed(0)} KB, ${durationSec}s)`);
