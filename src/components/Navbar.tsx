// ナビゲーションバー
// "use client"が必要な理由：スクロール位置に応じてスタイルを変えるため
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Settings } from "lucide-react";
import LangSwitcher from "@/components/LangSwitcher";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "@/app/[lang]/dictionaries";

type Props = {
  lang: Locale;
  dict: Dictionary;
  nickname: string;
};

export default function Navbar({ lang, dict, nickname }: Props) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: dict.nav.skills, href: "#skills" },
    { label: dict.nav.experience, href: "#experience" },
    { label: dict.nav.certifications, href: "#certifications" },
    { label: dict.nav.about, href: "#selfpr" },
    { label: dict.nav.products, href: "#products" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/90 backdrop-blur-sm border-b border-[var(--border)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* ロゴ：ロケールプレフィックス付きのトップページへ */}
        <Link
          href={`/${lang}`}
          className="text-sm font-semibold text-[var(--foreground)]"
        >
          {nickname || 'portfolio'}
        </Link>

        <div className="flex items-center gap-4">
          {/* ナビリンク */}
          <div className="hidden sm:flex items-center gap-5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* 言語切替 */}
          <LangSwitcher currentLang={lang} ariaLabel={dict.nav.langSelect} />

          {/* 管理画面への導線 */}
          <Link
            href="/admin"
            className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            title="管理画面"
          >
            <Settings size={16} />
          </Link>
        </div>
      </div>
    </nav>
  );
}
