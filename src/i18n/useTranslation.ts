import { useCallback } from 'react';
import { translate, type MessageKey } from '@/i18n/messages';
import { useUiStore } from '@/stores/uiStore';
import type { PracticeStatus } from '@/types/library';
import type { AppLanguage } from '@/types/settings';

export function useTranslation() {
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);
  const toggleLanguage = useUiStore((s) => s.toggleLanguage);

  const t = useCallback(
    (key: MessageKey, params?: Record<string, string | number>) => translate(language, key, params),
    [language],
  );

  const masteryLabel = useCallback(
    (status: PracticeStatus) => translate(language, `mastery.${status}` as MessageKey),
    [language],
  );

  return {
    t,
    masteryLabel,
    language,
    isZh: language === 'zh-CN',
    setLanguage,
    toggleLanguage,
  };
}

export function getMasteryLabel(language: AppLanguage, status: PracticeStatus): string {
  return translate(language, `mastery.${status}` as MessageKey);
}
