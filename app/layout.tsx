import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claud Ads — Audyt reklam Google Ads & Meta Ads",
  description: "Analizuj strony z ofertą audytu reklam dzięki AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
