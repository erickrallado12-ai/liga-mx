import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "./providers";
import { AppSidebar } from "@/components/app-sidebar";
import { LiveTicker } from "@/components/live-ticker";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Liga MX Analytics — Apertura 2026",
  description: "Analítica avanzada de la Liga MX. Estadísticas en vivo, posiciones, partidos y más.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Providers>
          <AppSidebar />
          <main className="lg:pl-56 pt-12 lg:pt-0 min-h-screen bg-[#050505]">
            {children}
          </main>
          <LiveTicker />
        </Providers>
      </body>
    </html>
  );
}
