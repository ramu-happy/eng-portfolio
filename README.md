# kyu's Engineer Portfolio

エンジニアとしてのスキル・職務経歴・実績を一目で伝えるポートフォリオサイト。
コンテンツはデータベースで管理し、管理画面から追加・編集・削除が可能。

## 技術スタック

| 領域 | 技術 |
|------|------|
| フレームワーク | Next.js 16 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS v4 |
| ORM | Prisma 7 |
| データベース | PostgreSQL (ローカル: Docker / 本番: Supabase) |
| デプロイ | Vercel |

---

## ディレクトリ構成

```
eng-portfolio/
├── prisma/
│   ├── schema.prisma      # DBスキーマ定義
│   ├── migrations/        # PostgreSQL 向け migration
│   └── seed.ts            # 初期データ投入スクリプト
├── src/
│   ├── app/
│   │   ├── page.tsx       # ポートフォリオ本体（メインページ）
│   │   ├── layout.tsx     # 共通レイアウト（Navbar・Footer）
│   │   └── admin/         # 管理画面
│   │       ├── page.tsx
│   │       ├── profile/   # プロフィール編集
│   │       ├── skills/    # スキル管理
│   │       ├── experience/# 職務経歴管理
│   │       └── certifications/ # 資格管理
│   ├── components/        # UIコンポーネント
│   └── lib/
│       ├── prisma.ts      # Prismaクライアント（シングルトン）
│       └── actions.ts     # Server Actions（DB書き込み操作）
├── AGENTS.md              # 設計思想・AIエージェント向けルール
└── README.md
```

---

## ローカル開発環境のセットアップ

### 1. リポジトリをクローン

```bash
git clone <your-repo-url>
cd eng-portfolio
```

### 2. 依存パッケージをインストール

```bash
npm install
```

### 3. ローカル PostgreSQL を起動

```bash
npm run db:up
```

### 4. 環境変数を確認

`.env` ファイルは Docker で起動したローカル PostgreSQL を向いています。
内容を確認・変更する場合：

```bash
# .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/eng_portfolio"
DIRECT_URL="postgresql://postgres:postgres@localhost:5432/eng_portfolio"
```

### 5. Prisma Client を生成

```bash
npm run postinstall
```

### 6. 既存 migration を適用

```bash
npm run db:deploy
```

新しい migration を作る開発作業では次を使います。

```bash
npm run db:migrate
```

### 7. 初期データを投入

```bash
npm run seed
```

### 8. 開発サーバーを起動

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開くと確認できます。
管理画面は `http://localhost:3000/admin` から。

---

## コンテンツの管理方法

管理画面 (`/admin`) から以下のコンテンツを編集できます：

| ページ | URL | できること |
|--------|-----|-----------|
| プロフィール | `/admin/profile` | 名前・タイトル・サマリー・自己PRの編集 |
| スキル | `/admin/skills` | カテゴリとスキルレベルの追加・編集・削除 |
| 職務経歴 | `/admin/experience` | 職務経歴・プロジェクトの追加・削除 |
| 資格 | `/admin/certifications` | 資格の追加・削除 |

---

## 本番環境へのデプロイ（Vercel推奨）

### 方法①：Vercel CLI でデプロイ（最短）

```bash
# Vercel CLIをインストール（初回のみ）
npm i -g vercel

# プロジェクトルートで実行
vercel
```

### 方法②：GitHub連携で自動デプロイ

1. GitHubにリポジトリをプッシュ
2. [vercel.com](https://vercel.com) でGitHubリポジトリを連携
3. 以降、`main` ブランチへのpushで自動デプロイ

### 本番用DBの設定（Supabase）

このプロジェクトは、ローカル開発・本番ともに PostgreSQL で運用します。

#### Supabaseのセットアップ

1. [supabase.com](https://supabase.com) でプロジェクト作成（無料枠あり）
2. Settings → Database → Connection String (URI) をコピー
3. Vercelの環境変数に設定：

```bash
DATABASE_URL=<Supabase の pooled URL>
DIRECT_URL=<Supabase の non-pooled URL>
```

Vercel と Supabase の自動連携を使う場合は、`POSTGRES_PRISMA_URL` と `POSTGRES_URL_NON_POOLING` が自動投入されるため、`DATABASE_URL` / `DIRECT_URL` を明示しなくても動作します。

#### 管理画面の認証設定

Vercelの環境変数に以下を追加：

```
ADMIN_PASSWORD=your-password
ADMIN_SESSION_SECRET=random-long-string
```

`ADMIN_SESSION_SECRET` はランダムな文字列を使用すること：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`DATABASE_URL` / `DIRECT_URL` が未設定でも、`POSTGRES_PRISMA_URL` / `POSTGRES_URL_NON_POOLING` / `POSTGRES_URL` を自動参照します。  
なお、ビルド時の `db push` は `POSTGRES_URL_NON_POOLING` を優先して使用します（Supabase pooler 詰まり回避）。

#### 本番DBにスキーマを反映

Vercel の `npm run build` の過程では **自動で `prisma db push`** が走ります（ビルド時の SSG が DB を読むため）。ローカルの `npm run build` では自動同期しません。手元から一度だけ反映したい場合は次でも可です。

```bash
DIRECT_URL="your-production-url" npm run db:push:prod
```

外部のマイグレーションだけにしたい場合は Vercel の環境変数に `SKIP_PRISMA_DB_SYNC=1` を置き、あらかじめテーブルを用意してください。

#### 初期データを本番DBに投入

```bash
DATABASE_URL="your-production-url" npm run seed
```

---

## 便利なコマンド一覧

```bash
npm run dev          # 開発サーバー起動
npm run build        # 本番ビルド
npm run start        # ビルド済みアプリをローカルで起動

npm run db:up        # Docker の PostgreSQL を起動
npm run db:down      # Docker の PostgreSQL を停止
npm run db:deploy    # 既存 migration を適用
npm run seed         # 初期データを投入（上書きリセット）
npm run db:migrate   # migration を作成しつつ DB に反映
npm run db:push      # schema.prisma を DB に反映
npm run db:push:prod # 本番 Postgres スキーマを手元から反映
npm run db:studio    # Prisma Studio（GUI でDB内容を確認）
```

---

## ローカルでDBの中身を確認する

```bash
npm run db:studio
```

ブラウザで `http://localhost:5555` が開き、GUIでデータを確認・編集できます。

---

## 設計思想

このプロジェクトは以下の設計思想で構築されています。詳細は `AGENTS.md` を参照。

- **シンプルな構成**：過剰な抽象化をしない
- **Notion風UI**：余白・タイポグラフィ中心の清潔なデザイン
- **コメントは「なぜ」を書く**：実装の意図・背景を記録
- **Readable Code**：デッドコードなし・共通化する
- **セキュリティ**：Server Actionsの入力検証・XSS対策・.envをコミットしない
