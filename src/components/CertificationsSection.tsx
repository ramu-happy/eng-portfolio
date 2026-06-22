// 資格セクション
// シンプルなリスト表示（Notion的なチェックリスト風）
import { CheckCircle } from "lucide-react";
import type { Certification } from "@prisma/client";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { pick } from "@/lib/locale-utils";

type Props = {
  certifications: Certification[];
  dict: Dictionary;
  lang: string;
};

export default function CertificationsSection({ certifications, dict, lang }: Props) {
  return (
    <section id="certifications" className="py-16 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-10 text-[var(--foreground)]">
        {dict.sections.certifications}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {certifications.map((cert) => (
          <div
            key={cert.id}
            className="flex items-center gap-3 p-3 rounded-lg border border-[var(--border)] bg-[var(--surface)]"
          >
            <CheckCircle size={16} className="text-[var(--accent)] shrink-0" />
            <div>
              <span className="text-sm text-[var(--foreground)]">{pick(cert.name, cert.nameEn, lang)}</span>
              {cert.acquiredAt && (
                <p className="text-xs text-[var(--muted)] mt-0.5">{cert.acquiredAt}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
