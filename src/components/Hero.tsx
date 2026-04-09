// ポートフォリオの第一印象を決めるヒーローセクション
// Notion風：余白重視・文字中心・シンプルな構成
import type { Profile } from "@prisma/client";
import type { Dictionary } from "@/app/[lang]/dictionaries";

type Props = {
  profile: Profile;
  dict: Dictionary;
};

export default function Hero({ profile, dict }: Props) {
  return (
    <section className="pt-24 pb-16 px-6 max-w-3xl mx-auto">
      <p className="text-sm font-mono text-[var(--muted)] mb-3 tracking-widest uppercase">
        {profile.nickname}
      </p>

      <h1 className="text-4xl font-bold text-[var(--foreground)] mb-4 leading-tight">
        {profile.title}
      </h1>

      <div className="inline-flex items-center gap-2 bg-[var(--surface)] border border-[var(--border)] rounded-full px-4 py-1.5 mb-8">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-sm text-[var(--muted)]">
          {profile.yearsExp}+ {dict.hero.yearsExp}
        </span>
      </div>

      <div className="text-[var(--foreground)] text-base space-y-3">
        {profile.summary.split("\n\n").map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </section>
  );
}
