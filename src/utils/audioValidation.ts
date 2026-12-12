export const SUPPORTED_AUDIO_EXTENSIONS = [
  '.mp3',
  '.wav',
  '.m4a',
  '.ogg',
  '.flac',
  '.aac',
  '.webm',
] as const;

export const SUPPORTED_SOUNDFONT_EXTENSIONS = ['.sf2', '.sf3'] as const;

export const AUDIO_ACCEPT_STRING =
  '.mp3,.wav,.m4a,.ogg,.flac,.aac,.webm,audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/flac,audio/aac,audio/webm';

export const SOUNDFONT_ACCEPT_STRING = '.sf2,.sf3';

export const MIN_SYNC_OFFSET_MS = -5000;
export const MAX_SYNC_OFFSET_MS = 5000;
const MAX_AUDIO_BYTES = 250 * 1024 * 1024;
const MAX_SOUNDFONT_BYTES = 300 * 1024 * 1024;

export interface AssetValidationResult {
  valid: boolean;
  error?: string;
  extension?: string;
  mimeType?: string;
}

function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot >= 0 ? fileName.slice(dot).toLowerCase() : '';
}

export function guessAudioMimeType(fileName: string, fallbackType?: string): string {
  if (fallbackType && fallbackType.startsWith('audio/')) return fallbackType;
  const ext = getExtension(fileName);
  switch (ext) {
    case '.mp3':
      return 'audio/mpeg';
    case '.wav':
      return 'audio/wav';
    case '.m4a':
      return 'audio/mp4';
    case '.ogg':
      return 'audio/ogg';
    case '.flac':
      return 'audio/flac';
    case '.aac':
      return 'audio/aac';
    case '.webm':
      return 'audio/webm';
    default:
      return 'audio/mpeg';
  }
}

export function validateAudioFile(file: File, bytes?: Uint8Array): AssetValidationResult {
  const ext = getExtension(file.name);
  if (!SUPPORTED_AUDIO_EXTENSIONS.includes(ext as (typeof SUPPORTED_AUDIO_EXTENSIONS)[number])) {
    return {
      valid: false,
      error: `Unsupported audio format "${ext || 'unknown'}". Supported formats: MP3, WAV, M4A, OGG, FLAC.`,
    };
  }
  if (file.size < 44) {
    return {
      valid: false,
      error: `"${file.name}" is too small to be a valid audio file.`,
    };
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 250 MB local browser audio limit.`,
    };
  }

  if (bytes && bytes.length >= 12) {
    const sig4 = String.fromCharCode(bytes[0] ?? 0, bytes[1] ?? 0, bytes[2] ?? 0, bytes[3] ?? 0);
    if (ext === '.wav' && sig4 !== 'RIFF') {
      return {
        valid: false,
        error: `"${file.name}" does not have a valid WAV (RIFF) header.`,
      };
    }
    if (ext === '.ogg' && sig4 !== 'OggS') {
      return {
        valid: false,
        error: `"${file.name}" does not have a valid OGG container header.`,
      };
    }
    if (ext === '.flac' && sig4 !== 'fLaC') {
      return {
        valid: false,
        error: `"${file.name}" does not have a valid FLAC header.`,
      };
    }
    if (ext === '.mp3') {
      const isId3 = sig4.startsWith('ID3');
      const isFrameSync = (bytes[0] ?? 0) === 0xff && ((bytes[1] ?? 0) & 0xe0) === 0xe0;
      if (!isId3 && !isFrameSync) {
        return {
          valid: false,
          error: `"${file.name}" does not appear to be a valid MP3 audio stream.`,
        };
      }
    }
  }

  return {
    valid: true,
    extension: ext,
    mimeType: guessAudioMimeType(file.name, file.type),
  };
}

export function validateSoundFontFile(file: File, bytes?: Uint8Array): AssetValidationResult {
  const ext = getExtension(file.name);
  if (
    !SUPPORTED_SOUNDFONT_EXTENSIONS.includes(ext as (typeof SUPPORTED_SOUNDFONT_EXTENSIONS)[number])
  ) {
    return {
      valid: false,
      error: `Unsupported SoundFont format "${ext || 'unknown'}". Please choose a .sf2 or .sf3 SoundFont file.`,
    };
  }
  if (file.size < 1024) {
    return {
      valid: false,
      error: `"${file.name}" is too small to be a valid SoundFont bank.`,
    };
  }
  if (file.size > MAX_SOUNDFONT_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 300 MB browser SoundFont limit.`,
    };
  }

  if (bytes && bytes.length >= 12) {
    const riff = String.fromCharCode(bytes[0] ?? 0, bytes[1] ?? 0, bytes[2] ?? 0, bytes[3] ?? 0);
    const sfbk = String.fromCharCode(bytes[8] ?? 0, bytes[9] ?? 0, bytes[10] ?? 0, bytes[11] ?? 0);
    if (riff !== 'RIFF' || sfbk !== 'sfbk') {
      return {
        valid: false,
        error: `"${file.name}" is not a valid SF2/SF3 SoundFont (missing RIFF/sfbk signature).`,
      };
    }
  }

  return { valid: true, extension: ext };
}

export function clampSyncOffsetMs(offsetMs: number): number {
  if (!Number.isFinite(offsetMs)) return 0;
  return Math.max(MIN_SYNC_OFFSET_MS, Math.min(MAX_SYNC_OFFSET_MS, Math.round(offsetMs)));
}

/**
 * Converts a musical score position (ms from Measure 1) to the target HTMLAudioElement
 * currentTime in seconds, applying the user's persisted sync offset.
 *
 * Positive offsetMs means the audio file has leading silence/intro before Measure 1
 * (e.g., +500 ms -> Measure 1 starts at 0.500s in the audio file).
 */
export function scoreTimeToAudioTimeSec(scoreTimeMs: number, syncOffsetMs: number): number {
  const clampedOffset = clampSyncOffsetMs(syncOffsetMs);
  return Math.max(0, (scoreTimeMs + clampedOffset) / 1000);
}

/**
 * Converts the HTMLAudioElement currentTime (seconds) back to alphaTab's score timeline (ms).
 */
export function audioTimeToScoreTimeMs(audioTimeSec: number, syncOffsetMs: number): number {
  const clampedOffset = clampSyncOffsetMs(syncOffsetMs);
  return Math.max(0, audioTimeSec * 1000 - clampedOffset);
}

export function formatBytesCompact(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${bytes} B`;
}
