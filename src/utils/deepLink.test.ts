import { describe, expect, it } from 'vitest';
import { buildShareUrl, parseDeepLink } from './deepLink';

describe('deepLink helpers', () => {
  it('parses song and book exercise query parameters cleanly', () => {
    expect(parseDeepLink('?song=gge-001-watchtower')).toEqual({
      songId: 'gge-001-watchtower',
      bookId: null,
      exerciseId: null,
    });
    expect(parseDeepLink('?book=heavy-metal-lead-1&ex=ch01-03')).toEqual({
      songId: null,
      bookId: 'heavy-metal-lead-1',
      exerciseId: 'ch01-03',
    });
    expect(parseDeepLink('')).toEqual({
      songId: null,
      bookId: null,
      exerciseId: null,
    });
  });

  it('builds canonical share URLs for songs, book lessons, and root fallback', () => {
    expect(
      buildShareUrl({
        origin: 'https://opentab.opentab-studio.workers.dev/',
        songId: 'gge-001-watchtower',
      }),
    ).toBe('https://opentab.opentab-studio.workers.dev/?song=gge-001-watchtower');

    expect(
      buildShareUrl({
        origin: 'https://opentab.opentab-studio.workers.dev',
        bookId: 'heavy-metal-rhythm-1',
        exerciseId: 'ch01-01',
      }),
    ).toBe('https://opentab.opentab-studio.workers.dev/?book=heavy-metal-rhythm-1&ex=ch01-01');

    expect(
      buildShareUrl({
        origin: 'https://opentab.opentab-studio.workers.dev',
      }),
    ).toBe('https://opentab.opentab-studio.workers.dev/');
  });
});
