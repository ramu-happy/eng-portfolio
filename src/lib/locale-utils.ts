/**
 * ロケール別テキスト選択ユーティリティ
 *
 * なぜこのヘルパーを作るか：
 * 日本語をプライマリ、英語をオプションとし、
 * ja 以外のロケールでは英語版を優先して表示するため。
 * zh-CN / ko / fr / de でも英語にフォールバックする（英語は共通語として機能する）。
 */

/** 単一テキストのロケール選択 */
export function pick(
  primary: string,
  english: string | null | undefined,
  lang: string
): string {
  if (lang !== "ja" && english?.trim()) return english.trim();
  return primary;
}

/** JSON配列フィールドのロケール選択（パースまで行う） */
export function pickArr(
  primary: string,
  english: string | null | undefined,
  lang: string
): string[] {
  const source = lang !== "ja" && english?.trim() ? english : primary;
  try {
    return JSON.parse(source) as string[];
  } catch {
    return [];
  }
}
