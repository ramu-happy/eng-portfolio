"use client";

import { useState } from "react";
import {
  createWorkExperience,
  deleteWorkExperience,
  createProject,
  deleteProject,
} from "@/lib/actions";
import { Trash2, Plus, ChevronDown, ChevronUp } from "lucide-react";
import type { Project, WorkExperience } from "@prisma/client";

type ExperienceWithProjects = WorkExperience & { projects: Project[] };

type Props = {
  experiences: ExperienceWithProjects[];
};

// JSON文字列をパースして配列を返す
function parseJsonArray(json: string): string[] {
  try {
    return JSON.parse(json) as string[];
  } catch {
    return [];
  }
}

// テキストエリア1つで「改行区切りのリスト」を入力させる共通コンポーネント
// 複雑なUIを避けシンプルさを優先（設計思想①）
function ListTextarea({
  label,
  name,
  placeholder,
}: {
  label: string;
  name: string;
  placeholder: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[var(--muted)] mb-1">
        {label}
        <span className="ml-1 font-normal">（1行1項目）</span>
      </label>
      <textarea
        name={name}
        placeholder={placeholder}
        rows={3}
        className="w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
      />
    </div>
  );
}

// プロジェクト追加フォーム
function AddProjectForm({ workExperienceId }: { workExperienceId: number }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const form = new FormData(e.currentTarget);

    // 改行区切りのテキストを配列に変換
    const toArray = (key: string) =>
      (form.get(key) as string)
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

    await createProject({
      workExperienceId,
      title: form.get("title") as string,
      description: form.get("description") as string,
      techStack: toArray("techStack"),
      tasks: toArray("tasks"),
      challenges: toArray("challenges"),
      approaches: toArray("approaches"),
      decisions: toArray("decisions"),
      achievements: toArray("achievements"),
    });

    setPending(false);
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
      >
        <Plus size={14} />
        プロジェクトを追加
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border border-[var(--border)] rounded-xl p-4 space-y-4 bg-[var(--surface)]">
      <p className="text-sm font-semibold text-[var(--foreground)]">新しいプロジェクト</p>

      <div>
        <label className="block text-xs font-medium text-[var(--muted)] mb-1">タイトル</label>
        <input name="title" required className="w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]" />
      </div>
      <div>
        <label className="block text-xs font-medium text-[var(--muted)] mb-1">概要</label>
        <input name="description" required className="w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]" />
      </div>

      <ListTextarea label="技術スタック" name="techStack" placeholder="Node.js&#10;TypeScript&#10;MongoDB" />
      <ListTextarea label="担当業務" name="tasks" placeholder="API設計&#10;DB設計" />
      <ListTextarea label="課題" name="challenges" placeholder="レスポンス遅延" />
      <ListTextarea label="取り組み" name="approaches" placeholder="クエリ最適化" />
      <ListTextarea label="意思決定" name="decisions" placeholder="インフラ増強より最適化を優先" />
      <ListTextarea label="成果" name="achievements" placeholder="レスポンス75%改善" />

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {pending ? "追加中..." : "追加"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-2 border border-[var(--border)] text-sm rounded-lg hover:bg-[var(--border)] transition-colors"
        >
          キャンセル
        </button>
      </div>
    </form>
  );
}

// 職務経歴カード
function ExperienceCard({ experience }: { experience: ExperienceWithProjects }) {
  const [open, setOpen] = useState(true);

  async function handleDelete() {
    if (!confirm("この職務経歴とすべてのプロジェクトを削除しますか？")) return;
    await deleteWorkExperience(experience.id);
  }

  async function handleDeleteProject(id: number, title: string) {
    if (!confirm(`「${title}」を削除しますか？`)) return;
    await deleteProject(id);
  }

  return (
    <div className="border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-[var(--surface)]">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]"
        >
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {experience.startDate} 〜 {experience.endDate ?? "現在"}
          <span className="font-normal text-[var(--muted)]">
            {experience.role}
            {experience.teamSize ? ` (${experience.teamSize}名)` : ""}
          </span>
        </button>
        <button
          onClick={handleDelete}
          className="text-[var(--muted)] hover:text-red-500 transition-colors p-1"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {open && (
        <div className="p-4 space-y-3">
          {/* プロジェクト一覧 */}
          {experience.projects.map((proj) => (
            <div
              key={proj.id}
              className="flex items-start justify-between p-3 border border-[var(--border)] rounded-lg"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {proj.title}
                </p>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {proj.description}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {parseJsonArray(proj.techStack).map((tech) => (
                    <span
                      key={tech}
                      className="text-xs bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-full text-[var(--muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => handleDeleteProject(proj.id, proj.title)}
                className="text-[var(--muted)] hover:text-red-500 transition-colors p-1 ml-2 shrink-0"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          {/* プロジェクト追加 */}
          <AddProjectForm workExperienceId={experience.id} />
        </div>
      )}
    </div>
  );
}

// 職務経歴追加フォーム
function AddExperienceForm() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const form = new FormData(e.currentTarget);
    await createWorkExperience({
      startDate: form.get("startDate") as string,
      endDate: (form.get("endDate") as string) || undefined,
      role: form.get("role") as string,
      teamSize: form.get("teamSize") ? Number(form.get("teamSize")) : undefined,
      methodology: (form.get("methodology") as string) || undefined,
    });
    setPending(false);
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-[var(--border)] rounded-xl text-sm text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
      >
        <Plus size={16} />
        職務経歴を追加
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border border-[var(--border)] rounded-xl p-4 space-y-4">
      <p className="text-sm font-semibold text-[var(--foreground)]">新しい職務経歴</p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">開始（例：2023-09）</label>
          <input name="startDate" required placeholder="2023-09" className="w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">終了（空欄=現在）</label>
          <input name="endDate" placeholder="2024-03" className="w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">役割</label>
          <input name="role" required placeholder="リーダー" className="w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">チーム人数</label>
          <input name="teamSize" type="number" placeholder="5" className="w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--muted)] mb-1">開発手法</label>
        <input name="methodology" placeholder="アジャイル（スクラム）" className="w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]" />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {pending ? "追加中..." : "追加"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-2 border border-[var(--border)] text-sm rounded-lg hover:bg-[var(--border)] transition-colors"
        >
          キャンセル
        </button>
      </div>
    </form>
  );
}

export default function ExperienceManager({ experiences }: Props) {
  return (
    <div className="space-y-4">
      {experiences.map((exp) => (
        <ExperienceCard key={exp.id} experience={exp} />
      ))}
      <AddExperienceForm />
    </div>
  );
}
