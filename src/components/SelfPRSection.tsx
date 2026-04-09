import type { Profile } from "@prisma/client";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { pick } from "@/lib/locale-utils";

type Props = {
  profile: Profile;
  dict: Dictionary;
  lang: string;
};

export default function SelfPRSection({ profile, dict, lang }: Props) {
  return (
    <section id="selfpr" className="py-16 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-8 text-[var(--foreground)]">
        {dict.sections.about}
      </h2>

      <div className="border-l-4 border-[var(--accent)] pl-6">
        <div className="space-y-4">
          {pick(profile.selfPr, profile.selfPrEn, lang)
            .split("\n\n")
            .map((para, i) => (
              <p key={i} className="text-[var(--foreground)] leading-relaxed">
                {para}
              </p>
            ))}
        </div>
      </div>
    </section>
  );
}
