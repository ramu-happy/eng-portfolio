// プロダクト一覧セクション
// Notion風カードグリッドで表示。サムネなしの場合はプレースホルダーを表示
import type { Product } from "@prisma/client";
import { GitFork, ExternalLink } from "lucide-react";
import Image from "next/image";

type Props = {
  products: Product[];
};

function TechTag({ name }: { name: string }) {
  return (
    <span className="px-2 py-0.5 text-xs rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)]">
      {name}
    </span>
  );
}

function ProductCard({ product }: { product: Product }) {
  const techStack: string[] = JSON.parse(product.techStack);

  return (
    <div className="flex flex-col border border-[var(--border)] rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
      {/* サムネイル */}
      <div className="relative w-full aspect-video bg-[var(--surface)] flex items-center justify-center">
        {product.thumbnailPath ? (
          <Image
            src={product.thumbnailPath}
            alt={product.title}
            fill
            className="object-cover"
          />
        ) : (
          // サムネなしの場合はタイトルイニシャルをプレースホルダーとして表示
          <span className="text-3xl font-bold text-[var(--border)]">
            {product.title.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      {/* テキスト部分 */}
      <div className="flex flex-col gap-3 p-5 flex-1">
        <h3 className="font-semibold text-[var(--foreground)]">{product.title}</h3>
        <p className="text-sm text-[var(--muted)] leading-relaxed flex-1">
          {product.description}
        </p>

        {/* 技術スタックタグ */}
        {techStack.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {techStack.map((t) => (
              <TechTag key={t} name={t} />
            ))}
          </div>
        )}

        {/* リンク */}
        {(product.githubUrl || product.demoUrl) && (
          <div className="flex gap-3 pt-1">
            {product.githubUrl && (
              <a
                href={product.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                <GitFork size={13} />
                GitHub
              </a>
            )}
            {product.demoUrl && (
              <a
                href={product.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-[var(--accent)] hover:opacity-80 transition-opacity"
              >
                <ExternalLink size={13} />
                Demo
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductsSection({ products }: Props) {
  if (products.length === 0) return null;

  return (
    <section id="products" className="py-16 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-10 text-[var(--foreground)]">Products</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
