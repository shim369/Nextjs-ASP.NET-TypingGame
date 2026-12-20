import type { Metadata } from "next";
import { JetBrains_Mono, Noto_Sans_JP, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
});
const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-jetbrains-mono",
});
const notoSansJp = Noto_Sans_JP({
  weight: ["400", "700", "900"],
  preload: false,
  variable: "--font-noto-sans-jp",
});

export const metadata: Metadata = {
  title: "TYPE/10 — Next.js × ASP.NET Core Typing Game",
  description: "APIから届く単語を、10秒間でいくつ正しく打てるか。シンプルなタイピングゲーム。",
};

// Rendered per request so that every response gets its own CSP nonce (see src/proxy.ts).
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ja"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} ${notoSansJp.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
