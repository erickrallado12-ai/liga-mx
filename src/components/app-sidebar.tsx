"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Trophy,
  Swords,
  Users,
  Goal,
  CalendarDays,
  Newspaper,
  Zap,
  BarChart3,
  TrendingUp,
  Swords as H2HIcon,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const MAIN_NAV = [
  { href: "/", label: "Inicio", icon: LayoutDashboard },
  { href: "/posiciones", label: "Posiciones", icon: Trophy },
  { href: "/partidos", label: "Partidos", icon: Swords },
  { href: "/calendario", label: "Calendario", icon: CalendarDays },
  { href: "/equipos", label: "Equipos", icon: Users },
  { href: "/jugadores", label: "Jugadores", icon: Goal },
];

const ANALYTICS_NAV = [
  { href: "/poder-ranking", label: "Power Ranking", icon: Zap },
  { href: "/proyeccion", label: "Proyección", icon: TrendingUp },
  { href: "/comparar", label: "Comparar", icon: BarChart3 },
  { href: "/h2h", label: "Historial (H2H)", icon: H2HIcon },
];

const MEDIA_NAV = [
  { href: "/liguilla", label: "Liguilla", icon: Trophy },
  { href: "/noticias", label: "Noticias", icon: Newspaper },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const sidebarContent = (
    <aside className="fixed left-0 top-0 z-40 h-full w-56 border-r border-[#1a1a1a] bg-[#080808] flex flex-col overflow-y-auto">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-[#1a1a1a]">
        <div className="w-6 h-6 rounded-md bg-[#00ff33] flex items-center justify-center">
          <span className="text-[11px] font-bold text-[#050505]">LM</span>
        </div>
        <div>
          <h1 className="text-xs font-semibold text-white tracking-tight">Liga MX</h1>
          <p className="text-[8px] text-[#555] font-mono">Apertura 2026</p>
        </div>
      </div>

      <div className="flex-1 px-3 py-3 space-y-4">
        <div>
          <p className="px-3 text-[8px] text-[#444] uppercase tracking-widest font-mono mb-1">General</p>
          <nav className="space-y-0.5">
            {MAIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                  className={cn("flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200",
                    isActive(item.href)
                      ? "bg-[#00ff33]/10 text-[#00ff33] border border-[#00ff33]/10"
                      : "text-[#555] hover:text-[#ccc] hover:bg-white/5 border border-transparent"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-3 text-[8px] text-[#444] uppercase tracking-widest font-mono mb-1">Analítica</p>
          <nav className="space-y-0.5">
            {ANALYTICS_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                  className={cn("flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200",
                    isActive(item.href)
                      ? "bg-blue-400/10 text-blue-400 border border-blue-400/10"
                      : "text-[#555] hover:text-[#ccc] hover:bg-white/5 border border-transparent"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-3 text-[8px] text-[#444] uppercase tracking-widest font-mono mb-1">Media</p>
          <nav className="space-y-0.5">
            {MEDIA_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                  className={cn("flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200",
                    isActive(item.href)
                      ? "bg-amber-400/10 text-amber-400 border border-amber-400/10"
                      : "text-[#555] hover:text-[#ccc] hover:bg-white/5 border border-transparent"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="px-3 py-3 border-t border-[#1a1a1a]">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.02]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00ff33] animate-pulse" />
          <span className="text-[8px] text-[#444] font-mono">API conectada</span>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <button onClick={() => setOpen(!open)}
        className="fixed top-3 left-3 z-50 flex lg:hidden items-center justify-center w-8 h-8 rounded-lg bg-[#0d0d0d] border border-[#222] text-[#888] hover:text-white"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>
      <div className="hidden lg:block">{sidebarContent}</div>
      {open && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
