import { memo, useEffect, useRef } from 'react';
import { audioAssetDb } from '@/services/audioAssetDb';
import { useAudioStore } from '@/stores/audioStore';

async function decode(tabId: string) {
  const file = await audioAssetDb.getBackingTrack(tabId);
  if (!file) return;
  // Downsample for analysis only. Never attach a second playback device.
  const buffer = await new OfflineAudioContext(1, 1, 12000).decodeAudioData(file.data);
  const peaks = new Float32Array(8192);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
      const j = Math.floor((i * peaks.length) / data.length);
      peaks[j] = Math.max(peaks[j]!, Math.abs(data[i]!));
    }
  }
  return { peaks, duration: buffer.duration * 1000 };
}
const cache = new Map<string, ReturnType<typeof decode>>();
export const Waveform = memo(function Waveform({ start, end }: { start: number; end: number }) {
  const track = useAudioStore((s) => s.boundBackingTrack);
  const offset = useAudioStore((s) => s.syncOffsetMs);
  const ref = useRef<HTMLCanvasElement>(null);
  const id = track?.tabId,
    added = track?.addedAt;
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const c = canvas.getContext('2d')!;
    c.clearRect(0, 0, canvas.width, canvas.height);
    if (!id) return;
    let cancelled = false;
    const key = id + '-' + added;
    if (!cache.has(key)) {
      if (cache.size >= 4) cache.delete(cache.keys().next().value!);
      cache.set(
        key,
        decode(id).catch(() => undefined),
      );
    }
    void cache.get(key)!.then((data) => {
      if (!data || cancelled) return;
      const { peaks, duration } = data;
      c.fillStyle = '#b8cebf66';
      for (let x = 0; x < canvas.width; x++) {
        const from = ((offset + start + (x * (end - start)) / canvas.width) / duration) * peaks.length;
        const to = from + ((end - start) / canvas.width / duration) * peaks.length;
        let peak = 0;
        for (let i = Math.max(0, Math.floor(from)); i < Math.min(peaks.length, to); i++)
          peak = Math.max(peak, peaks[i]!);
        const h = peak * canvas.height;
        c.fillRect(x, (canvas.height - h) / 2, 1, h);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id, added, offset, start, end]);
  return track ? <canvas ref={ref} width={2048} height={60} /> : null;
});
