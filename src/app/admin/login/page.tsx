"use client";

// ログインページ
// パスワードを入力してセッションクッキーを取得する
// エラー表示のためにClient Componentとして実装
import { useState } from "react";
import { login } from "@/lib/actions";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    try {
      await login(formData);
      // login() が redirect() を呼ぶため、成功時はここに到達しない
    } catch (err: unknown) {
      // Next.js の redirect() は内部的に例外を投げるため、メッセージで判別する
      // redirect例外はそのままthrowし直す（ブラウザに遷移させるため）
      if (err instanceof Error && err.message === "NEXT_REDIRECT") {
        throw err;
      }
      setError(err instanceof Error ? err.message : "ログインに失敗しました");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-2 text-[var(--foreground)]">管理画面</h1>
        <p className="text-sm text-[var(--muted)] mb-8">
          パスワードを入力してログインしてください
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="username"
            type="text"
            placeholder="ユーザー名"
            autoComplete="username"
            required
            className="w-full border border-[var(--border)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
          />
          <input
            name="password"
            type="password"
            placeholder="パスワード"
            autoComplete="current-password"
            required
            className="w-full border border-[var(--border)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
          />

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[var(--accent)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "ログイン中..." : "ログイン"}
          </button>
        </form>
      </div>
    </main>
  );
}
