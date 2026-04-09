// ルートレイアウト
// html/body/globals.cssのみを提供する最小構成
// Navbar・FooterはLocale別レイアウト（[lang]/layout.tsx）に移譲し、
// adminページには含まれないよう分離している
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Engineer Portfolio",
  description: "Engineer Portfolio",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
