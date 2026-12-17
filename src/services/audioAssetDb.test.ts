import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { AudioAssetDb } from './audioAssetDb';

describe('AudioAssetDb (IndexedDB persistence)', () => {
  it('stores, lists, and deletes custom SoundFont banks', async () => {
    const db = new AudioAssetDb();
    const data = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4]).buffer;

    await db.putSoundFont({
      id: 'custom-sf-test',
      name: 'Studio Rock Bank',
      fileName: 'studio-rock.sf3',
      sizeBytes: data.byteLength,
      source: 'custom',
      addedAt: 1700000000000,
      data,
    });

    const list = await db.listSoundFontMeta();
    expect(
      list.some((item) => item.id === 'custom-sf-test' && item.name === 'Studio Rock Bank'),
    ).toBe(true);

    const loaded = await db.getSoundFont('custom-sf-test');
    expect(loaded?.data.byteLength).toBe(8);

    await db.deleteSoundFont('custom-sf-test');
    expect(await db.getSoundFont('custom-sf-test')).toBeNull();
    db.close();
  });

  it('persists bound backing tracks and updates syncOffsetMs without losing binary audio data', async () => {
    const db = new AudioAssetDb();
    const wavData = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x24, 0, 0, 0]).buffer;

    await db.putBackingTrack({
      tabId: 'tab-watchtower',
      fileName: 'watchtower.wav',
      mimeType: 'audio/wav',
      fileSize: wavData.byteLength,
      durationMs: 241_000,
      syncOffsetMs: 0,
      source: 'local',
      addedAt: 1700000000000,
      data: wavData,
    });

    await db.updateSyncOffset('tab-watchtower', 350);

    const reloaded = await db.getBackingTrack('tab-watchtower');
    expect(reloaded?.fileName).toBe('watchtower.wav');
    expect(reloaded?.syncOffsetMs).toBe(350);
    expect(reloaded?.data.byteLength).toBe(8);

    expect(reloaded?.syncPoints).toEqual([]);
    const pins = [
      { barIndex: 0, audioTimeMs: 120 },
      { barIndex: 8, audioTimeMs: 18030 },
    ];
    await db.updateSyncPoints('tab-watchtower', pins);
    await db.updateSyncOffset('tab-watchtower', 370);
    const next = new AudioAssetDb();
    const saved = await next.getBackingTrack('tab-watchtower');
    expect(saved?.syncPoints).toEqual(pins);
    expect(saved?.syncOffsetMs).toBe(370);
    expect(saved?.data.byteLength).toBe(8);
    await next.updateSyncPoints('tab-watchtower', []);
    expect((await db.getBackingTrack('tab-watchtower'))?.syncPoints).toEqual([]);
    next.close();
    await db.deleteBackingTrack('tab-watchtower');
    expect(await db.getBackingTrack('tab-watchtower')).toBeNull();
    db.close();
  });
});
