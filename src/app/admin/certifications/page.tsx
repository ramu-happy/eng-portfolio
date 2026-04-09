// 資格管理ページ
import { prisma } from "@/lib/prisma";
import CertificationsManager from "./CertificationsManager";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function AdminCertificationsPage() {
  const certifications = await prisma.certification.findMany({
    orderBy: { order: "asc" },
  });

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
        資格管理
      </h1>
      <CertificationsManager certifications={certifications} />
    </main>
  );
}
