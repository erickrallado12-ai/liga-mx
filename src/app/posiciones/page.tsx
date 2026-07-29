"use client";

import { useQuery } from "@tanstack/react-query";
import { api, type FastAPIStanding } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy } from "lucide-react";
import { useState } from "react";

function getLiguillaZone(pos: number): { label: string; color: string; bg: string } {
  if (pos <= 6) return { label: "Liguilla Directa", color: "#00ff33", bg: "bg-[#00ff33]/5" };
  if (pos <= 10) return { label: "Play-In", color: "#ffd700", bg: "bg-amber-400/5" };
  return { label: "Eliminado", color: "#ff3366", bg: "bg-[#ff3366]/5" };
}

export default function PosicionesPage() {
  const [filter, setFilter] = useState<string>("all");

  const query = useQuery({
    queryKey: ["standings"],
    queryFn: () => api.standings.get(),
    retry: false,
    staleTime: 30_000,
  });

  const standings = query.data || [];

  const filtered = standings.filter((s) => {
    if (filter === "all") return true;
    if (filter === "liguilla") return s.position <= 6;
    if (filter === "playin") return s.position >= 7 && s.position <= 10;
    return true;
  });

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Posiciones</h1>
          <p className="text-[10px] text-[#666] font-mono">Apertura 2026</p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => setFilter("all")} className={`text-[10px] px-3 py-1.5 rounded-lg font-medium transition-colors ${filter === "all" ? "bg-white/10 text-white" : "text-[#555] hover:text-white"}`}>Todos</button>
        <button onClick={() => setFilter("liguilla")} className={`text-[10px] px-3 py-1.5 rounded-lg font-medium transition-colors ${filter === "liguilla" ? "bg-[#00ff33]/10 text-[#00ff33]" : "text-[#555] hover:text-white"}`}>Liguilla (1-6)</button>
        <button onClick={() => setFilter("playin")} className={`text-[10px] px-3 py-1.5 rounded-lg font-medium transition-colors ${filter === "playin" ? "bg-amber-400/10 text-amber-400" : "text-[#555] hover:text-white"}`}>Play-In (7-10)</button>
      </div>

      <Card>
        <CardContent className="p-0">
          {query.isLoading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 18 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="border-b border-[#222] text-[#666] text-[9px] uppercase tracking-wider sticky top-0 bg-[#0d0d0d]">
                    <th className="text-left px-4 py-3 font-medium w-10">#</th>
                    <th className="text-left px-2 py-3 font-medium">Equipo</th>
                    <th className="text-center px-2 py-3 font-medium w-10">PJ</th>
                    <th className="text-center px-2 py-3 font-medium w-10">G</th>
                    <th className="text-center px-2 py-3 font-medium w-10">E</th>
                    <th className="text-center px-2 py-3 font-medium w-10">P</th>
                    <th className="text-center px-2 py-3 font-medium w-12">GF</th>
                    <th className="text-center px-2 py-3 font-medium w-12">GC</th>
                    <th className="text-center px-2 py-3 font-medium w-12">DG</th>
                    <th className="text-center px-2 py-3 font-medium w-12">Pts</th>
                    <th className="text-center px-2 py-3 font-medium w-20">Zona</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s, i) => {
                    const zone = getLiguillaZone(s.position);
                    return (
                      <tr key={s.team.id} className={`border-b border-[#181818] hover:bg-white/[0.02] transition-colors ${zone.bg}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {s.position <= 6 ? (
                              <Trophy className="h-3 w-3 text-[#ffd700]" />
                            ) : null}
                            <span className="font-mono font-bold text-white">{s.position}</span>
                          </div>
                        </td>
                        <td className="px-2 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={s.team.logo_url || ""} />
                              <AvatarFallback>{s.team.name[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <span className="font-medium text-white text-[11px]">{s.team.name}</span>
                              {s.team.short_name ? (
                                <span className="text-[8px] text-[#555] ml-1">{s.team.short_name}</span>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="text-center py-3 font-mono text-[#999]">{s.played}</td>
                        <td className="text-center py-3 font-mono text-[#999]">{s.won}</td>
                        <td className="text-center py-3 font-mono text-[#999]">{s.drawn}</td>
                        <td className="text-center py-3 font-mono text-[#999]">{s.lost}</td>
                        <td className="text-center py-3 font-mono text-[#999]">{s.goals_for}</td>
                        <td className="text-center py-3 font-mono text-[#999]">{s.goals_against}</td>
                        <td className={`text-center py-3 font-mono font-bold ${s.goal_difference > 0 ? "text-[#00ff33]" : s.goal_difference < 0 ? "text-[#ff3366]" : "text-[#999]"}`}>
                          {s.goal_difference > 0 ? `+${s.goal_difference}` : s.goal_difference}
                        </td>
                        <td className="text-center py-3 font-mono font-bold text-white text-sm">{s.points}</td>
                        <td className="text-center py-3">
                          <Badge variant={s.position <= 6 ? "success" : s.position <= 10 ? "warning" : "danger"}>
                            {zone.label}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {standings.length === 0 && (
                <div className="p-8 text-center">
                  <p className="text-[10px] text-[#555]">No hay datos de posiciones disponibles. Conecta la API de FastAPI para ver datos reales.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Formato de Competencia</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[10px]">
            <div className="p-3 rounded-lg border border-[#00ff33]/20 bg-[#00ff33]/5">
              <span className="text-[#00ff33] font-bold text-xs">Liguilla Directa</span>
              <p className="text-[#888] mt-1">Posiciones 1-6 clasifican directamente a cuartos de final (ida y vuelta).</p>
            </div>
            <div className="p-3 rounded-lg border border-amber-400/20 bg-amber-400/5">
              <span className="text-amber-400 font-bold text-xs">Play-In</span>
              <p className="text-[#888] mt-1">Posiciones 7-10 disputan el Play-In por los últimos dos lugares de la Liguilla.</p>
            </div>
            <div className="p-3 rounded-lg border border-[#ff3366]/20 bg-[#ff3366]/5">
              <span className="text-[#ff3366] font-bold text-xs">Eliminados</span>
              <p className="text-[#888] mt-1">Posiciones 11+ quedan eliminados y jugarán el siguiente torneo.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
