// ナビゲーションバー
// シンプルなアンカーリンク + 管理画面への導線
// "use client"が必要な理由：スクロール位置に応じてスタイルを変えるため
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Settings } from "lucide-react";

const NAV_LINKS = [
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Certifications", href: "#certifications" },
  { label: "About", href: "#selfpr" },
];

export default function Navbar() {
  // スクロールで背景を出す（白紙のように見せたい = 最初は背景なし）
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/90 backdrop-blur-sm border-b border-[var(--border)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* ロゴ / サイト名 */}
        <Link
          href="/"
          className="text-sm font-semibold text-[var(--foreground)]"
        >
          kyu
        </Link>

        {/* ナビリンク */}
        <div className="flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors hidden sm:block"
            >
              {link.label}
            </a>
          ))}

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
