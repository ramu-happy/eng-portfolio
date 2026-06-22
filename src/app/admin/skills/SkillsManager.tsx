"use client";

import { useState, useTransition } from "react";
import {
  createSkillCategory,
  deleteSkillCategory,
  createSkill,
  updateSkill,
  deleteSkill,
} from "@/lib/actions";
import { Trash2, Plus, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import type { Skill, SkillCategory } from "@prisma/client";

type CategoryWithSkills = SkillCategory & { skills: Skill[] };

type Props = {
  categories: CategoryWithSkills[];
};

function LevelSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="border border-[var(--border)] rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
    >
      {[1, 2, 3, 4, 5].map((v) => (
        <option key={v} value={v}>
          Lv.{v}
        </option>
      ))}
    </select>
  );
}

function CategoryBlock({ category }: { category: CategoryWithSkills }) {
  const [open, setOpen] = useState(true);
  const [newName, setNewName] = useState("");
  const [newLevel, setNewLevel] = useState(3);
  const [isPending, startTransition] = useTransition();

  function handleAddSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    startTransition(async () => {
      await createSkill({ categoryId: category.id, name: newName.trim(), level: newLevel });
      setNewName("");
      setNewLevel(3);
    });
  }

  function handleDeleteCategory() {
    if (!confirm(`カテゴリ「${category.name}」とすべてのスキルを削除しますか？`)) return;
    startTransition(async () => {
      await deleteSkillCategory(category.id);
    });
  }

  return (
    <div className={`border border-[var(--border)] rounded-xl overflow-hidden transition-opacity ${isPending ? "opacity-60 pointer-events-none" : ""}`}>
      <div className="flex items-center justify-between px-4 py-3 bg-[var(--surface)]">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]"
        >
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {category.name}
          <span className="text-xs font-normal text-[var(--muted)]">
            ({category.skills.length})
          </span>
        </button>
        <button
          onClick={handleDeleteCategory}
          disabled={isPending}
          className="text-[var(--muted)] hover:text-red-500 transition-colors p-1"
          title="カテゴリを削除"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
        </button>
      </div>

      {open && (
        <div className="p-4 space-y-2">
          {category.skills.map((skill) => (
            <SkillRow key={skill.id} skill={skill} />
          ))}

          <form onSubmit={handleAddSkill} className="flex gap-2 pt-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="スキル名"
              disabled={isPending}
              className="flex-1 border border-[var(--border)] rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)] disabled:opacity-50"
              required
            />
            <LevelSelect value={newLevel} onChange={setNewLevel} />
            <button
              type="submit"
              disabled={isPending}
              className="px-3 py-1.5 bg-[var(--surface)] border border-[var(--border)] rounded text-sm hover:bg-[var(--border)] transition-colors disabled:opacity-50"
            >
              {isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function SkillRow({ skill }: { skill: Skill }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(skill.name);
  const [level, setLevel] = useState(skill.level);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      await updateSkill(skill.id, { name, level });
      setEditing(false);
    });
  }

  function handleDelete() {
    if (!confirm(`「${skill.name}」を削除しますか？`)) return;
    startTransition(async () => {
      await deleteSkill(skill.id);
    });
  }

  if (editing) {
    return (
      <div className={`flex items-center gap-2 transition-opacity ${isPending ? "opacity-60 pointer-events-none" : ""}`}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-[var(--accent)] rounded px-2 py-1 text-sm focus:outline-none"
        />
        <LevelSelect value={level} onChange={setLevel} />
        <button
          onClick={handleSave}
          disabled={isPending}
          className="flex items-center gap-1 text-xs text-[var(--accent)] font-medium disabled:opacity-50"
        >
          {isPending && <Loader2 size={12} className="animate-spin" />}
          保存
        </button>
        <button
          onClick={() => setEditing(false)}
          disabled={isPending}
          className="text-xs text-[var(--muted)] disabled:opacity-50"
        >
          取消
        </button>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-between py-1.5 border-b border-[var(--border)] last:border-0 transition-opacity ${isPending ? "opacity-60 pointer-events-none" : ""}`}>
      <button
        onClick={() => setEditing(true)}
        className="text-sm text-[var(--foreground)] hover:text-[var(--accent)] transition-colors text-left"
      >
        {skill.name}
        <span className="ml-2 text-xs text-[var(--muted)]">Lv.{skill.level}</span>
      </button>
      <button
        onClick={handleDelete}
        disabled={isPending}
        className="text-[var(--muted)] hover:text-red-500 transition-colors p-1 disabled:opacity-50"
      >
        {isPending ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
      </button>
    </div>
  );
}

export default function SkillsManager({ categories }: Props) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryNameEn, setNewCategoryNameEn] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    startTransition(async () => {
      await createSkillCategory(newCategoryName.trim(), newCategoryNameEn.trim() || undefined);
      setNewCategoryName("");
      setNewCategoryNameEn("");
    });
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleAddCategory} className="flex gap-2">
        <input
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="カテゴリ名（日本語）"
          disabled={isPending}
          className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:opacity-50"
          required
        />
        <input
          value={newCategoryNameEn}
          onChange={(e) => setNewCategoryNameEn(e.target.value)}
          placeholder="Category name (EN)"
          disabled={isPending}
          className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isPending && <Loader2 size={14} className="animate-spin" />}
          カテゴリ追加
        </button>
      </form>

      <div className="space-y-3">
        {categories.map((cat) => (
          <CategoryBlock key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  );
}
