import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MESSAGES, formatMessage, translate, type MessageKey } from '@/i18n/messages';
import { flattenBookExercises, localizeBook } from '@/services/bookService';
import type { BookLocalizationOverlay, CuratedBook } from '@/types/books';

describe('i18n messages parity & interpolation', () => {
  it('maintains 100% key parity between en and zh-CN with zero empty strings', () => {
    const enKeys = Object.keys(MESSAGES.en).sort();
    const zhKeys = Object.keys(MESSAGES['zh-CN']).sort();

    expect(zhKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(100);

    for (const key of enKeys as MessageKey[]) {
      expect(MESSAGES.en[key].trim().length).toBeGreaterThan(0);
      expect(MESSAGES['zh-CN'][key].trim().length).toBeGreaterThan(0);
    }
  });

  it('interpolates named placeholders identically in both languages', () => {
    expect(formatMessage('Bar {bar}/{total} · Beat {beat}', { bar: 3, total: 8, beat: 2 })).toBe(
      'Bar 3/8 · Beat 2',
    );
    expect(translate('zh-CN', 'transport.barBeat', { bar: 3, total: 8, beat: 2 })).toBe(
      '第 3/8 小节 · 第 2 拍',
    );
    expect(translate('en', 'books.masteredProgress', { mastered: 5, total: 32 })).toBe(
      '5 / 32 Mastered',
    );
    expect(translate('zh-CN', 'books.masteredProgress', { mastered: 5, total: 32 })).toBe(
      '已掌握 5 / 32',
    );
  });

  it('provides complete Simplified Chinese book localization for all 3 curated books (18 chapters, 96 exercises)', () => {
    const booksDir = path.resolve(import.meta.dirname, '../../public/books');
    const bookSpecs = [
      { id: 'heavy-metal-rhythm-1', chapters: 6, exercises: 31 },
      { id: 'heavy-metal-rhythm-2', chapters: 6, exercises: 32 },
      { id: 'heavy-metal-lead-1', chapters: 6, exercises: 33 },
    ];

    for (const spec of bookSpecs) {
      const bookPath = path.join(booksDir, spec.id, 'book.json');
      const zhPath = path.join(booksDir, spec.id, 'book.zh.json');

      const book = JSON.parse(fs.readFileSync(bookPath, 'utf8')) as CuratedBook;
      const zhOverlay = JSON.parse(fs.readFileSync(zhPath, 'utf8')) as BookLocalizationOverlay;

      expect(zhOverlay.language).toBe('zh-CN');
      expect(zhOverlay.title).toContain('重金属');
      expect(Object.keys(zhOverlay.chapters)).toHaveLength(spec.chapters);
      expect(Object.keys(zhOverlay.exercises)).toHaveLength(spec.exercises);

      const localized = localizeBook(book, zhOverlay);
      expect(localized.title).toBe(zhOverlay.title);

      for (const ch of localized.chapters) {
        expect(zhOverlay.chapters[ch.id]).toBeDefined();
        expect(ch.title).toMatch(/第\s*\d+\s*章/);
        expect(ch.overview.length).toBeGreaterThan(40);
        expect(ch.keyConcepts.length).toBeGreaterThanOrEqual(3);
      }

      const flat = flattenBookExercises(localized);
      expect(flat).toHaveLength(spec.exercises);
      for (const { exercise } of flat) {
        const entry = zhOverlay.exercises[exercise.id];
        expect(entry, `Missing zh localization for ${spec.id}/${exercise.id}`).toBeDefined();
        expect(exercise.summary.length).toBeGreaterThan(15);
        expect(exercise.theoryExplanation.length).toBeGreaterThan(35);
        expect(exercise.mechanics.frettingHand.length).toBeGreaterThan(15);
        expect(exercise.mechanics.pickingHand.length).toBeGreaterThan(15);
        expect(exercise.practiceSteps.length).toBeGreaterThanOrEqual(3);
        expect(exercise.commonMistakes.length).toBeGreaterThanOrEqual(2);
        expect(exercise.checklist.length).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
