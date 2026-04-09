// スキルセクション
// レベルを1〜5のドットで表現（一目でわかる可視化）
import type { Skill, SkillCategory } from "@prisma/client";

type CategoryWithSkills = SkillCategory & { skills: Skill[] };

type Props = {
  categories: CategoryWithSkills[];
};

// スキルレベルをドットで表示するコンポーネント
function SkillLevel({ level }: { level: number }) {
  return (
    <div className="flex gap-1 items-center">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`w-2 h-2 rounded-full ${
            i < level ? "bg-[var(--accent)]" : "bg-[var(--border)]"
          }`}
        />
      ))}
    </div>
  );
}

export default function SkillsSection({ categories }: Props) {
  return (
    <section id="skills" className="py-16 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-10 text-[var(--foreground)]">
        Skills
      </h2>

      <div className="space-y-10">
        {categories.map((cat) => (
          <div key={cat.id}>
            {/* カテゴリ名 */}
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)] mb-4">
              {cat.name}
            </h3>

            {/* スキル一覧 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cat.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="flex items-center justify-between py-2 border-b border-[var(--border)]"
                >
                  <span className="text-sm text-[var(--foreground)]">
                    {skill.name}
                  </span>
                  <SkillLevel level={skill.level} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
