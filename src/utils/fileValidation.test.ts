import { describe, expect, it } from 'vitest';
import { detectTabFormat, MAX_TAB_FILE_BYTES, validateTabFile } from '@/utils/fileValidation';

function makeBytes(values: number[]): ArrayBuffer {
  return new Uint8Array(values).buffer;
}

function makeTextBuffer(text: string): ArrayBuffer {
  return new TextEncoder().encode(text).buffer;
}

describe('fileValidation', () => {
  it('detects supported Guitar Pro and MusicXML extensions', () => {
    expect(detectTabFormat('riff.gp')).toBe('gp');
    expect(detectTabFormat('classic.GP5')).toBe('gp5');
    expect(detectTabFormat('legacy.gp4')).toBe('gp4');
    expect(detectTabFormat('old.gp3')).toBe('gp3');
    expect(detectTabFormat('modern.gpx')).toBe('gpx');
    expect(detectTabFormat('etude.musicxml')).toBe('musicxml');
    expect(detectTabFormat('score.mxl')).toBe('musicxml');
    expect(detectTabFormat('notes.txt')).toBeNull();
  });

  it('rejects unsupported extensions and empty files with clear messages', () => {
    const unsupported = validateTabFile('song.mp3', makeTextBuffer('fake'));
    expect(unsupported.ok).toBe(false);
    if (!unsupported.ok) {
      expect(unsupported.error).toContain('Unsupported file type');
    }

    const empty = validateTabFile('empty.gp', new ArrayBuffer(0));
    expect(empty.ok).toBe(false);
    if (!empty.ok) {
      expect(empty.error).toContain('empty');
    }
  });

  it('rejects files exceeding 25 MB limit', () => {
    const oversized = new ArrayBuffer(MAX_TAB_FILE_BYTES + 1);
    const result = validateTabFile('huge.gp', oversized);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('25 MB');
    }
  });

  it('validates container signatures for GP, GP5, GPX, and MusicXML', () => {
    expect(validateTabFile('valid.gp', makeBytes([0x50, 0x4b, 0x03, 0x04, 0x00])).ok).toBe(true);
    expect(validateTabFile('bad.gp', makeTextBuffer('not a zip')).ok).toBe(false);

    expect(validateTabFile('valid.gpx', makeTextBuffer('BCFZpayload')).ok).toBe(true);
    expect(validateTabFile('bad.gpx', makeTextBuffer('WRONG')).ok).toBe(false);

    expect(validateTabFile('valid.gp5', makeTextBuffer('\x18FICHIER GUITAR PRO v5.00')).ok).toBe(true);
    expect(validateTabFile('bad.gp5', makeTextBuffer('random bytes')).ok).toBe(false);

    expect(validateTabFile('valid.musicxml', makeTextBuffer('<?xml version="1.0"?><score-partwise/>')).ok).toBe(true);
    expect(validateTabFile('bad.musicxml', makeTextBuffer('plain text')).ok).toBe(false);
  });
});
