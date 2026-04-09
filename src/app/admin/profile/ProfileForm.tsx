"use client";

import { useState } from "react";
import { updateProfile } from "@/lib/actions";
import type { Profile } from "@prisma/client";

type Props = {
  profile: Profile | null;
};

export default function ProfileForm({ profile }: Props) {
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setSaved(false);

    const form = new FormData(e.currentTarget);
    await updateProfile({
      nickname: form.get("nickname") as string,
      title: form.get("title") as string,
      yearsExp: Number(form.get("yearsExp")),
      summary: form.get("summary") as string,
      summaryEn: (form.get("summaryEn") as string) || undefined,
      selfPr: form.get("selfPr") as string,
      selfPrEn: (form.get("selfPrEn") as string) || undefined,
    });

    setPending(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Field label="ニックネーム" name="nickname" defaultValue={profile?.nickname} required />
      <Field label="タイトル" name="title" defaultValue={profile?.title} required />
      <Field label="経験年数" name="yearsExp" type="number" defaultValue={profile?.yearsExp?.toString()} required />

      {/* サマリー：日本語・英語を並べて入力 */}
      <div className="space-y-3">
        <Field label="サマリー（日本語）" name="summary" textarea defaultValue={profile?.summary} required rows={6} />
        <Field label="Summary (English)" name="summaryEn" textarea defaultValue={profile?.summaryEn ?? ""} rows={6} placeholder="Optional English version" />
      </div>

      {/* 自己PR */}
      <div className="space-y-3">
        <Field label="自己PR（日本語）" name="selfPr" textarea defaultValue={profile?.selfPr} required rows={4} />
        <Field label="Self PR (English)" name="selfPrEn" textarea defaultValue={profile?.selfPrEn ?? ""} rows={4} placeholder="Optional English version" />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="px-5 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {pending ? "保存中..." : "保存する"}
        </button>
        {saved && <span className="text-sm text-green-600">✓ 保存しました</span>}
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required,
  textarea,
  rows,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  textarea?: boolean;
  rows?: number;
  placeholder?: string;
}) {
  const inputClass =
    "w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent";

  return (
    <div>
      <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
        {label}
      </label>
      {textarea ? (
        <textarea
          name={name}
          defaultValue={defaultValue}
          required={required}
          rows={rows ?? 4}
          placeholder={placeholder}
          className={inputClass}
        />
      ) : (
        <input
          type={type}
          name={name}
          defaultValue={defaultValue}
          required={required}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
    </div>
  );
}
