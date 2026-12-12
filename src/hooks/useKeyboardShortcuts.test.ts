import { describe, expect, it } from 'vitest';
import { isEditableTarget } from '@/hooks/useKeyboardShortcuts';

describe('keyboard shortcut input guard', () => {
  it('returns true for text inputs, textareas, selects, and contenteditable nodes', () => {
    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    const select = document.createElement('select');
    const editableDiv = document.createElement('div');
    editableDiv.setAttribute('contenteditable', 'true');

    expect(isEditableTarget(input)).toBe(true);
    expect(isEditableTarget(textarea)).toBe(true);
    expect(isEditableTarget(select)).toBe(true);
    expect(isEditableTarget(editableDiv)).toBe(true);
  });

  it('returns false for regular buttons, divs, and document body', () => {
    const button = document.createElement('button');
    const div = document.createElement('div');

    expect(isEditableTarget(button)).toBe(false);
    expect(isEditableTarget(div)).toBe(false);
    expect(isEditableTarget(document.body)).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});
