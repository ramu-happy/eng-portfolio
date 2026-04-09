// 管理画面トップ
// 各コンテンツ管理ページへのナビゲーション
import Link from "next/link";
import { User, Code2, Briefcase, Award, Layers, ArrowLeft, LogOut } from "lucide-react";
import { logout } from "@/lib/actions";

const MENU = [
  {
    href: "/admin/profile",
    icon: User,
    label: "プロフィール",
    description: "名前・タイトル・サマリー・自己PRを編集",
  },
  {
    href: "/admin/skills",
    icon: Code2,
    label: "スキル",
    description: "スキルカテゴリとスキルレベルを管理",
  },
  {
    href: "/admin/experience",
    icon: Briefcase,
    label: "職務経歴",
    description: "職務経歴とプロジェクトを追加・編集",
  },
  {
    href: "/admin/certifications",
    icon: Award,
    label: "資格",
    description: "保有資格の追加・削除",
  },
  {
    href: "/admin/products",
    icon: Layers,
    label: "プロダクト",
    description: "作ったプロダクトの追加・削除",
  },
];

export default function AdminPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 pt-24 pb-16">
      {/* 戻るリンク */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] mb-8 transition-colors"
      >
        <ArrowLeft size={14} />
        ポートフォリオに戻る
      </Link>

      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-[var(--foreground)]">管理画面</h1>
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            <LogOut size={13} />
            ログアウト
          </button>
        </form>
      </div>
      <p className="text-sm text-[var(--muted)] mb-10">
        コンテンツの追加・編集・削除ができます
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {MENU.map(({ href, icon: Icon, label, description }) => (
          <Link
            key={href}
            href={href}
            className="flex items-start gap-4 p-5 border border-[var(--border)] rounded-xl hover:bg-[var(--surface)] transition-colors"
          >
            <div className="p-2 bg-[var(--surface)] rounded-lg border border-[var(--border)]">
              <Icon size={18} className="text-[var(--accent)]" />
            </div>
            <div>
              <p className="font-semibold text-sm text-[var(--foreground)]">
                {label}
              </p>
              <p className="text-xs text-[var(--muted)] mt-0.5">{description}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
