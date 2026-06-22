"use client";

import { useState, useTransition } from "react";
import {
  createWorkExperience,
  deleteWorkExperience,
  createProject,
  deleteProject,
} from "@/lib/actions";
import { Trash2, Plus, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import type { Project, WorkExperience } from "@prisma/client";

type ExperienceWithProjects = WorkExperience & { projects: Project[] };

type Props = {
  experiences: ExperienceWithProjects[];
};

function parseJsonArray(json: string): string[] {
  try {
    return JSON.parse(json) as string[];
  } catch {
    return [];
  }
}

// テキストエリア1つで「改行区切りのリスト」を入力させる共通コンポーネント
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

function AddProjectForm({ workExperienceId }: { workExperienceId: number }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const form = new FormData(e.currentTarget);

    const toArray = (key: string) =>
      (form.get(key) as string)
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

    await createProject({
      workExperienceId,
      title: form.get("title") as string,
      titleEn: (form.get("titleEn") as string) || undefined,
      description: form.get("description") as string,
      descriptionEn: (form.get("descriptionEn") as string) || undefined,
      techStack: toArray("techStack"),
      tasks: toArray("tasks"),
      tasksEn: toArray("tasksEn"),
      challenges: toArray("challenges"),
      challengesEn: toArray("challengesEn"),
      approaches: toArray("approaches"),
      approachesEn: toArray("approachesEn"),
      decisions: toArray("decisions"),
      decisionsEn: toArray("decisionsEn"),
      achievements: toArray("achievements"),
      achievementsEn: toArray("achievementsEn"),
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

  const inputClass = "w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]";

  return (
    <form onSubmit={handleSubmit} className="border border-[var(--border)] rounded-xl p-4 space-y-4 bg-[var(--surface)]">
      <p className="text-sm font-semibold text-[var(--foreground)]">新しいプロジェクト</p>

      {/* タイトル */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">タイトル（日本語）</label>
          <input name="title" required className={inputClass} />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Title (English)</label>
          <input name="titleEn" placeholder="Optional" className={inputClass} />
        </div>
      </div>

      {/* 概要 */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">概要（日本語）</label>
          <input name="description" required className={inputClass} />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Description (English)</label>
          <input name="descriptionEn" placeholder="Optional" className={inputClass} />
        </div>
      </div>

      <ListTextarea label="技術スタック" name="techStack" placeholder="Node.js&#10;TypeScript" />

      {/* 担当業務 */}
      <div className="grid grid-cols-2 gap-3">
        <ListTextarea label="担当業務（日本語）" name="tasks" placeholder="API設計&#10;DB設計" />
        <ListTextarea label="Responsibilities (EN)" name="tasksEn" placeholder="API design&#10;DB design" />
      </div>

      {/* 課題 */}
      <div className="grid grid-cols-2 gap-3">
        <ListTextarea label="課題（日本語）" name="challenges" placeholder="レスポンス遅延" />
        <ListTextarea label="Challenges (EN)" name="challengesEn" placeholder="Response latency" />
      </div>

      {/* 取り組み */}
      <div className="grid grid-cols-2 gap-3">
        <ListTextarea label="取り組み（日本語）" name="approaches" placeholder="クエリ最適化" />
        <ListTextarea label="Approaches (EN)" name="approachesEn" placeholder="Query optimization" />
      </div>

      {/* 意思決定 */}
      <div className="grid grid-cols-2 gap-3">
        <ListTextarea label="意思決定（日本語）" name="decisions" placeholder="最適化を優先" />
        <ListTextarea label="Decisions (EN)" name="decisionsEn" placeholder="Prioritized optimization" />
      </div>

      {/* 成果 */}
      <div className="grid grid-cols-2 gap-3">
        <ListTextarea label="成果（日本語）" name="achievements" placeholder="レスポンス75%改善" />
        <ListTextarea label="Achievements (EN)" name="achievementsEn" placeholder="75% response improvement" />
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

function ExperienceCard({ experience }: { experience: ExperienceWithProjects }) {
  const [open, setOpen] = useState(true);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm("この職務経歴とすべてのプロジェクトを削除しますか？")) return;
    startTransition(async () => {
      await deleteWorkExperience(experience.id);
    });
  }

  function handleDeleteProject(id: number, title: string) {
    if (!confirm(`「${title}」を削除しますか？`)) return;
    startTransition(async () => {
      await deleteProject(id);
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
          {experience.startDate} 〜 {experience.endDate ?? "現在"}
          <span className="font-normal text-[var(--muted)]">
            {experience.role}
            {experience.roleEn ? ` / ${experience.roleEn}` : ""}
            {experience.teamSize ? ` (${experience.teamSize}名)` : ""}
          </span>
        </button>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="text-[var(--muted)] hover:text-red-500 transition-colors p-1 disabled:opacity-50"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
        </button>
      </div>

      {open && (
        <div className="p-4 space-y-3">
          {experience.projects.map((proj) => (
            <div
              key={proj.id}
              className="flex items-start justify-between p-3 border border-[var(--border)] rounded-lg"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {proj.title}
                  {proj.titleEn && <span className="text-[var(--muted)] font-normal ml-2">/ {proj.titleEn}</span>}
                </p>
                <p className="text-xs text-[var(--muted)] mt-0.5">{proj.description}</p>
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
                disabled={isPending}
                className="text-[var(--muted)] hover:text-red-500 transition-colors p-1 ml-2 shrink-0 disabled:opacity-50"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          <AddProjectForm workExperienceId={experience.id} />
        </div>
      )}
    </div>
  );
}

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
      roleEn: (form.get("roleEn") as string) || undefined,
      teamSize: form.get("teamSize") ? Number(form.get("teamSize")) : undefined,
      methodology: (form.get("methodology") as string) || undefined,
    });
    setPending(false);
    setOpen(false);
  }

  const inputClass = "w-full border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent)]";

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
          <input name="startDate" required placeholder="2023-09" className={inputClass} />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">終了（空欄=現在）</label>
          <input name="endDate" placeholder="2024-03" className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">役割（日本語）</label>
          <input name="role" required placeholder="リーダー" className={inputClass} />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Role (English)</label>
          <input name="roleEn" placeholder="Lead Engineer" className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">チーム人数</label>
          <input name="teamSize" type="number" placeholder="5" className={inputClass} />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">開発手法</label>
          <input name="methodology" placeholder="アジャイル（スクラム）" className={inputClass} />
        </div>
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="px-4 py-2 bg-[var(--accent)] text-white text-sm rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity">
          {pending ? "追加中..." : "追加"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border border-[var(--border)] text-sm rounded-lg hover:bg-[var(--border)] transition-colors">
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
