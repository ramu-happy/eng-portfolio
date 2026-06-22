"use client";

import { useState, useRef, useTransition } from "react";
import { createProduct, deleteProduct } from "@/lib/actions";
import { Trash2, Plus, Loader2 } from "lucide-react";
import type { Product } from "@prisma/client";
import Image from "next/image";

type Props = {
  products: Product[];
};

// 新規プロダクト追加フォーム
function AddProductForm() {
  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [techStack, setTechStack] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // ローカルプレビュー用にObjectURLを生成（送信後に解放）
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("titleEn", titleEn);
    formData.append("description", description);
    formData.append("descriptionEn", descriptionEn);
    formData.append("techStack", techStack);
    formData.append("githubUrl", githubUrl);
    formData.append("demoUrl", demoUrl);
    if (fileRef.current?.files?.[0]) {
      formData.append("thumbnail", fileRef.current.files[0]);
    }

    await createProduct(formData);

    // フォームリセット
    setTitle("");
    setTitleEn("");
    setDescription("");
    setDescriptionEn("");
    setTechStack("");
    setGithubUrl("");
    setDemoUrl("");
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
    setSubmitting(false);
  }

  const inputClass =
    "w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent";

  return (
    <form onSubmit={handleSubmit} className="border border-[var(--border)] rounded-xl p-5 space-y-3">
      <h3 className="text-sm font-semibold text-[var(--foreground)] mb-4">新しいプロダクトを追加</h3>

      <div className="grid grid-cols-2 gap-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="タイトル *" className={inputClass} required />
        <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Title (English)" className={inputClass} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="説明文 *" rows={3} className={`${inputClass} resize-none`} required />
        <textarea value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} placeholder="Description (English)" rows={3} className={`${inputClass} resize-none`} />
      </div>
      <input
        value={techStack}
        onChange={(e) => setTechStack(e.target.value)}
        placeholder="技術スタック（カンマ区切り例: Next.js, TypeScript, Prisma）"
        className={inputClass}
      />
      <input
        value={githubUrl}
        onChange={(e) => setGithubUrl(e.target.value)}
        placeholder="GitHub URL（任意）"
        type="url"
        className={inputClass}
      />
      <input
        value={demoUrl}
        onChange={(e) => setDemoUrl(e.target.value)}
        placeholder="Demo URL（任意）"
        type="url"
        className={inputClass}
      />

      {/* サムネイルアップロード */}
      <div className="space-y-2">
        <label className="text-xs text-[var(--muted)]">サムネイル画像（任意）</label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="text-sm text-[var(--muted)] file:mr-3 file:py-1 file:px-3 file:rounded file:border file:border-[var(--border)] file:text-xs file:bg-[var(--surface)] file:cursor-pointer"
        />
        {preview && (
          <div className="relative w-40 aspect-video rounded overflow-hidden border border-[var(--border)]">
            <Image src={preview} alt="プレビュー" fill className="object-cover" />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        <Plus size={14} />
        {submitting ? "追加中..." : "追加"}
      </button>
    </form>
  );
}

// プロダクト1件の行表示
function parseJsonArray(json: string): string[] {
  try {
    return JSON.parse(json) as string[];
  } catch {
    return [];
  }
}

function ProductRow({ product }: { product: Product }) {
  const techStack = parseJsonArray(product.techStack);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm(`「${product.title}」を削除しますか？`)) return;
    startTransition(async () => {
      await deleteProduct(product.id);
    });
  }

  return (
    <div className="flex items-start gap-4 py-4 border-b border-[var(--border)] last:border-0">
      {/* サムネイル */}
      <div className="relative w-20 aspect-video rounded bg-[var(--surface)] border border-[var(--border)] overflow-hidden flex-shrink-0 flex items-center justify-center">
        {product.thumbnailPath ? (
          <Image src={product.thumbnailPath} alt={product.title} fill className="object-cover" />
        ) : (
          <span className="text-lg font-bold text-[var(--border)]">
            {product.title.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      {/* テキスト */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--foreground)] truncate">{product.title}</p>
        <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">{product.description}</p>
        {techStack.length > 0 && (
          <p className="text-xs text-[var(--muted)] mt-1">{techStack.join(", ")}</p>
        )}
      </div>

      <button
        onClick={handleDelete}
        disabled={isPending}
        className="text-[var(--muted)] hover:text-red-500 transition-colors p-1 flex-shrink-0 disabled:opacity-50"
        title="削除"
      >
        {isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
      </button>
    </div>
  );
}

export default function ProductsManager({ products }: Props) {
  return (
    <div className="space-y-6">
      <AddProductForm />

      {products.length > 0 && (
        <div className="border border-[var(--border)] rounded-xl px-5">
          {products.map((p) => (
            <ProductRow key={p.id} product={p} />
          ))}
        </div>
      )}

      {products.length === 0 && (
        <p className="text-sm text-[var(--muted)] text-center py-8">
          まだプロダクトがありません
        </p>
      )}
    </div>
  );
}
