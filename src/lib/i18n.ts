// i18n設定
// ロケール一覧とデフォルトロケールを一元管理する
// proxy.tsとdictionaries.tsの両方がここを参照することで定義が分散しない

export const LOCALES = ['en', 'ja', 'zh-CN', 'zh-TW', 'ko', 'fr', 'de'] as const;
export type Locale = typeof LOCALES[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  ja: '日本語',
  'zh-CN': '中文（简体）',
  'zh-TW': '中文（繁體）',
  ko: '한국어',
  fr: 'Français',
  de: 'Deutsch',
};

export function isValidLocale(locale: string): locale is Locale {
  return (LOCALES as readonly string[]).includes(locale);
}
