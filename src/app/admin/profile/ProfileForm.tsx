"use client";

// プロフィール編集フォーム
// "use client"が必要な理由：フォームのstateとsubmitハンドラが必要なため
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
      selfPr: form.get("selfPr") as string,
    });

    setPending(false);
    setSaved(true);
    // 3秒後に保存完了メッセージを消す
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Field label="ニックネーム" name="nickname" defaultValue={profile?.nickname} required />
      <Field label="タイトル" name="title" defaultValue={profile?.title} required />
      <Field label="経験年数" name="yearsExp" type="number" defaultValue={profile?.yearsExp?.toString()} required />
      <Field label="サマリー" name="summary" textarea defaultValue={profile?.summary} required rows={6} />
      <Field label="自己PR" name="selfPr" textarea defaultValue={profile?.selfPr} required rows={4} />

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="px-5 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {pending ? "保存中..." : "保存する"}
        </button>
        {saved && (
          <span className="text-sm text-green-600">✓ 保存しました</span>
        )}
      </div>
    </form>
  );
}

// テキスト入力・テキストエリアの共通フィールドコンポーネント
function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required,
  textarea,
  rows,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  textarea?: boolean;
  rows?: number;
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
          className={inputClass}
        />
      ) : (
        <input
          type={type}
          name={name}
          defaultValue={defaultValue}
          required={required}
          className={inputClass}
        />
      )}
    </div>
  );
}
