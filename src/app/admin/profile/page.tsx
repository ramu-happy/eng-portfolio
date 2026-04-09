// プロフィール編集ページ
import { prisma } from "@/lib/prisma";
import ProfileForm from "./ProfileForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function AdminProfilePage() {
  const profile = await prisma.profile.findFirst();

  return (
    <main className="max-w-3xl mx-auto px-6 pt-24 pb-16">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] mb-8 transition-colors"
      >
        <ArrowLeft size={14} />
        管理画面に戻る
      </Link>
      <h1 className="text-2xl font-bold mb-8 text-[var(--foreground)]">
        プロフィール編集
      </h1>
      <ProfileForm profile={profile} />
    </main>
  );
}
