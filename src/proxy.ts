/**
 * Proxy（旧: middleware）: /admin/* へのアクセスを認証で保護する
 *
 * なぜProxy（Edge Runtime）で保護するか：
 * - ページコンポーネントより前に実行されるため、未認証のDBアクセス自体を防げる
 * - 各ページに認証チェックを書く必要がなく、漏れが発生しない
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOGIN_PATH = "/admin/login";
const SESSION_COOKIE = "admin_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ログインページ自体はパスする（無限リダイレクト防止）
  if (pathname === LOGIN_PATH) {
    return NextResponse.next();
  }

  const session = request.cookies.get(SESSION_COOKIE)?.value;
  const secret = process.env.ADMIN_SESSION_SECRET;

  // セッションクッキーの値がシークレットと一致しない場合はログインページへリダイレクト
  if (!session || !secret || session !== secret) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // /admin 配下のすべてのルートに適用（静的ファイル等は除外）
  matcher: "/admin/:path*",
};
