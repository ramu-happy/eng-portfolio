"use server";

/**
 * Server Actions: DBへの書き込み操作をサーバーサイドで実行する
 *
 * なぜServer Actionsを使うか：
 * - DBの認証情報がクライアントに露出しない（セキュリティ）
 * - APIルートを別途作る必要がない（シンプルな構成）
 * - Next.jsがCSRF対策を自動で行う（セキュリティ）
 */

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { writeFile } from "fs/promises";
import { join } from "path";

// ──────────────────────────────────────────
// 認証
// ──────────────────────────────────────────

const SESSION_COOKIE = "admin_session";
// クッキーの有効期限: 30日（ポートフォリオ管理は頻度が低いため長めに設定）
const MAX_AGE = 60 * 60 * 24 * 30;

export async function login(formData: FormData) {
  const username = (formData.get("username") as string).trim();
  const password = (formData.get("password") as string).trim();
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;

  if (!adminUsername || !adminPassword || !sessionSecret) {
    throw new Error("ADMIN_USERNAME / ADMIN_PASSWORD / ADMIN_SESSION_SECRET が未設定です");
  }

  // ユーザー名・パスワードどちらが違うかを明かさず同じメッセージにする（セキュリティ）
  if (username !== adminUsername || password !== adminPassword) {
    throw new Error("ユーザー名またはパスワードが正しくありません");
  }

  // セッションクッキーをセット
  // httpOnly: JS からアクセス不可（XSS対策）
  // sameSite: CSRF対策
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, sessionSecret, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: MAX_AGE,
    path: "/",
  });

  redirect("/admin");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ──────────────────────────────────────────
// プロフィール
// ──────────────────────────────────────────

export async function updateProfile(data: {
  nickname: string;
  title: string;
  yearsExp: number;
  summary: string;
  summaryEn?: string;
  selfPr: string;
  selfPrEn?: string;
}) {
  const profile = await prisma.profile.findFirst();
  if (profile) {
    await prisma.profile.update({ where: { id: profile.id }, data });
  } else {
    await prisma.profile.create({ data });
  }
  // ページのキャッシュを無効化して最新データを反映
  revalidatePath("/");
  revalidatePath("/admin/profile");
}

// ──────────────────────────────────────────
// スキル
// ──────────────────────────────────────────

export async function createSkillCategory(name: string, nameEn?: string) {
  const count = await prisma.skillCategory.count();
  await prisma.skillCategory.create({ data: { name, nameEn: nameEn || null, order: count } });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

export async function deleteSkillCategory(id: number) {
  // カテゴリ削除時は紐づくスキルも削除（カスケード）
  await prisma.skill.deleteMany({ where: { categoryId: id } });
  await prisma.skillCategory.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

export async function createSkill(data: {
  categoryId: number;
  name: string;
  level: number;
}) {
  const count = await prisma.skill.count({ where: { categoryId: data.categoryId } });
  await prisma.skill.create({ data: { ...data, order: count } });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

export async function updateSkill(id: number, data: { name: string; level: number }) {
  await prisma.skill.update({ where: { id }, data });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

export async function deleteSkill(id: number) {
  await prisma.skill.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

// ──────────────────────────────────────────
// 資格
// ──────────────────────────────────────────

export async function createCertification(name: string, acquiredAt?: string, nameEn?: string) {
  const count = await prisma.certification.count();
  await prisma.certification.create({
    data: { name, nameEn: nameEn || null, acquiredAt: acquiredAt || null, order: count },
  });
  revalidatePath("/");
  revalidatePath("/admin/certifications");
}

export async function updateCertification(
  id: number,
  data: { name: string; nameEn?: string; acquiredAt?: string }
) {
  await prisma.certification.update({
    where: { id },
    data: { name: data.name, nameEn: data.nameEn || null, acquiredAt: data.acquiredAt || null },
  });
  revalidatePath("/");
  revalidatePath("/admin/certifications");
}

export async function reorderCertifications(ids: number[]) {
  await Promise.all(
    ids.map((id, index) => prisma.certification.update({ where: { id }, data: { order: index } }))
  );
  revalidatePath("/");
  revalidatePath("/admin/certifications");
}

export async function deleteCertification(id: number) {
  await prisma.certification.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/certifications");
}

// ──────────────────────────────────────────
// 職務経歴
// ──────────────────────────────────────────

export async function createWorkExperience(data: {
  startDate: string;
  endDate?: string;
  role: string;
  roleEn?: string;
  teamSize?: number;
  methodology?: string;
}) {
  const count = await prisma.workExperience.count();
  await prisma.workExperience.create({ data: { ...data, order: count } });
  revalidatePath("/");
  revalidatePath("/admin/experience");
}

export async function deleteWorkExperience(id: number) {
  // 経歴削除時はプロジェクトも削除
  await prisma.project.deleteMany({ where: { workExperienceId: id } });
  await prisma.workExperience.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/experience");
}

export async function createProject(data: {
  workExperienceId: number;
  title: string;
  titleEn?: string;
  description: string;
  descriptionEn?: string;
  techStack: string[];
  tasks: string[];
  tasksEn?: string[];
  challenges: string[];
  challengesEn?: string[];
  approaches: string[];
  approachesEn?: string[];
  decisions: string[];
  decisionsEn?: string[];
  achievements: string[];
  achievementsEn?: string[];
}) {
  const count = await prisma.project.count({
    where: { workExperienceId: data.workExperienceId },
  });
  await prisma.project.create({
    data: {
      ...data,
      // 配列は DB カラムをシンプルに保つため JSON 文字列として保存する。
      techStack: JSON.stringify(data.techStack),
      tasks: JSON.stringify(data.tasks),
      tasksEn: data.tasksEn?.length ? JSON.stringify(data.tasksEn) : null,
      challenges: JSON.stringify(data.challenges),
      challengesEn: data.challengesEn?.length ? JSON.stringify(data.challengesEn) : null,
      approaches: JSON.stringify(data.approaches),
      approachesEn: data.approachesEn?.length ? JSON.stringify(data.approachesEn) : null,
      decisions: JSON.stringify(data.decisions),
      decisionsEn: data.decisionsEn?.length ? JSON.stringify(data.decisionsEn) : null,
      achievements: JSON.stringify(data.achievements),
      achievementsEn: data.achievementsEn?.length ? JSON.stringify(data.achievementsEn) : null,
      order: count,
    },
  });
  revalidatePath("/");
  revalidatePath("/admin/experience");
}

export async function deleteProject(id: number) {
  await prisma.project.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/experience");
}

// ──────────────────────────────────────────
// プロダクト
// ──────────────────────────────────────────

// 画像ファイルを public/uploads/ に保存し、パスを返す
// なぜServer Action内で保存するか：クライアントからの直接ファイル書き込みを防ぐため
async function saveThumbnail(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  const ext = file.name.split(".").pop() ?? "jpg";
  // 衝突を避けるためタイムスタンプ+ランダム文字列をファイル名に使用
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  await writeFile(join(process.cwd(), "public/uploads", filename), Buffer.from(bytes));
  return `/uploads/${filename}`;
}

export async function createProduct(formData: FormData) {
  const title = (formData.get("title") as string).trim();
  const titleEn = (formData.get("titleEn") as string)?.trim() || null;
  const description = (formData.get("description") as string).trim();
  const descriptionEn = (formData.get("descriptionEn") as string)?.trim() || null;
  const techStack = (formData.get("techStack") as string).trim();
  const githubUrl = (formData.get("githubUrl") as string).trim() || null;
  const demoUrl = (formData.get("demoUrl") as string).trim() || null;
  const thumbnailFile = formData.get("thumbnail") as File | null;

  if (!title || !description) throw new Error("title と description は必須です");

  const thumbnailPath =
    thumbnailFile && thumbnailFile.size > 0 ? await saveThumbnail(thumbnailFile) : null;

  const count = await prisma.product.count();
  await prisma.product.create({
    data: {
      title,
      titleEn,
      description,
      descriptionEn,
      // techStack は表示時にカンマ区切りで分割するためJSON配列で保存
      techStack: JSON.stringify(
        techStack.split(",").map((s) => s.trim()).filter(Boolean)
      ),
      githubUrl,
      demoUrl,
      thumbnailPath,
      order: count,
    },
  });
  revalidatePath("/");
  revalidatePath("/admin/products");
}

export async function deleteProduct(id: number) {
  await prisma.product.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/products");
}
