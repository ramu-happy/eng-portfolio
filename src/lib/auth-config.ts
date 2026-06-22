// proxy.ts（Edge runtime）と actions.ts（Node.js）の両方から参照するため
// Node.js APIに依存しないピュアな定数のみここに置く
export const SESSION_COOKIE = "admin_session";
export const MAX_AGE = 60 * 60 * 24 * 30; // 30日
