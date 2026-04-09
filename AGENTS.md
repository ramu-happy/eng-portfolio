<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# 設計思想 / Design Principles

このプロジェクト全体を通して以下の設計思想を厳守すること。

## ① シンプルな構成・シンプルな実装
- 余計な抽象化・過剰な設計をしない
- 必要最小限の実装に留める
- ファイル数を増やすより、既存ファイルの拡張を優先する
- 3行の重複より早まった抽象化をしない（Rule of Three）

## ② UIはNotionを参考に
- ホワイト基調・清潔感・余白重視
- タイポグラフィ中心（装飾より文字の読みやすさ）
- インタラクションは控えめ、主役はコンテンツ
- モノトーン + アクセントカラー1色

## ③ コメントは「なぜ」を書く
- 何をしているかはコードを読めばわかる
- **なぜその実装・設定にしているか** をコメントで残す
- 設計の意図・制約・背景を記録する

## ④ Readable Code（無駄なコード削除・共通化）
- デッドコード・未使用インポートは削除
- 同じロジックが2箇所以上あれば共通化を検討
- 変数名・関数名は意図が伝わるように命名する
- コメントアウトされたコードは残さない

## ⑤ セキュリティを疎かにしない
- 環境変数（.env）をコミットしない
- Server Actionsのinputは必ずバリデーションする
- SQLインジェクション対策（Prismaを使うことで担保）
- XSS対策（Reactのエスケープ機構を信頼し、dangerouslySetInnerHTMLは使わない）
- 認証が必要な操作はサーバーサイドで認証確認する
