// 辞書ローダー
// 動的importでロケールに対応したJSONを読み込む
// Server Componentからのみ呼ばれるため、クライアントバンドルには含まれない
import type { Locale } from '@/lib/i18n';

const dictionaries = {
  en:    () => import('./dictionaries/en.json').then((m) => m.default),
  ja:    () => import('./dictionaries/ja.json').then((m) => m.default),
  'zh-CN': () => import('./dictionaries/zh-CN.json').then((m) => m.default),
  'zh-TW': () => import('./dictionaries/zh-TW.json').then((m) => m.default),
  ko:    () => import('./dictionaries/ko.json').then((m) => m.default),
  fr:    () => import('./dictionaries/fr.json').then((m) => m.default),
  de:    () => import('./dictionaries/de.json').then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<typeof dictionaries.en>>;

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
