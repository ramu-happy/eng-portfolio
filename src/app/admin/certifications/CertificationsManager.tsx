"use client";

import { useState } from "react";
import { createCertification, updateCertification, deleteCertification, reorderCertifications } from "@/lib/actions";
import { Trash2, Pencil, Check, X, ChevronUp, ChevronDown } from "lucide-react";
import type { Certification } from "@prisma/client";

type Props = {
  certifications: Certification[];
};

type EditState = {
  name: string;
  nameEn: string;
  acquiredAt: string;
};

function CertificationRow({
  cert,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
}: {
  cert: Certification;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditState>({
    name: cert.name,
    nameEn: cert.nameEn ?? "",
    acquiredAt: cert.acquiredAt ?? "",
  });
  const [pending, setPending] = useState(false);

  async function handleSave() {
    if (!form.name.trim()) return;
    setPending(true);
    await updateCertification(cert.id, {
      name: form.name.trim(),
      nameEn: form.nameEn.trim() || undefined,
      acquiredAt: form.acquiredAt.trim() || undefined,
    });
    setPending(false);
    setEditing(false);
  }

  function handleCancel() {
    setForm({ name: cert.name, nameEn: cert.nameEn ?? "", acquiredAt: cert.acquiredAt ?? "" });
    setEditing(false);
  }

  async function handleDelete() {
    if (!confirm("削除しますか？")) return;
    await deleteCertification(cert.id);
  }

  if (editing) {
    return (
      <li className="p-3 border border-[var(--accent)] rounded-lg space-y-2">
        <div className="flex gap-2">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="資格名（日本語）"
            className="flex-1 border border-[var(--border)] rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
          />
          <input
            value={form.acquiredAt}
            onChange={(e) => setForm({ ...form, acquiredAt: e.target.value })}
            placeholder="取得年月（例: 2023-04）"
            className="w-40 border border-[var(--border)] rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
          />
        </div>
        <input
          value={form.nameEn}
          onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
          placeholder="Certification name (English)"
          className="w-full border border-[var(--border)] rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
        <div className="flex gap-2 justify-end">
          <button
            onClick={handleCancel}
            className="flex items-center gap-1 px-3 py-1 text-xs text-[var(--muted)] border border-[var(--border)] rounded hover:bg-[var(--surface)] transition-colors"
          >
            <X size={12} /> キャンセル
          </button>
          <button
            onClick={handleSave}
            disabled={pending}
            className="flex items-center gap-1 px-3 py-1 text-xs bg-[var(--accent)] text-white rounded hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <Check size={12} /> 保存
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between p-3 border border-[var(--border)] rounded-lg">
      <div className="flex items-center gap-2 min-w-0">
        {/* 並べ替えボタン */}
        <div className="flex flex-col">
          <button
            onClick={onMoveUp}
            disabled={isFirst}
            className="text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-20 transition-colors"
          >
            <ChevronUp size={14} />
          </button>
          <button
            onClick={onMoveDown}
            disabled={isLast}
            className="text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-20 transition-colors"
          >
            <ChevronDown size={14} />
          </button>
        </div>
        <div className="min-w-0">
          <span className="text-sm text-[var(--foreground)]">{cert.name}</span>
          {cert.nameEn && (
            <span className="ml-2 text-xs text-[var(--muted)]">{cert.nameEn}</span>
          )}
          {cert.acquiredAt && (
            <span className="ml-2 text-xs text-[var(--muted)]">{cert.acquiredAt}</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => setEditing(true)}
          className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors p-1"
          title="編集"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={handleDelete}
          className="text-[var(--muted)] hover:text-red-500 transition-colors p-1"
          title="削除"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </li>
  );
}

export default function CertificationsManager({ certifications: initial }: Props) {
  const [list, setList] = useState(initial);
  const [newName, setNewName] = useState("");
  const [newNameEn, setNewNameEn] = useState("");
  const [newAcquiredAt, setNewAcquiredAt] = useState("");
  const [pending, setPending] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setPending(true);
    await createCertification(newName.trim(), newAcquiredAt.trim() || undefined, newNameEn.trim() || undefined);
    setNewName("");
    setNewNameEn("");
    setNewAcquiredAt("");
    setPending(false);
  }

  async function move(index: number, direction: -1 | 1) {
    const next = [...list];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    setList(next);
    await reorderCertifications(next.map((c) => c.id));
  }

  return (
    <div className="space-y-6">
      {/* 追加フォーム */}
      <form onSubmit={handleAdd} className="space-y-2">
        <div className="flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="資格名（日本語）"
            className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
            required
          />
          <input
            value={newAcquiredAt}
            onChange={(e) => setNewAcquiredAt(e.target.value)}
            placeholder="取得年月（例: 2023-04）"
            className="w-44 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          <input
            value={newNameEn}
            onChange={(e) => setNewNameEn(e.target.value)}
            placeholder="Certification name (English)"
            className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
          />
          <button
            type="submit"
            disabled={pending}
            className="px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            追加
          </button>
        </div>
      </form>

      {/* 資格一覧 */}
      <ul className="space-y-2">
        {list.map((cert, i) => (
          <CertificationRow
            key={cert.id}
            cert={cert}
            isFirst={i === 0}
            isLast={i === list.length - 1}
            onMoveUp={() => move(i, -1)}
            onMoveDown={() => move(i, 1)}
          />
        ))}
      </ul>
    </div>
  );
}
