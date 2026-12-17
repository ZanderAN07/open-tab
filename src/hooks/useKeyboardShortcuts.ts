import { useEffect } from 'react';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';

const SEEK_STEP_MS = 5000;

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
    return true;
  }
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

export function useKeyboardShortcuts(
  onToggleFullscreen: () => void,
  onExitFullscreen: () => void,
): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const ui = useUiStore.getState();

      // Cmd/Ctrl + K always opens/closes the Command Palette
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        ui.setCommandPaletteOpen(!ui.commandPaletteOpen);
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // Let the browser dismiss the topmost menu without also closing the workspace behind it.
      if (event.key === 'Escape' && document.querySelector('.studio-menu:popover-open')) return;
      if (ui.isFullscreen && event.key === 'Escape' && !ui.commandPaletteOpen && !ui.shortcutsOpen) {
        onExitFullscreen();
        return;
      }
      if (isEditableTarget(event.target)) return;
      if (
        ui.commandPaletteOpen ||
        ui.route === 'editor' ||
        event.defaultPrevented ||
        (ui.shortcutsOpen && event.key !== 'Escape')
      )
        return;
      if (event.key !== 'Escape' && (event.target as HTMLElement)?.closest?.('[role="dialog"]')) return;

      const player = usePlayerStore.getState();

      if (event.code === 'Space') {
        event.preventDefault();
        player.playPause();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        player.seekByDeltaMs(-SEEK_STEP_MS);
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        player.seekByDeltaMs(SEEK_STEP_MS);
        return;
      }

      const lower = event.key.toLowerCase();

      if (lower === 's' && !event.repeat && !ui.shortcutsOpen) {
        event.preventDefault();
        ui.showStage();
        return;
      }

      if (ui.route === 'player' && (event.key === '[' || event.key === ']')) {
        event.preventDefault();
        if (event.key === '[') player.markLoopPointA();
        else player.markLoopPointB();
        return;
      }
      if (lower === 'l') {
        event.preventDefault();
        player.toggleLoop();
        return;
      }

      if (lower === 'm') {
        event.preventDefault();
        player.toggleMetronome();
        return;
      }

      if (lower === 'f') {
        event.preventDefault();
        onToggleFullscreen();
        return;
      }

      if (event.key === 'Escape') {
        if (ui.shortcutsOpen) {
          ui.setShortcutsOpen(false);
        } else if (ui.isFullscreen) {
          onExitFullscreen();
        } else if (ui.mixerOpen) {
          ui.setMixerOpen(false);
        } else if (ui.sidebarOpen) {
          ui.setSidebarOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToggleFullscreen, onExitFullscreen]);
}
