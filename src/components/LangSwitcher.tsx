"use client";

// 言語切替コンポーネント
// selectで選択すると /{locale} にナビゲートする（シンプルさ優先でトップページ遷移）
import { useRouter } from "next/navigation";
import { LOCALE_LABELS } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

type Props = {
  currentLang: Locale;
  ariaLabel: string;
};

export default function LangSwitcher({ currentLang, ariaLabel }: Props) {
  const router = useRouter();

  return (
    <select
      value={currentLang}
      onChange={(e) => router.push(`/${e.target.value}`)}
      className="text-xs text-[var(--muted)] bg-transparent border border-[var(--border)] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[var(--accent)] cursor-pointer"
      aria-label={ariaLabel}
    >
      {(Object.entries(LOCALE_LABELS) as [Locale, string][]).map(([locale, label]) => (
        <option key={locale} value={locale}>
          {label}
        </option>
      ))}
    </select>
  );
}
