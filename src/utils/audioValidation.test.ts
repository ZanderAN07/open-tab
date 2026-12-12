import { describe, expect, it } from 'vitest';
import {
  audioTimeToScoreTimeMs,
  clampSyncOffsetMs,
  formatBytesCompact,
  scoreTimeToAudioTimeSec,
  validateAudioFile,
  validateSoundFontFile,
} from './audioValidation';

function makeBytes(ascii: string, totalLength = 2048): Uint8Array {
  const arr = new Uint8Array(totalLength);
  for (let i = 0; i < ascii.length; i += 1) {
    arr[i] = ascii.charCodeAt(i);
  }
  return arr;
}

describe('audioValidation & sync offset math', () => {
  it('validates genuine SF2/SF3 RIFF/sfbk soundfonts and rejects invalid ones', () => {
    const validSfBytes = makeBytes('RIFF\x00\x00\x00\x00sfbk', 4096);
    const validFile = new File([validSfBytes], 'CustomGuitar.sf3', {
      type: 'application/octet-stream',
    });
    expect(validateSoundFontFile(validFile, validSfBytes).valid).toBe(true);

    const badExt = new File([validSfBytes], 'guitar.zip');
    expect(validateSoundFontFile(badExt, validSfBytes).valid).toBe(false);

    const corruptBytes = makeBytes('NOT_A_SOUNDFONT', 4096);
    const corruptFile = new File([corruptBytes], 'broken.sf2');
    const corruptRes = validateSoundFontFile(corruptFile, corruptBytes);
    expect(corruptRes.valid).toBe(false);
    expect(corruptRes.error).toContain('RIFF/sfbk');
  });

  it('validates WAV/MP3/OGG/FLAC headers and rejects invalid audio files', () => {
    const wavBytes = makeBytes('RIFF\x24\x00\x00\x00WAVE', 512);
    const wavFile = new File([wavBytes], 'backing.wav', { type: 'audio/wav' });
    expect(validateAudioFile(wavFile, wavBytes)).toMatchObject({
      valid: true,
      mimeType: 'audio/wav',
    });

    const mp3Bytes = makeBytes('ID3\x03\x00\x00', 512);
    const mp3File = new File([mp3Bytes], 'track.mp3');
    expect(validateAudioFile(mp3File, mp3Bytes)).toMatchObject({
      valid: true,
      mimeType: 'audio/mpeg',
    });

    const badWav = new File([makeBytes('hello world', 512)], 'fake.wav');
    expect(validateAudioFile(badWav, makeBytes('hello world', 512)).valid).toBe(false);

    const badExt = new File([wavBytes], 'notes.txt');
    expect(validateAudioFile(badExt, wavBytes).valid).toBe(false);
  });

  it('clamps sync offsets and converts score <-> audio timestamps accurately', () => {
    expect(clampSyncOffsetMs(125.4)).toBe(125);
    expect(clampSyncOffsetMs(99999)).toBe(5000);
    expect(clampSyncOffsetMs(-99999)).toBe(-5000);

    // +500ms intro silence before Measure 1 -> score 1000ms maps to 1.5s in audio
    expect(scoreTimeToAudioTimeSec(1000, 500)).toBeCloseTo(1.5, 4);
    expect(audioTimeToScoreTimeMs(1.5, 500)).toBeCloseTo(1000, 4);

    // Negative offset clamps safely at 0s (never negative HTMLAudioElement.currentTime)
    expect(scoreTimeToAudioTimeSec(200, -1000)).toBe(0);
    expect(audioTimeToScoreTimeMs(0.2, 500)).toBe(0);
  });

  it('formats byte sizes compactly', () => {
    expect(formatBytesCompact(512)).toBe('512 B');
    expect(formatBytesCompact(24_576)).toBe('24 KB');
    expect(formatBytesCompact(39_900_972)).toBe('38.1 MB');
  });
});
