// プロダクト管理ページ
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductsManager from "./ProductsManager";

export default async function ProductsAdminPage() {
  const products = await prisma.product.findMany({ orderBy: { order: "asc" } });

  return (
    <main className="max-w-3xl mx-auto px-6 pt-24 pb-16">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] mb-8 transition-colors"
      >
        <ArrowLeft size={14} />
        管理画面に戻る
      </Link>

      <h1 className="text-2xl font-bold mb-2 text-[var(--foreground)]">プロダクト</h1>
      <p className="text-sm text-[var(--muted)] mb-10">
        作ったプロダクトの追加・削除ができます
      </p>

      <ProductsManager products={products} />
    </main>
  );
}
