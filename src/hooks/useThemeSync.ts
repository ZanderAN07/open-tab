import { useEffect } from 'react';
import { useUiStore } from '@/stores/uiStore';

export function useThemeSync(): void {
  const theme = useUiStore((s) => s.theme);
  const accentColor = useUiStore((s) => s.preferences.accentColor);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    root.setAttribute('data-accent', accentColor);
  }, [theme, accentColor]);
}
