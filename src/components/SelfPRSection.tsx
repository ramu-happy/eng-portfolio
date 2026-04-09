// 自己PRセクション
// 最後に締めとして表示
import type { Profile } from "@prisma/client";
import type { Dictionary } from "@/app/[lang]/dictionaries";

type Props = {
  profile: Profile;
  dict: Dictionary;
};

export default function SelfPRSection({ profile, dict }: Props) {
  return (
    <section id="selfpr" className="py-16 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-8 text-[var(--foreground)]">
        {dict.sections.about}
      </h2>

      {/* 引用ブロック風（Notion的なスタイル） */}
      <div className="border-l-4 border-[var(--accent)] pl-6">
        <div className="space-y-4">
          {profile.selfPr.split("\n\n").map((para, i) => (
            <p key={i} className="text-[var(--foreground)] leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
