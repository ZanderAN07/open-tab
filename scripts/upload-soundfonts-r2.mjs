/**
 * Reusable R2 SoundFont uploader: `npm run soundfonts:upload`
 *
 * Scans public/soundfont/ for large (>10 MB) .sf2 / .sf3 soundbanks excluded from
 * Workers Static Assets and uploads them to the configured Cloudflare R2 bucket.
 *
 * Usage:
 *   npm run soundfonts:upload
 *   node scripts/upload-soundfonts-r2.mjs --bucket opentab-soundfonts --dry-run
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const soundfontDir = path.join(repoRoot, 'public', 'soundfont');
const MIN_R2_SIZE_BYTES = 10 * 1024 * 1024; // 10 MiB threshold

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const bucketIdx = args.indexOf('--bucket');
const bucketName =
  bucketIdx >= 0 && args[bucketIdx + 1] ? args[bucketIdx + 1] : 'opentab-soundfonts';

if (!fs.existsSync(soundfontDir)) {
  console.error(`Missing soundfont directory: ${soundfontDir}`);
  process.exit(1);
}

const candidates = fs
  .readdirSync(soundfontDir)
  .filter((f) => /\.(sf2|sf3)$/i.test(f))
  .map((fileName) => {
    const fullPath = path.join(soundfontDir, fileName);
    const stat = fs.statSync(fullPath);
    return { fileName, fullPath, size: stat.size };
  })
  .filter((item) => item.size >= MIN_R2_SIZE_BYTES);

if (candidates.length === 0) {
  console.log('[soundfonts:upload] No large (>=10 MB) .sf2/.sf3 soundbanks found to upload.');
  process.exit(0);
}

for (const item of candidates) {
  const objectKey = `soundfont/${item.fileName}`;
  const sizeMb = (item.size / (1024 * 1024)).toFixed(1);
  console.log(
    `[soundfonts:upload] ${dryRun ? '(dry-run) ' : ''}Uploading ${item.fileName} (${sizeMb} MB) → r2://${bucketName}/${objectKey}`,
  );
  if (dryRun) continue;

  execFileSync(
    'npx',
    [
      'wrangler',
      'r2',
      'object',
      'put',
      `${bucketName}/${objectKey}`,
      '--file',
      item.fullPath,
      '--content-type',
      'application/octet-stream',
      '--cache-control',
      'public, max-age=31536000, immutable',
      '--remote',
    ],
    {
      cwd: repoRoot,
      stdio: 'inherit',
    },
  );
}

console.log(`[soundfonts:upload] Completed (${candidates.length} file(s)).`);
