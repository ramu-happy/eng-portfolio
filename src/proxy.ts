/**
 * Proxy（旧: middleware）: ロケールルーティング + 管理画面認証
 *
 * 役割①: ロケールプレフィックスのないURLを /en にリダイレクト
 *   例: / → /en、/about → /en/about
 *
 * 役割②: /admin/* を認証で保護
 *   セッションクッキーがない場合は /admin/login にリダイレクト
 */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { LOCALES, DEFAULT_LOCALE } from '@/lib/i18n';
import { SESSION_COOKIE } from '@/lib/auth-config';

const LOGIN_PATH = '/admin/login';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── 管理画面の認証チェック ──
  if (pathname.startsWith('/admin')) {
    if (pathname === LOGIN_PATH) return NextResponse.next();
    const session = request.cookies.get(SESSION_COOKIE)?.value;
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!session || !secret || session !== secret) {
      return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
    }
    return NextResponse.next();
  }

  // ── ロケールリダイレクト ──
  // パスがいずれかのロケールプレフィックスで始まっているか確認
  const hasLocale = LOCALES.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (!hasLocale) {
    // ロケールなし → デフォルトロケール（en）を先頭に付けてリダイレクト
    request.nextUrl.pathname = `/${DEFAULT_LOCALE}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  return NextResponse.next();
}

export const config = {
  // _next/static, _next/image, favicon, uploadsは除外
  matcher: ['/((?!_next/static|_next/image|favicon.ico|uploads).*)'],
};
