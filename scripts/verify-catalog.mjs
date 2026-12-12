/**
 * Verifies every score listed in public/catalog/index.json through alphaTab's
 * real ScoreLoader.loadScoreFromBytes parser. Any score that fails to parse is
 * quarantined into report.json so the public catalog contains 100% playable tabs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as alphaTab from '@coderline/alphatab';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');
const indexPath = path.join(publicDir, 'catalog/index.json');
const reportPath = path.join(publicDir, 'catalog/report.json');

if (!fs.existsSync(indexPath)) {
  console.error('Missing public/catalog/index.json — run the Python import pipeline first.');
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const settings = new alphaTab.Settings();

const verified = [];
const failed = [];

for (const entry of catalog.scores) {
  const filePath = path.join(publicDir, entry.scoreUrl);
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Score file not found: ${entry.scoreUrl}`);
    }
    const bytes = new Uint8Array(fs.readFileSync(filePath));
    const score = alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes, settings);
    if (!score || score.tracks.length === 0 || score.masterBars.length === 0) {
      throw new Error('Parsed score has no tracks or measures.');
    }
    verified.push(entry);
  } catch (err) {
    failed.push({
      id: entry.id,
      title: entry.title,
      dataset: entry.dataset,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

catalog.scores = verified;
catalog.totalScores = verified.length;
fs.writeFileSync(indexPath, JSON.stringify(catalog), 'utf8');

if (fs.existsSync(reportPath)) {
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  report.alphaTabVerifiedCount = verified.length;
  report.alphaTabFailedCount = failed.length;
  report.totalPublicScores = verified.length;
  if (failed.length > 0) {
    report.recentErrors = [...failed, ...(report.recentErrors || [])].slice(0, 50);
  }
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
}

console.log(
  `alphaTab catalog verification complete: ${verified.length} playable, ${failed.length} quarantined.`
);
if (verified.length === 0) {
  process.exit(1);
}
