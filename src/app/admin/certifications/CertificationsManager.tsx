"use client";

import { useState } from "react";
import { createCertification, deleteCertification } from "@/lib/actions";
import { Trash2 } from "lucide-react";
import type { Certification } from "@prisma/client";

type Props = {
  certifications: Certification[];
};

export default function CertificationsManager({ certifications }: Props) {
  const [newName, setNewName] = useState("");
  const [newAcquiredAt, setNewAcquiredAt] = useState("");
  const [pending, setPending] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setPending(true);
    await createCertification(newName.trim(), newAcquiredAt.trim() || undefined);
    setNewName("");
    setNewAcquiredAt("");
    setPending(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("削除しますか？")) return;
    await deleteCertification(id);
  }

  return (
    <div className="space-y-6">
      {/* 追加フォーム */}
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="資格名を入力"
          className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
          required
        />
        <input
          value={newAcquiredAt}
          onChange={(e) => setNewAcquiredAt(e.target.value)}
          placeholder="取得年月（例: 2023-04）"
          className="w-44 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
        />
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          追加
        </button>
      </form>

      {/* 資格一覧 */}
      <ul className="space-y-2">
        {certifications.map((cert) => (
          <li
            key={cert.id}
            className="flex items-center justify-between p-3 border border-[var(--border)] rounded-lg"
          >
            <div>
              <span className="text-sm text-[var(--foreground)]">{cert.name}</span>
              {cert.acquiredAt && (
                <span className="ml-2 text-xs text-[var(--muted)]">{cert.acquiredAt}</span>
              )}
            </div>
            <button
              onClick={() => handleDelete(cert.id)}
              className="text-[var(--muted)] hover:text-red-500 transition-colors p-1"
              title="削除"
            >
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
