// ポートフォリオの第一印象を決めるヒーローセクション
// Notion風：余白重視・文字中心・シンプルな構成
import type { Profile } from "@prisma/client";

type Props = {
  profile: Profile;
};

export default function Hero({ profile }: Props) {
  return (
    <section className="pt-24 pb-16 px-6 max-w-3xl mx-auto">
      {/* ニックネーム */}
      <p className="text-sm font-mono text-[var(--muted)] mb-3 tracking-widest uppercase">
        {profile.nickname}
      </p>

      {/* タイトル */}
      <h1 className="text-4xl font-bold text-[var(--foreground)] mb-4 leading-tight">
        {profile.title}
      </h1>

      {/* 経験年数バッジ */}
      <div className="inline-flex items-center gap-2 bg-[var(--surface)] border border-[var(--border)] rounded-full px-4 py-1.5 mb-8">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-sm text-[var(--muted)]">
          {profile.yearsExp}+ years experience
        </span>
      </div>

      {/* サマリー（改行を<br>に変換） */}
      <div className="text-[var(--foreground)] text-base space-y-3">
        {profile.summary.split("\n\n").map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </section>
  );
}
