"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, type FastAPIMatch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Calendar, Swords, Clock } from "lucide-react";

function formatDate(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" });
}

function formatTime(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

function MatchRow({ m }: { m: FastAPIMatch }) {
  const isFinished = m.status === "finished";
  const isLive = m.status === "live";
  const isUpcoming = m.status === "scheduled" || m.status === "upcoming";

  return (
    <div className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
      isLive ? "border-[#00ff33]/30 bg-[#00ff33]/5" : "border-[#222] bg-white/[0.02] hover:bg-white/[0.04]"
    }`}>
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <Avatar className="h-8 w-8">
          <AvatarImage src={m.home_team?.logo_url || ""} />
          <AvatarFallback>{m.home_team?.name?.[0] || "?"}</AvatarFallback>
        </Avatar>
        <span className="text-[12px] font-semibold text-white truncate">{m.home_team?.name || "Local"}</span>
      </div>

      <div className="flex flex-col items-center mx-4 min-w-[80px]">
        {isFinished || isLive ? (
          <>
            <span className={`text-lg font-black font-mono ${isLive ? "text-[#00ff33]" : "text-white"}`}>
              {m.home_score ?? "-"} - {m.away_score ?? "-"}
            </span>
            <Badge variant={isLive ? "success" : "default"} className="mt-1">
              {isLive ? "En Vivo" : "Final"}
            </Badge>
          </>
        ) : (
          <>
            <span className="text-[9px] text-[#888] font-mono">vs</span>
            <span className="text-[8px] text-[#555]">{formatTime(m.match_date)}</span>
          </>
        )}
      </div>

      <div className="flex items-center gap-3 flex-1 min-w-0 justify-end">
        <span className="text-[12px] font-semibold text-white truncate">{m.away_team?.name || "Visitante"}</span>
        <Avatar className="h-8 w-8">
          <AvatarImage src={m.away_team?.logo_url || ""} />
          <AvatarFallback>{m.away_team?.name?.[0] || "?"}</AvatarFallback>
        </Avatar>
      </div>

      {isUpcoming && (
        <div className="hidden md:block ml-4 text-[8px] text-[#555] font-mono w-24 text-right">
          J{m.week_number || "?"}
        </div>
      )}
    </div>
  );
}

export default function PartidosPage() {
  const [tab, setTab] = useState("all");

  const query = useQuery({
    queryKey: ["matches-page"],
    queryFn: () => api.matches.all({ limit: 50 }),
    retry: false,
    staleTime: 30_000,
  });

  const matches = query.data || [];

  const filtered = useMemo(() => {
    if (tab === "all") return matches;
    if (tab === "finished") return matches.filter((m) => m.status === "finished");
    if (tab === "live") return matches.filter((m) => m.status === "live");
    if (tab === "upcoming") return matches.filter((m) => m.status === "scheduled" || m.status === "upcoming");
    return matches;
  }, [matches, tab]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, FastAPIMatch[]> = {};
    filtered.forEach((m) => {
      const date = m.match_date ? new Date(m.match_date).toDateString() : "sin-fecha";
      if (!groups[date]) groups[date] = [];
      groups[date].push(m);
    });
    return Object.entries(groups).sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime());
  }, [filtered]);

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Partidos</h1>
          <p className="text-[10px] text-[#666] font-mono">Apertura 2026 · Todos los partidos</p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="finished">Finalizados</TabsTrigger>
          <TabsTrigger value="live">En Vivo</TabsTrigger>
          <TabsTrigger value="upcoming">Próximos</TabsTrigger>
        </TabsList>
      </Tabs>

      {query.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : groupedByDate.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Swords className="h-8 w-8 text-[#333] mx-auto mb-2" />
            <p className="text-[10px] text-[#555]">No se encontraron partidos. Conecta la API para ver datos reales.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {groupedByDate.map(([dateKey, dateMatches]) => (
            <div key={dateKey}>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-3 w-3 text-[#555]" />
                <span className="text-[10px] font-medium text-[#666] uppercase tracking-wider">
                  {dateKey === "sin-fecha" ? "Sin fecha" : formatDate(dateMatches[0]?.match_date)}
                </span>
                <span className="text-[8px] text-[#444] font-mono">{dateMatches.length} partidos</span>
              </div>
              <div className="space-y-2">
                {dateMatches.map((m) => (
                  <MatchRow key={m.id} m={m} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
