import { describe, expect, it } from 'vitest';
import { LocalLibraryDb } from '@/services/localLibraryDb';
import type { LibraryTabRecord } from '@/types/library';

describe('LocalLibraryDb (IndexedDB persistence)', () => {
  it('stores, lists without binary payload, fetches full record, and deletes local tabs', async () => {
    const db = new LocalLibraryDb();
    const binary = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 42]).buffer;
    const record: LibraryTabRecord = {
      id: 'local-test-1',
      source: 'local',
      fileName: 'custom-riff.gp',
      format: 'gp',
      fileSize: binary.byteLength,
      title: 'Custom Riff',
      artist: 'Local Guitarist',
      tempo: 118,
      trackCount: 2,
      tracksSummary: ['Guitar', 'Bass'],
      tuningLabel: 'Drop D',
      license: 'Local File (Private)',
      isFavorite: true,
      tags: ['local'],
      practiceStatus: 'learning',
      notes: '',
      addedAt: 1700000100000,
      lastPlayedAt: 1700000200000,
      data: binary,
    };

    await db.putRecord(record);

    const summaries = await db.listAllRecords();
    const match = summaries.find((s) => s.id === 'local-test-1');
    expect(match).toBeDefined();
    expect(match?.title).toBe('Custom Riff');
    expect(match?.isFavorite).toBe(true);
    expect('data' in (match ?? {})).toBe(false);

    const fetched = await db.getRecord('local-test-1');
    expect(fetched?.data?.byteLength).toBe(5);

    await db.deleteRecord('local-test-1');
    expect(await db.getRecord('local-test-1')).toBeNull();
    db.close();
  });
});
