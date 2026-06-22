"use server";

/**
 * Server Actions: DBへの書き込み操作をサーバーサイドで実行する
 *
 * なぜServer Actionsを使うか：
 * - DBの認証情報がクライアントに露出しない（セキュリティ）
 * - APIルートを別途作る必要がない（シンプルな構成）
 * - Next.jsがCSRF対策を自動で行う（セキュリティ）
 *
 * なぜ各Actionに認証チェックが必要か：
 * proxy.tsのリダイレクトはページルーティングのみ保護する。
 * Server Actionは直接POSTできるため、サーバーサイドでも認証を確認する。
 */

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { writeFile } from "fs/promises";
import { join } from "path";
import { SESSION_COOKIE, MAX_AGE } from "@/lib/auth-config";

// ──────────────────────────────────────────
// 認証
// ──────────────────────────────────────────

async function requireAuth() {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!session || !secret || session !== secret) {
    throw new Error("Unauthorized");
  }
}

export async function login(formData: FormData) {
  const username = (formData.get("username") as string | null)?.trim() ?? "";
  const password = (formData.get("password") as string | null)?.trim() ?? "";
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

  // httpOnly: JS からアクセス不可（XSS対策）
  // sameSite: CSRF対策
  // secure: HTTPS経由のみ送信（本番環境での盗聴防止）
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, sessionSecret, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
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
  await requireAuth();
  const profile = await prisma.profile.findFirst();
  if (profile) {
    await prisma.profile.update({ where: { id: profile.id }, data });
  } else {
    await prisma.profile.create({ data });
  }
  revalidatePath("/");
  revalidatePath("/admin/profile");
}

// ──────────────────────────────────────────
// スキル
// ──────────────────────────────────────────

export async function createSkillCategory(name: string, nameEn?: string) {
  await requireAuth();
  const count = await prisma.skillCategory.count();
  await prisma.skillCategory.create({ data: { name, nameEn: nameEn || null, order: count } });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

export async function deleteSkillCategory(id: number) {
  await requireAuth();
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
  await requireAuth();
  const count = await prisma.skill.count({ where: { categoryId: data.categoryId } });
  await prisma.skill.create({ data: { ...data, order: count } });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

export async function updateSkill(id: number, data: { name: string; level: number }) {
  await requireAuth();
  await prisma.skill.update({ where: { id }, data });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

export async function deleteSkill(id: number) {
  await requireAuth();
  await prisma.skill.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

// ──────────────────────────────────────────
// 資格
// ──────────────────────────────────────────

export async function createCertification(name: string, acquiredAt?: string, nameEn?: string) {
  await requireAuth();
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
  await requireAuth();
  await prisma.certification.update({
    where: { id },
    data: { name: data.name, nameEn: data.nameEn || null, acquiredAt: data.acquiredAt || null },
  });
  revalidatePath("/");
  revalidatePath("/admin/certifications");
}

export async function reorderCertifications(ids: number[]) {
  await requireAuth();
  await prisma.$transaction(
    ids.map((id, index) => prisma.certification.update({ where: { id }, data: { order: index } }))
  );
  revalidatePath("/");
  revalidatePath("/admin/certifications");
}

export async function deleteCertification(id: number) {
  await requireAuth();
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
  await requireAuth();
  const count = await prisma.workExperience.count();
  await prisma.workExperience.create({ data: { ...data, order: count } });
  revalidatePath("/");
  revalidatePath("/admin/experience");
}

export async function deleteWorkExperience(id: number) {
  await requireAuth();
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
  await requireAuth();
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
  await requireAuth();
  await prisma.project.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/experience");
}

// ──────────────────────────────────────────
// プロダクト
// ──────────────────────────────────────────

const ALLOWED_IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp", "avif"]);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// 画像ファイルを public/uploads/ に保存し、パスを返す
// なぜServer Action内で保存するか：クライアントからの直接ファイル書き込みを防ぐため
async function saveThumbnail(file: File): Promise<string> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("ファイルサイズは5MB以下にしてください");
  }
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    throw new Error("許可されていない形式です（jpg, png, gif, webp, avif のみ）");
  }
  const bytes = await file.arrayBuffer();
  // 衝突を避けるためタイムスタンプ+ランダム文字列をファイル名に使用
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  await writeFile(join(process.cwd(), "public/uploads", filename), Buffer.from(bytes));
  return `/uploads/${filename}`;
}

// https:// または http:// で始まるURLのみ許可する（javascript:等のXSS防止）
function validateUrl(url: string | null): string | null {
  if (!url) return null;
  if (!/^https?:\/\/.+/.test(url)) {
    throw new Error("URLはhttps://またはhttp://で始まる必要があります");
  }
  return url;
}

export async function createProduct(formData: FormData) {
  await requireAuth();
  const title = (formData.get("title") as string).trim();
  const titleEn = (formData.get("titleEn") as string)?.trim() || null;
  const description = (formData.get("description") as string).trim();
  const descriptionEn = (formData.get("descriptionEn") as string)?.trim() || null;
  const techStack = (formData.get("techStack") as string).trim();
  const githubUrl = validateUrl((formData.get("githubUrl") as string).trim() || null);
  const demoUrl = validateUrl((formData.get("demoUrl") as string).trim() || null);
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
  await requireAuth();
  await prisma.product.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/products");
}
