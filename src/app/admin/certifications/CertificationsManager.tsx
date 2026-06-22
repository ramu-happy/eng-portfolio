"use client";

import { useState, useTransition } from "react";
import { createCertification, updateCertification, deleteCertification, reorderCertifications } from "@/lib/actions";
import { Trash2, Pencil, Check, X, ChevronUp, ChevronDown, Loader2 } from "lucide-react";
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
  reordering,
}: {
  cert: Certification;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  reordering: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditState>({
    name: cert.name,
    nameEn: cert.nameEn ?? "",
    acquiredAt: cert.acquiredAt ?? "",
  });
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    if (!form.name.trim()) return;
    startTransition(async () => {
      await updateCertification(cert.id, {
        name: form.name.trim(),
        nameEn: form.nameEn.trim() || undefined,
        acquiredAt: form.acquiredAt.trim() || undefined,
      });
      setEditing(false);
    });
  }

  function handleCancel() {
    setForm({ name: cert.name, nameEn: cert.nameEn ?? "", acquiredAt: cert.acquiredAt ?? "" });
    setEditing(false);
  }

  function handleDelete() {
    if (!confirm("削除しますか？")) return;
    startTransition(async () => {
      await deleteCertification(cert.id);
    });
  }

  const busy = isPending || reordering;

  if (editing) {
    return (
      <li className={`p-3 border border-[var(--accent)] rounded-lg space-y-2 transition-opacity ${isPending ? "opacity-60 pointer-events-none" : ""}`}>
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
            disabled={isPending}
            className="flex items-center gap-1 px-3 py-1 text-xs bg-[var(--accent)] text-white rounded hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isPending ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
            保存
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className={`flex items-center justify-between p-3 border border-[var(--border)] rounded-lg transition-opacity ${busy ? "opacity-60 pointer-events-none" : ""}`}>
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex flex-col">
          <button onClick={onMoveUp} disabled={isFirst || busy} className="text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-20 transition-colors">
            <ChevronUp size={14} />
          </button>
          <button onClick={onMoveDown} disabled={isLast || busy} className="text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-20 transition-colors">
            <ChevronDown size={14} />
          </button>
        </div>
        <div className="min-w-0">
          <span className="text-sm text-[var(--foreground)]">{cert.name}</span>
          {cert.nameEn && <span className="ml-2 text-xs text-[var(--muted)]">{cert.nameEn}</span>}
          {cert.acquiredAt && <span className="ml-2 text-xs text-[var(--muted)]">{cert.acquiredAt}</span>}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button onClick={() => setEditing(true)} disabled={busy} className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors p-1 disabled:opacity-50" title="編集">
          <Pencil size={14} />
        </button>
        <button onClick={handleDelete} disabled={busy} className="text-[var(--muted)] hover:text-red-500 transition-colors p-1 disabled:opacity-50" title="削除">
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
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
  const [isPending, startTransition] = useTransition();
  const [isReordering, startReorder] = useTransition();

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    startTransition(async () => {
      await createCertification(newName.trim(), newAcquiredAt.trim() || undefined, newNameEn.trim() || undefined);
      setNewName("");
      setNewNameEn("");
      setNewAcquiredAt("");
    });
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...list];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    setList(next);
    startReorder(async () => {
      await reorderCertifications(next.map((c) => c.id));
    });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="space-y-2">
        <div className="flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="資格名（日本語）"
            disabled={isPending}
            className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:opacity-50"
            required
          />
          <input
            value={newAcquiredAt}
            onChange={(e) => setNewAcquiredAt(e.target.value)}
            placeholder="取得年月（例: 2023-04）"
            disabled={isPending}
            className="w-44 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:opacity-50"
          />
        </div>
        <div className="flex gap-2">
          <input
            value={newNameEn}
            onChange={(e) => setNewNameEn(e.target.value)}
            placeholder="Certification name (English)"
            disabled={isPending}
            className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            追加
          </button>
        </div>
      </form>

      <ul className="space-y-2">
        {list.map((cert, i) => (
          <CertificationRow
            key={cert.id}
            cert={cert}
            isFirst={i === 0}
            isLast={i === list.length - 1}
            onMoveUp={() => move(i, -1)}
            onMoveDown={() => move(i, 1)}
            reordering={isReordering}
          />
        ))}
      </ul>
    </div>
  );
}
