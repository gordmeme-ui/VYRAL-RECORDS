import type { Metadata, Viewport } from "next";
import "./globals.css";
import PWARegister from "@/components/PWARegister";

export const metadata: Metadata = {
  title: "VYRAL RECORDS — Independent Music Label",
  description: "Независимый лейбл, выпускающий треки в любых жанрах.",
  manifest: "/manifest.json",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = {
  themeColor: "#4ADE80",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-bg text-fg antialiased">
  <div className="fixed top-0 left-0 right-0 z-[50] flex items-center justify-center text-4xl font-bold text-white drop-shadow-lg" style={{backgroundColor: "rgba(0,0,0,0.5)"}}>С Новым Годом!</div>
        <PWARegister />
        {children}
      </body>
    </html>
  );
}