"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, TrendingUp } from "lucide-react";

export default function ProyeccionPage() {
  const query = useQuery({
    queryKey: ["projection"],
    queryFn: () => api.standings.projection(),
    retry: false,
    staleTime: 60_000,
  });

  const resp = query.data as any;
  const entries = resp?.projected_standings || [];

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="h-5 w-5 text-blue-400" />
        <h1 className="text-lg font-bold text-white tracking-tight">Proyección</h1>
        <Badge variant="default" className="ml-2 text-[9px]">Apertura 2026</Badge>
      </div>

      <p className="text-[10px] text-[#555] mb-4">Proyección de la tabla final basada en modelo Poisson con partidos restantes.</p>

      {query.isLoading ? (
        <div className="space-y-2">{Array.from({ length: 18 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}</div>
      ) : entries.length === 0 ? (
        <Card><CardContent className="p-8 text-center"><p className="text-[10px] text-[#555]">Proyección no disponible. Los datos se generan cuando hay suficientes partidos jugados.</p></CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-[#222]">
              {(entries as any[]).map((e: any, i: number) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02]">
                  <span className="w-7 text-center font-mono font-bold text-sm text-white">{e.projected_position || i + 1}</span>
                  <Avatar className="h-7 w-7"><AvatarImage src={e.logo_url || ""} /><AvatarFallback>{(e.team || "?")[0]}</AvatarFallback></Avatar>
                  <span className="text-[12px] font-semibold text-white flex-1">{e.team}</span>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="text-[#555]">Actual: {e.current_points} pts</span>
                    {e.projected_points != null && <span className="text-white font-bold">{e.projected_points.toFixed(1)} proy.</span>}
                    <span className="text-[#555]">{e.remaining_matches} rest.</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
