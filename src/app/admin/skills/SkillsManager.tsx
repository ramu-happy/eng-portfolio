"use client";

import { useState } from "react";
import {
  createSkillCategory,
  deleteSkillCategory,
  createSkill,
  updateSkill,
  deleteSkill,
} from "@/lib/actions";
import { Trash2, Plus, ChevronDown, ChevronUp } from "lucide-react";
import type { Skill, SkillCategory } from "@prisma/client";

type CategoryWithSkills = SkillCategory & { skills: Skill[] };

type Props = {
  categories: CategoryWithSkills[];
};

// スキルレベルを選択するセレクトボックス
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

// カテゴリ内のスキル一覧と追加フォーム
function CategoryBlock({ category }: { category: CategoryWithSkills }) {
  const [open, setOpen] = useState(true);
  const [newName, setNewName] = useState("");
  const [newLevel, setNewLevel] = useState(3);

  async function handleAddSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await createSkill({ categoryId: category.id, name: newName.trim(), level: newLevel });
    setNewName("");
    setNewLevel(3);
  }

  async function handleDeleteCategory() {
    if (!confirm(`カテゴリ「${category.name}」とすべてのスキルを削除しますか？`)) return;
    await deleteSkillCategory(category.id);
  }

  return (
    <div className="border border-[var(--border)] rounded-xl overflow-hidden">
      {/* カテゴリヘッダー */}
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
          className="text-[var(--muted)] hover:text-red-500 transition-colors p-1"
          title="カテゴリを削除"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {open && (
        <div className="p-4 space-y-2">
          {/* スキル一覧 */}
          {category.skills.map((skill) => (
            <SkillRow key={skill.id} skill={skill} />
          ))}

          {/* スキル追加フォーム */}
          <form onSubmit={handleAddSkill} className="flex gap-2 pt-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="スキル名"
              className="flex-1 border border-[var(--border)] rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
              required
            />
            <LevelSelect value={newLevel} onChange={setNewLevel} />
            <button
              type="submit"
              className="px-3 py-1.5 bg-[var(--surface)] border border-[var(--border)] rounded text-sm hover:bg-[var(--border)] transition-colors"
            >
              <Plus size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// スキル1行（インライン編集対応）
function SkillRow({ skill }: { skill: Skill }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(skill.name);
  const [level, setLevel] = useState(skill.level);

  async function handleSave() {
    await updateSkill(skill.id, { name, level });
    setEditing(false);
  }

  async function handleDelete() {
    if (!confirm(`「${skill.name}」を削除しますか？`)) return;
    await deleteSkill(skill.id);
  }

  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-[var(--accent)] rounded px-2 py-1 text-sm focus:outline-none"
        />
        <LevelSelect value={level} onChange={setLevel} />
        <button onClick={handleSave} className="text-xs text-[var(--accent)] font-medium">
          保存
        </button>
        <button onClick={() => setEditing(false)} className="text-xs text-[var(--muted)]">
          取消
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between py-1.5 border-b border-[var(--border)] last:border-0">
      <button
        onClick={() => setEditing(true)}
        className="text-sm text-[var(--foreground)] hover:text-[var(--accent)] transition-colors text-left"
      >
        {skill.name}
        <span className="ml-2 text-xs text-[var(--muted)]">Lv.{skill.level}</span>
      </button>
      <button
        onClick={handleDelete}
        className="text-[var(--muted)] hover:text-red-500 transition-colors p-1"
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
}

export default function SkillsManager({ categories }: Props) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryNameEn, setNewCategoryNameEn] = useState("");

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    await createSkillCategory(newCategoryName.trim(), newCategoryNameEn.trim() || undefined);
    setNewCategoryName("");
    setNewCategoryNameEn("");
  }

  return (
    <div className="space-y-4">
      {/* カテゴリ追加フォーム */}
      <form onSubmit={handleAddCategory} className="flex gap-2">
        <input
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="カテゴリ名（日本語）"
          className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
          required
        />
        <input
          value={newCategoryNameEn}
          onChange={(e) => setNewCategoryNameEn(e.target.value)}
          placeholder="Category name (EN)"
          className="flex-1 border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 transition-opacity"
        >
          カテゴリ追加
        </button>
      </form>

      {/* カテゴリ一覧 */}
      <div className="space-y-3">
        {categories.map((cat) => (
          <CategoryBlock key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  );
}
