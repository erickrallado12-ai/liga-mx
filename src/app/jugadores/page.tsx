"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, type FastAPITopScorer, type FastAPILeaderboardEntry } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Goal, Trophy, BarChart3, Search } from "lucide-react";

export default function JugadoresPage() {
  const [tab, setTab] = useState("goleadores");
  const [search, setSearch] = useState("");

  const scorersQuery = useQuery({
    queryKey: ["top-scorers-page"],
    queryFn: () => api.players.topScorers(),
    retry: false,
    staleTime: 30_000,
  });

  const assistsQuery = useQuery({
    queryKey: ["top-assists-page"],
    queryFn: () => api.players.leaderboard("assists", 50),
    retry: false,
    staleTime: 30_000,
  });

  const ratingsQuery = useQuery({
    queryKey: ["top-ratings-page"],
    queryFn: () => api.players.leaderboard("rating", 50),
    retry: false,
    staleTime: 30_000,
  });

  const scorers = scorersQuery.data || [];
  const assists = assistsQuery.data || [];
  const ratings = ratingsQuery.data || [];

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Jugadores</h1>
          <p className="text-[10px] text-[#666] font-mono">Apertura 2026</p>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#555]" />
          <input
            type="text"
            placeholder="Buscar jugador..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-48 pl-7 pr-3 py-1.5 text-[10px] bg-[#111] border border-[#222] rounded-lg text-white placeholder-[#555] focus:outline-none focus:border-[#333]"
          />
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="goleadores">
            <Goal className="h-3 w-3 mr-1.5" /> Goleadores
          </TabsTrigger>
          <TabsTrigger value="asistencias">
            <Trophy className="h-3 w-3 mr-1.5" /> Asistencias
          </TabsTrigger>
          <TabsTrigger value="valoraciones">
            <BarChart3 className="h-3 w-3 mr-1.5" /> Valoraciones
          </TabsTrigger>
        </TabsList>

        <TabsContent value="goleadores" className="mt-4">
          <LeaderboardTable data={scorers} type="scorers" search={search} isLoading={scorersQuery.isLoading} />
        </TabsContent>
        <TabsContent value="asistencias" className="mt-4">
          <LeaderboardTable data={assists} type="assists" search={search} isLoading={assistsQuery.isLoading} />
        </TabsContent>
        <TabsContent value="valoraciones" className="mt-4">
          <LeaderboardTable data={ratings} type="ratings" search={search} isLoading={ratingsQuery.isLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LeaderboardTable({
  data,
  type,
  search,
  isLoading,
}: {
  data: FastAPITopScorer[] | FastAPILeaderboardEntry[];
  type: "scorers" | "assists" | "ratings";
  search: string;
  isLoading: boolean;
}) {
  const filtered = (data as any[]).filter((p) =>
    (p.player || p.name || "").toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 space-y-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="divide-y divide-[#222]">
          {filtered.map((p: any, i: number) => {
            const name = p.player || p.name || "—";
            const team = p.team || p.team_name || "—";
            const value = type === "scorers" ? p.goals : p.value;
            const secondary = type === "scorers" ? p.assists : p.appearances;
            const secondaryLabel = type === "scorers" ? "asist." : "part.";
            const rank = p.rank || i + 1;

            return (
              <div key={p.id || i} className="flex items-center justify-between px-4 py-2.5 hover:bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <span className={`w-6 text-center font-mono text-[10px] font-bold ${rank === 1 ? "text-[#ffd700]" : rank <= 3 ? "text-[#888]" : "text-[#444]"}`}>
                    {rank}
                  </span>
                  <div>
                    <p className="text-[11px] font-medium text-white">{name}</p>
                    <p className="text-[8px] text-[#555]">{team}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold font-mono text-[#00ff33]">{value}</span>
                  {secondary !== undefined && (
                    <span className="text-[9px] text-[#555] font-mono">{secondary} {secondaryLabel}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {filtered.length === 0 && (
          <p className="text-[10px] text-[#555] text-center py-6">
            {search ? `Sin resultados para "${search}"` : "No hay datos disponibles."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
