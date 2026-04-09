// ポートフォリオのメインページ
// Server ComponentとしてDB から直接データを取得し、各セクションに渡す
// クライアントサイドのfetchは不要（セキュアかつ高速）
import { prisma } from "@/lib/prisma";
import Hero from "@/components/Hero";
import SkillsSection from "@/components/SkillsSection";
import ExperienceSection from "@/components/ExperienceSection";
import CertificationsSection from "@/components/CertificationsSection";
import SelfPRSection from "@/components/SelfPRSection";
import ProductsSection from "@/components/ProductsSection";

export default async function Page() {
  // 全データを並列取得（Promiseを並行実行することで待ち時間を最小化）
  const [profile, categories, experiences, certifications, products] = await Promise.all([
    prisma.profile.findFirst(),
    prisma.skillCategory.findMany({
      orderBy: { order: "asc" },
      include: { skills: { orderBy: { order: "asc" } } },
    }),
    prisma.workExperience.findMany({
      orderBy: { order: "asc" },
      include: { projects: { orderBy: { order: "asc" } } },
    }),
    prisma.certification.findMany({ orderBy: { order: "asc" } }),
    prisma.product.findMany({ orderBy: { order: "asc" } }),
  ]);

  // プロフィールが未設定の場合はセットアップ案内を表示
  if (!profile) {
    return (
      <main className="flex items-center justify-center min-h-screen">
        <p className="text-[var(--muted)]">
          シードデータを投入してください：{" "}
          <code className="bg-[var(--surface)] px-2 py-1 rounded">
            npx tsx prisma/seed.ts
          </code>
        </p>
      </main>
    );
  }

  return (
    <main>
      {/* セクション間はボーダーで区切る（Notion風） */}
      <Hero profile={profile} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <SkillsSection categories={categories} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <ExperienceSection experiences={experiences} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <CertificationsSection certifications={certifications} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <SelfPRSection profile={profile} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <ProductsSection products={products} />
    </main>
  );
}
