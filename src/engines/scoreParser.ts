import * as alphaTab from '@coderline/alphatab';
import type { ScoreMetadata, TrackInfo } from '@/types/music';
import { formatTuningLabel } from '@/utils/musicMath';

export interface ParsedTabSummary {
  title: string;
  artist: string;
  album: string;
  tempo: number;
  trackCount: number;
  tracksSummary: string[];
  tuningLabel: string;
  copyright: string;
}

/**
 * Synchronously validates and extracts metadata from Guitar Pro or MusicXML bytes
 * using alphaTab's ScoreLoader without mounting a full renderer or audio synthesizer.
 */
export function parseTabBytes(bytes: Uint8Array, fallbackFileName: string): ParsedTabSummary {
  const settings = new alphaTab.Settings();
  const score = alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes, settings);

  const tracks: TrackInfo[] = score.tracks.map((track) => {
    const firstStaff = track.staves[0];
    const isPercussion = Boolean(firstStaff?.isPercussion || track.playbackInfo.primaryChannel === 9);
    const tuningMidi = firstStaff ? [...firstStaff.stringTuning.tunings] : [];
    return {
      index: track.index,
      name: track.name?.trim() || `Track ${track.index + 1}`,
      shortName: track.shortName?.trim() || track.name?.trim() || `T${track.index + 1}`,
      isPercussion,
      instrumentProgram: track.playbackInfo.program,
      colorHex: '#10b981',
      tuningMidi,
      tuningLabel: formatTuningLabel(tuningMidi, isPercussion),
      capo: firstStaff?.capo ?? 0,
      volume: 1,
      transposeSemitones: 0,
      isMuted: false,
      isSolo: false,
    };
  });

  const baseName = fallbackFileName.replace(/\.[^.]+$/, '');
  const primaryMelodicTrack = tracks.find((t) => !t.isPercussion) ?? tracks[0];

  const metadata: Pick<ScoreMetadata, 'title' | 'artist' | 'album' | 'tempo' | 'copyright'> = {
    title: score.title?.trim() || baseName || 'Untitled Tab',
    artist: score.artist?.trim() || 'Local Import',
    album: score.album?.trim() || '',
    tempo: score.tempo > 0 ? score.tempo : 120,
    copyright: score.copyright?.trim() || 'User Local File (Private)',
  };

  return {
    ...metadata,
    trackCount: Math.max(1, tracks.length),
    tracksSummary: tracks.map((t) => t.name),
    tuningLabel: primaryMelodicTrack?.tuningLabel ?? 'Standard',
  };
}

/**
 * Compiles structured alphaTex source into a genuine, spec-compliant Guitar Pro (.gp)
 * binary file using alphaTab's official AlphaTexImporter + Gp7Exporter.
 */
export function compileAlphaTexToGpBytes(alphaTexSource: string): Uint8Array {
  const settings = new alphaTab.Settings();
  const importer = new alphaTab.importer.AlphaTexImporter();
  importer.initFromString(alphaTexSource, settings);
  const score = importer.readScore();
  const exporter = new alphaTab.exporter.Gp7Exporter();
  return exporter.export(score, settings);
}
