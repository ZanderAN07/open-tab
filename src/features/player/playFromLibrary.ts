import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';

// A Play CTA can resume a loaded exercise without discarding its range or speed.
export function playFromLibrary(id: string) {
  const library = useLibraryStore.getState();
  const ui = useUiStore.getState();
  ui.setMobileBookPane('score');
  ui.setRoute('player');
  const start = () => {
    const state = usePlayerStore.getState();
    if (state.activeSongKey !== id || !state.isPlayerReady) return false;
    if (state.status !== 'playing') state.playPause();
    return true;
  };
  const loaded = library.activePayload?.tabId === id && library.activeTabId === id;
  if (loaded && start()) return;
  // Cancel pending playback if the listener navigates away during decoding.
  const cancel = () => {
    clearTimeout(timeout);
    unsubscribe();
    unroute();
    unselect();
  };
  const timeout = window.setTimeout(cancel, 30000);
  const unsubscribe = usePlayerStore.subscribe((s, prev) => {
    if (s.engineError) cancel();
    else if (s.isPlayerReady && !prev.isPlayerReady && s.activeSongKey === id) {
      cancel();
      start();
    }
  });
  const unroute = useUiStore.subscribe((s) => {
    if (s.route !== 'player') cancel();
  });
  const unselect = useLibraryStore.subscribe((s) => {
    if (s.activeTabId !== id || s.loadError) cancel();
  });
  if (!loaded) void library.selectTab(id);
}
