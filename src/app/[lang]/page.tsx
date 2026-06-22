// ロケール別ポートフォリオページ
// DBからデータを並列取得し、各セクションに辞書と一緒に渡す
// force-dynamic: 静的生成ではなく毎リクエストでDBを参照する（管理画面の編集を即反映するため）
export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getProfile } from '@/lib/queries';
import { isValidLocale } from '@/lib/i18n';
import { getDictionary } from './dictionaries';
import Hero from '@/components/Hero';
import SkillsSection from '@/components/SkillsSection';
import ExperienceSection from '@/components/ExperienceSection';
import CertificationsSection from '@/components/CertificationsSection';
import SelfPRSection from '@/components/SelfPRSection';
import ProductsSection from '@/components/ProductsSection';

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const [dict, profile, categories, experiences, certifications, products] =
    await Promise.all([
      getDictionary(lang),
      getProfile(),
      prisma.skillCategory.findMany({
        orderBy: { order: 'asc' },
        include: { skills: { orderBy: { order: 'asc' } } },
      }),
      prisma.workExperience.findMany({
        orderBy: { order: 'asc' },
        include: { projects: { orderBy: { order: 'asc' } } },
      }),
      prisma.certification.findMany({ orderBy: { order: 'asc' } }),
      prisma.product.findMany({ orderBy: { order: 'asc' } }),
    ]);

  if (!profile) {
    return (
      <main className="flex items-center justify-center min-h-screen">
        <p className="text-[var(--muted)]">{dict.noData}</p>
      </main>
    );
  }

  return (
    <main>
      <Hero profile={profile} dict={dict} lang={lang} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <SkillsSection categories={categories} dict={dict} lang={lang} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <ExperienceSection experiences={experiences} dict={dict} lang={lang} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <CertificationsSection certifications={certifications} dict={dict} lang={lang} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <SelfPRSection profile={profile} dict={dict} lang={lang} />
      <div className="max-w-3xl mx-auto border-t border-[var(--border)]" />
      <ProductsSection products={products} dict={dict} lang={lang} />
    </main>
  );
}
