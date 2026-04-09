import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

// OGP設定：SNSシェア時のプレビュー情報
export const metadata: Metadata = {
  title: "kyu | Fullstack Engineer",
  description:
    "TypeScript / Node.js / AWS を軸とするフルスタックエンジニアのポートフォリオ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full">
        <Navbar />
        {children}
        {/* フッター */}
        <footer className="py-8 px-6 border-t border-[var(--border)] mt-16">
          <p className="text-center text-xs text-[var(--muted)]">
            © {new Date().getFullYear()} kyu. Built with Next.js + Prisma.
          </p>
        </footer>
      </body>
    </html>
  );
}
