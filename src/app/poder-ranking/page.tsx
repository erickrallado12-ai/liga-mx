"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, Zap } from "lucide-react";

export default function PoderRankingPage() {
  const query = useQuery({
    queryKey: ["power-ranking"],
    queryFn: () => api.powerRanking.get(),
    retry: false,
    staleTime: 60_000,
  });

  const entries = (query.data as any)?.ranking || [];

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Zap className="h-5 w-5 text-amber-400" />
        <h1 className="text-lg font-bold text-white tracking-tight">Power Ranking</h1>
        <Badge variant="default" className="ml-2 text-[9px]">Apertura 2026</Badge>
      </div>

      <p className="text-[10px] text-[#555] mb-4">Ranking de poder basado en puntos por partido y diferencia de goles (escala 0-100).</p>

      {query.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 18 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-[#222]">
                  {entries.map((e: any, i: number) => (
                <div key={i} className="flex items-center gap-4 px-4 py-3 hover:bg-white/[0.02]">
                  <span className={`w-7 text-center font-mono text-sm font-bold ${i === 0 ? "text-amber-400" : i < 4 ? "text-[#00ff33]" : "text-[#555]"}`}>{e.rank}</span>
                  <Avatar className="h-7 w-7"><AvatarImage src={e.team?.logo_url || ""} /><AvatarFallback>{(e.team?.name || "?")[0]}</AvatarFallback></Avatar>
                  <span className="text-[12px] font-semibold text-white flex-1">{e.team?.name}</span>
                  <div className="flex items-center gap-4 text-[10px] font-mono">
                    <span className="text-[#555]">{e.ppg.toFixed(2)} PPG</span>
                    <span className={e.gd_per_game > 0 ? "text-[#00ff33]" : "text-[#ff3366]"}>DG {e.gd_per_game > 0 ? `+${e.gd_per_game}` : e.gd_per_game}</span>
                    <div className="flex items-center gap-1.5 min-w-[60px]">
                      <div className="h-1.5 w-12 rounded-full bg-[#222] overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-[#00ff33]" style={{ width: `${e.rating}%` }} />
                      </div>
                      <span className="text-xs font-bold text-white">{Math.round(e.rating)}</span>
                    </div>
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
