import { createContext, useContext, useSyncExternalStore } from 'react';
import type { UserPreferences } from '@/types/settings';
import { useUiStore } from '@/stores/uiStore';

type Viewport = {
  width: number;
  height: number;
  coarse?: boolean;
  userAgent?: string;
  portrait?: boolean;
};

export function detectMobilePortrait(
  { width, height, coarse, userAgent = '', portrait }: Viewport,
  mode: UserPreferences['portraitMode'] = 'auto',
) {
  if (mode !== 'auto') return mode === 'portrait';
  const mobile = coarse || /iPhone|Android.*Mobile|Mobile Safari/i.test(userAgent) || width <= 767;
  return mobile && (portrait ?? height > width) && width <= 767;
}

const orientation = '(orientation: portrait)';
const pointer = '(pointer: coarse)';
function snapshot() {
  return detectMobilePortrait({
    width: window.innerWidth,
    height: window.innerHeight,
    portrait: window.matchMedia?.(orientation).matches,
    coarse: window.matchMedia?.(pointer).matches,
    userAgent: window.navigator.userAgent,
  });
}

function subscribe(update: () => void) {
  const media = window.matchMedia ? [orientation, pointer].map((q) => window.matchMedia(q)) : [];
  window.addEventListener('resize', update);
  window.addEventListener('orientationchange', update);
  media.forEach((m) => m.addEventListener('change', update));
  return () => {
    window.removeEventListener('resize', update);
    window.removeEventListener('orientationchange', update);
    media.forEach((m) => m.removeEventListener('change', update));
  };
}

export function useMobilePortrait() {
  const auto = useSyncExternalStore(subscribe, snapshot, () => false);
  const mode = useUiStore((s) => s.preferences.portraitMode);
  return mode === 'portrait' || (mode === 'auto' && auto);
}

export const PortraitContext = createContext(false);
export function useNotationZoom() {
  const portrait = useContext(PortraitContext);
  return useUiStore((s) => (portrait && !s.customZoom ? 0.85 : s.zoom));
}

const narrow = () => window.innerWidth < 768;
export function useMobileDiscovery() {
  const phone = useSyncExternalStore(subscribe, narrow, () => false);
  return useContext(PortraitContext) || phone;
}
