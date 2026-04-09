/**
 * シードスクリプト: 初期データをDBに投入する
 * 実行方法: npx tsx prisma/seed.ts
 *
 * ※ このファイルはサンプルデータです。実際のデータは管理画面から入力してください。
 */
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool, type PoolConfig } from "pg";
import "dotenv/config";

const databaseUrl =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_PRISMA_URL ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.POSTGRES_URL ??
  "file:./prisma/dev.db";
const providerFromEnv = (process.env.DATABASE_PROVIDER ?? "").toLowerCase();
const provider =
  providerFromEnv || (databaseUrl.startsWith("postgres") ? "postgresql" : "sqlite");

function createPostgresPoolConfig(connectionString: string): PoolConfig {
  const poolConfig: PoolConfig = {
    connectionString,
  };

  if (
    connectionString.includes(".supabase.co") ||
    connectionString.includes(".supabase.com") ||
    connectionString.includes("sslmode=require")
  ) {
    // アプリ本体と同じ接続条件に揃え、seed でも TLS 差分で落ちないようにする。
    poolConfig.ssl = {
      rejectUnauthorized: false,
    };
  }

  return poolConfig;
}

let adapter: PrismaBetterSqlite3 | PrismaPg;
if (provider === "postgresql") {
  adapter = new PrismaPg(new Pool(createPostgresPoolConfig(databaseUrl)));
} else {
  // Prisma 7ではアダプターパターンでDB接続する
  // SQLiteをデフォルトにすることで、ローカルでのセットアップを最小化する
  adapter = new PrismaBetterSqlite3({
    url: databaseUrl,
  });
}

const prisma = new PrismaClient({ adapter });

async function main() {
  // 既存データをリセット（再実行可能にするため）
  await prisma.project.deleteMany();
  await prisma.workExperience.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.skillCategory.deleteMany();
  await prisma.certification.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.product.deleteMany();

  // ──────────────────────────────────────────
  // プロフィール
  // ──────────────────────────────────────────
  await prisma.profile.create({
    data: {
      nickname: "Your Name",
      title: "Fullstack Engineer",
      yearsExp: 5,
      summary:
        "Webエンジニアとして5年以上、業務系WebサービスおよびSaaS開発に従事。\nフロントエンドからバックエンド・インフラまで一気通貫で対応可能。\n\nクラウドを活用したサーバレスアーキテクチャの設計・開発を得意とする。",
      selfPr:
        "フロントエンド・バックエンド・インフラを横断したフルスタックエンジニアです。\n\n要件定義から設計・実装・運用改善まで一貫して担当してきました。\n\nチームの生産性向上や技術的意思決定にも積極的に関わります。",
    },
  });

  // ──────────────────────────────────────────
  // スキルカテゴリ & スキル
  // ──────────────────────────────────────────
  const categories = [
    {
      name: "言語",
      order: 0,
      skills: [
        { name: "TypeScript", level: 5 },
        { name: "JavaScript", level: 4 },
        { name: "Python", level: 3 },
      ],
    },
    {
      name: "フレームワーク",
      order: 1,
      skills: [
        { name: "Next.js", level: 5 },
        { name: "React", level: 4 },
        { name: "Node.js", level: 4 },
      ],
    },
    {
      name: "クラウド",
      order: 2,
      skills: [
        { name: "AWS", level: 4 },
        { name: "Vercel", level: 4 },
      ],
    },
    {
      name: "データベース",
      order: 3,
      skills: [
        { name: "PostgreSQL", level: 4 },
        { name: "MySQL", level: 3 },
      ],
    },
  ];

  for (const cat of categories) {
    const { skills, ...catData } = cat;
    const created = await prisma.skillCategory.create({ data: catData });
    for (let i = 0; i < skills.length; i++) {
      await prisma.skill.create({
        data: { ...skills[i], categoryId: created.id, order: i },
      });
    }
  }

  // ──────────────────────────────────────────
  // 資格
  // ──────────────────────────────────────────
  const certs = [
    "AWS Certified Solutions Architect",
    "基本情報技術者",
  ];
  for (let i = 0; i < certs.length; i++) {
    await prisma.certification.create({ data: { name: certs[i], order: i } });
  }

  // ──────────────────────────────────────────
  // 職務経歴
  // ──────────────────────────────────────────

  const we1 = await prisma.workExperience.create({
    data: {
      startDate: "2023-04",
      endDate: null,
      role: "リーダー",
      teamSize: 5,
      methodology: "アジャイル（スクラム）",
      order: 0,
    },
  });

  await prisma.project.create({
    data: {
      workExperienceId: we1.id,
      title: "SaaS型業務管理システム開発",
      description: "複数拠点の業務データを一元管理するWebサービスの新規開発",
      techStack: JSON.stringify(["Node.js", "TypeScript", "React", "PostgreSQL", "AWS"]),
      tasks: JSON.stringify([
        "要件整理および仕様策定",
        "アーキテクチャ設計（バックエンド / インフラ）",
        "API設計およびDB設計",
        "スクラム運営（2週間スプリント）",
        "コードレビューおよび技術指導",
      ]),
      challenges: JSON.stringify([
        "APIレスポンスの遅延（平均2〜3秒）",
        "要件変更への柔軟な対応",
      ]),
      approaches: JSON.stringify([
        "クエリ最適化・インデックス設計",
        "ドメイン駆動設計による設計の安定化",
      ]),
      decisions: JSON.stringify([
        "インフラ増強よりクエリ最適化を優先",
      ]),
      achievements: JSON.stringify([
        "APIレスポンス：2〜3秒 → 約500ms（約75%改善）",
        "リリース頻度：月1 → 週1",
      ]),
      order: 0,
    },
  });

  const we2 = await prisma.workExperience.create({
    data: {
      startDate: "2021-04",
      endDate: "2023-03",
      role: "メンバー",
      teamSize: 4,
      methodology: "ウォーターフォール",
      order: 1,
    },
  });

  await prisma.project.create({
    data: {
      workExperienceId: we2.id,
      title: "ECサイトバックエンド開発",
      description: "大規模ECサイトの受注・在庫管理APIの設計・開発",
      techStack: JSON.stringify(["TypeScript", "Node.js", "MySQL", "AWS"]),
      tasks: JSON.stringify([
        "API設計およびDB設計",
        "トランザクション設計",
        "バリデーション設計および異常系設計",
        "テスト設計および品質担保",
      ]),
      challenges: JSON.stringify([
        "高トラフィック時の整合性担保",
        "非同期処理における冪等性の確保",
      ]),
      approaches: JSON.stringify([
        "冪等性を考慮したAPI設計",
        "非同期処理のリトライ・ロック制御",
      ]),
      decisions: JSON.stringify([
        "型安全を重視してTypeScriptを全面採用",
      ]),
      achievements: JSON.stringify([
        "データ不整合発生率：0.1%未満",
        "安定運用を実現",
      ]),
      order: 0,
    },
  });

  // ──────────────────────────────────────────
  // プロダクト（サンプルデータ）
  // ──────────────────────────────────────────
  const products = [
    {
      title: "Engineer Portfolio",
      description:
        "このポートフォリオサイト。Next.js 16 App Router + Prisma + SQLite で構築。管理画面からコンテンツをCRUD操作できる。",
      techStack: JSON.stringify(["Next.js", "TypeScript", "Prisma", "SQLite", "Tailwind CSS"]),
      githubUrl: null,
      demoUrl: null,
      thumbnailPath: null,
      order: 0,
    },
    {
      title: "Serverless API Boilerplate",
      description:
        "AWS Lambda + API Gateway + DynamoDB を CDK で構築するサーバレスAPI雛形。認証・ロギング・CI/CD をすぐ使える状態で提供。",
      techStack: JSON.stringify(["AWS Lambda", "API Gateway", "DynamoDB", "CDK", "TypeScript"]),
      githubUrl: null,
      demoUrl: null,
      thumbnailPath: null,
      order: 1,
    },
    {
      title: "Sample Product",
      description: "ここにプロダクトの説明を入力してください。",
      techStack: JSON.stringify(["React", "TypeScript"]),
      githubUrl: null,
      demoUrl: null,
      thumbnailPath: null,
      order: 2,
    },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log("✅ Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
