// 職務経歴セクション
// タイムライン形式で時系列に表示
// プロジェクト詳細はアコーディオンで展開（ページが長くなりすぎないよう）
"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Project, WorkExperience } from "@prisma/client";
import type { Dictionary } from "@/app/[lang]/dictionaries";

type ExperienceWithProjects = WorkExperience & { projects: Project[] };

type Props = {
  experiences: ExperienceWithProjects[];
  dict: Dictionary;
};

function parseJsonArray(json: string): string[] {
  try {
    return JSON.parse(json) as string[];
  } catch {
    return [];
  }
}

function ProjectCard({ project, dict }: { project: Project; dict: Dictionary }) {
  const [open, setOpen] = useState(false);

  const techStack = parseJsonArray(project.techStack);
  const achievements = parseJsonArray(project.achievements);
  const tasks = parseJsonArray(project.tasks);
  const challenges = parseJsonArray(project.challenges);
  const approaches = parseJsonArray(project.approaches);
  const decisions = parseJsonArray(project.decisions);

  return (
    <div className="border border-[var(--border)] rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left p-4 flex items-start justify-between gap-4 hover:bg-[var(--surface)] transition-colors"
      >
        <div className="flex-1">
          <h4 className="font-semibold text-[var(--foreground)] mb-2">
            {project.title}
          </h4>
          <p className="text-sm text-[var(--muted)]">{project.description}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="text-xs bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-full text-[var(--muted)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
        {open ? (
          <ChevronUp size={16} className="text-[var(--muted)] shrink-0 mt-1" />
        ) : (
          <ChevronDown size={16} className="text-[var(--muted)] shrink-0 mt-1" />
        )}
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-[var(--border)]">
          {/* 成果（最も重要なので最初に表示） */}
          <DetailBlock title={dict.experience.achievements} items={achievements} highlight />
          <DetailBlock title={dict.experience.tasks} items={tasks} />
          <DetailBlock title={dict.experience.challenges} items={challenges} />
          <DetailBlock title={dict.experience.approaches} items={approaches} />
          <DetailBlock title={dict.experience.decisions} items={decisions} />
        </div>
      )}
    </div>
  );
}

function DetailBlock({
  title,
  items,
  highlight = false,
}: {
  title: string;
  items: string[];
  highlight?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <div className="pt-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)] mb-2">
        {title}
      </p>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span
              className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                highlight ? "bg-[var(--accent)]" : "bg-[var(--border)]"
              }`}
            />
            <span className={highlight ? "font-medium text-[var(--foreground)]" : "text-[var(--foreground)]"}>
              {item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ExperienceSection({ experiences, dict }: Props) {
  return (
    <section id="experience" className="py-16 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-10 text-[var(--foreground)]">
        {dict.sections.experience}
      </h2>

      <div className="relative space-y-12">
        {experiences.map((exp) => (
          <div key={exp.id} className="relative pl-6">
            <div className="absolute left-0 top-2 bottom-0 w-px bg-[var(--border)]" />
            <div className="absolute left-[-4px] top-2 w-2 h-2 rounded-full bg-[var(--accent)]" />

            <div className="mb-4">
              <p className="text-sm font-mono text-[var(--muted)]">
                {exp.startDate} 〜 {exp.endDate ?? dict.experience.present}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-sm font-semibold text-[var(--foreground)]">
                  {exp.role}
                </span>
                {exp.teamSize && (
                  <span className="text-xs text-[var(--muted)]">
                    ({exp.teamSize}{dict.experience.people})
                  </span>
                )}
                {exp.methodology && (
                  <span className="text-xs bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-full text-[var(--muted)]">
                    {exp.methodology}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {exp.projects.map((project) => (
                <ProjectCard key={project.id} project={project} dict={dict} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
