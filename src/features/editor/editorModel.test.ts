import { describe, expect, it } from 'vitest';
import { compileAlphaTexToGpBytes, parseTabBytes } from '@/engines/scoreParser';
import { createDefaultEditorScore, editorScoreToAlphaTex } from '@/features/editor/editorModel';

describe('Tab Editor structured model & GP7 compilation', () => {
  it('compiles structured score data into a valid Guitar Pro (.gp) binary that round-trips cleanly', () => {
    const doc = createDefaultEditorScore();
    doc.title = 'Studio Riff Test';
    doc.tempo = 132;

    const tex = editorScoreToAlphaTex(doc);
    expect(tex).toContain('\\title "Studio Riff Test"');
    expect(tex).toContain('\\tempo 132');

    const gpBytes = compileAlphaTexToGpBytes(tex);
    expect(gpBytes.byteLength).toBeGreaterThan(200);

    const parsed = parseTabBytes(gpBytes, 'studio-riff-test.gp');
    expect(parsed.title).toBe('Studio Riff Test');
    expect(parsed.tempo).toBe(132);
    expect(parsed.trackCount).toBe(1);
    expect(parsed.tuningLabel).toBe('E Standard');
  });
});
