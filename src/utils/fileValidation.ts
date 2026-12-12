import type { TabFormat } from '@/types/library';

export const MAX_TAB_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

export const SUPPORTED_EXTENSIONS = [
  '.gp3',
  '.gp4',
  '.gp5',
  '.gpx',
  '.gp',
  '.xml',
  '.musicxml',
  '.mxl',
] as const;

export const FILE_ACCEPT_STRING = SUPPORTED_EXTENSIONS.join(',');

export interface FileValidationSuccess {
  ok: true;
  format: TabFormat;
}

export interface FileValidationFailure {
  ok: false;
  error: string;
}

export type FileValidationResult = FileValidationSuccess | FileValidationFailure;

export function detectTabFormat(fileName: string): TabFormat | null {
  const lower = fileName.trim().toLowerCase();
  if (lower.endsWith('.gp3')) return 'gp3';
  if (lower.endsWith('.gp4')) return 'gp4';
  if (lower.endsWith('.gp5')) return 'gp5';
  if (lower.endsWith('.gpx')) return 'gpx';
  if (lower.endsWith('.gp')) return 'gp';
  if (lower.endsWith('.musicxml') || lower.endsWith('.xml') || lower.endsWith('.mxl')) {
    return 'musicxml';
  }
  return null;
}

function hasPrefix(bytes: Uint8Array, prefix: readonly number[]): boolean {
  if (bytes.length < prefix.length) return false;
  return prefix.every((b, idx) => bytes[idx] === b);
}

function startsWithAscii(bytes: Uint8Array, text: string): boolean {
  if (bytes.length < text.length) return false;
  for (let i = 0; i < text.length; i += 1) {
    if (bytes[i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

/**
 * Validates file name, size, and basic container signatures before sending bytes to alphaTab.
 * Full structural validation is always performed by alphaTab's parsers.
 */
export function validateTabFile(fileName: string, buffer: ArrayBuffer): FileValidationResult {
  const format = detectTabFormat(fileName);
  if (!format) {
    return {
      ok: false,
      error: `Unsupported file type "${fileName}". OpenTab supports Guitar Pro (GP3, GP4, GP5, GPX, GP) and MusicXML (.musicxml, .xml, .mxl) files.`,
    };
  }

  if (buffer.byteLength === 0) {
    return {
      ok: false,
      error: `"${fileName}" is empty (0 bytes) and cannot be parsed.`,
    };
  }

  if (buffer.byteLength > MAX_TAB_FILE_BYTES) {
    const sizeMb = (buffer.byteLength / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `"${fileName}" is ${sizeMb} MB, which exceeds the 25 MB local file limit.`,
    };
  }

  const bytes = new Uint8Array(buffer);

  if (format === 'gp' || fileName.toLowerCase().endsWith('.mxl')) {
    // GP7/GP8 (.gp) and compressed MusicXML (.mxl) are ZIP archives ("PK\x03\x04")
    const isZip = hasPrefix(bytes, [0x50, 0x4b, 0x03, 0x04]) || hasPrefix(bytes, [0x50, 0x4b, 0x05, 0x06]);
    if (!isZip) {
      return {
        ok: false,
        error: `"${fileName}" does not appear to be a valid ${format === 'gp' ? 'Guitar Pro (.gp)' : 'compressed MusicXML (.mxl)'} archive.`,
      };
    }
  } else if (format === 'gpx') {
    // GPX files begin with "BCFS" or "BCFZ"
    const isGpx = startsWithAscii(bytes, 'BCFS') || startsWithAscii(bytes, 'BCFZ');
    if (!isGpx) {
      return {
        ok: false,
        error: `"${fileName}" does not contain a valid Guitar Pro 6 (GPX) header.`,
      };
    }
  } else if (format === 'gp3' || format === 'gp4' || format === 'gp5') {
    // Legacy GP3/GP4/GP5 files contain a length-prefixed header string starting with "FICHIER GUITAR PRO"
    const headerSlice = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(bytes.length, 64)));
    if (!headerSlice.includes('FICHIER GUITAR PRO')) {
      return {
        ok: false,
        error: `"${fileName}" is missing a valid Guitar Pro (${format.toUpperCase()}) file header.`,
      };
    }
  } else if (format === 'musicxml') {
    const headerSlice = new TextDecoder('utf-8', { fatal: false })
      .decode(bytes.subarray(0, Math.min(bytes.length, 512)))
      .trimStart();
    if (!headerSlice.startsWith('<') && !headerSlice.startsWith('\uFEFF<')) {
      return {
        ok: false,
        error: `"${fileName}" does not appear to contain valid MusicXML markup.`,
      };
    }
  }

  return { ok: true, format };
}
