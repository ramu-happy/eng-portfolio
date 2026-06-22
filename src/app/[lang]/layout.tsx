// ロケール別レイアウト
// <html lang> を動的に設定し、Navbar・Footerを提供する
// なぜroot layoutではなくここに置くか：admin配下はNavbar不要なため分離した
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES, isValidLocale } from '@/lib/i18n';
import { getDictionary } from './dictionaries';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import { pick } from '@/lib/locale-utils';

// ビルド時に全ロケールの静的パラメータを生成
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// メタデータをDBのプロフィール情報から動的生成
// なぜgenerateMetadataを使うか：nickname・titleはDBで管理するため静的に書けない
export async function generateMetadata(): Promise<Metadata> {
  const profile = await prisma.profile.findFirst();
  if (!profile) return { title: 'Engineer Portfolio' };
  return {
    title: `${profile.nickname} | ${profile.title}`,
    description: profile.summary.split('\n')[0],
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const [dict, profile] = await Promise.all([
    getDictionary(lang),
    prisma.profile.findFirst(),
  ]);

  return (
    <>
      <Navbar lang={lang} dict={dict} nickname={pick(profile?.nickname ?? '', profile?.nicknameEn, lang)} />
      {children}
      <footer className="py-8 px-6 border-t border-[var(--border)] mt-16">
        <p className="text-center text-xs text-[var(--muted)]">
          © {new Date().getFullYear()} · {dict.footer.builtWith}
        </p>
      </footer>
    </>
  );
}
