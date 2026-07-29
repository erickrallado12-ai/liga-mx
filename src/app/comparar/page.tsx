"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, Search } from "lucide-react";

export default function CompararPage() {
  const [tab, setTab] = useState("equipos");
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");

  const teamsQuery = useQuery({
    queryKey: ["teams-all"],
    queryFn: () => api.teams.list(),
    retry: false,
    staleTime: 60_000,
  });

  const allTeams = teamsQuery.data || [];

  const teamAData = allTeams.find((t) => t.name.toLowerCase().includes(teamA.toLowerCase()));
  const teamBData = allTeams.find((t) => t.name.toLowerCase().includes(teamB.toLowerCase()));

  const compareQuery = useQuery({
    queryKey: ["compare-teams", teamAData?.id, teamBData?.id],
    queryFn: () => api.compare.teams(teamAData!.id, teamBData!.id),
    enabled: !!teamAData && !!teamBData && teamAData.id !== teamBData.id,
    retry: false,
    staleTime: 60_000,
  });

  const comparison = compareQuery.data;

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="h-5 w-5 text-blue-400" />
        <h1 className="text-lg font-bold text-white tracking-tight">Comparar</h1>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="equipos">Equipos</TabsTrigger>
          <TabsTrigger value="jugadores">Jugadores</TabsTrigger>
        </TabsList>

        <TabsContent value="equipos" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-[9px] text-[#666] uppercase tracking-wider mb-1 block">Equipo A</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#555]" />
                <input value={teamA} onChange={(e) => setTeamA(e.target.value)} placeholder="Buscar equipo..." className="w-full pl-7 pr-3 py-1.5 text-[10px] bg-[#111] border border-[#222] rounded-lg text-white placeholder-[#555] focus:outline-none focus:border-[#333]" />
              </div>
              {teamAData && (
                <div className="flex items-center gap-2 mt-2 px-2">
                  <Avatar className="h-5 w-5"><AvatarImage src={teamAData.logo_url || ""} /><AvatarFallback>{teamAData.name[0]}</AvatarFallback></Avatar>
                  <span className="text-[11px] text-white">{teamAData.name}</span>
                </div>
              )}
            </div>
            <div>
              <label className="text-[9px] text-[#666] uppercase tracking-wider mb-1 block">Equipo B</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#555]" />
                <input value={teamB} onChange={(e) => setTeamB(e.target.value)} placeholder="Buscar equipo..." className="w-full pl-7 pr-3 py-1.5 text-[10px] bg-[#111] border border-[#222] rounded-lg text-white placeholder-[#555] focus:outline-none focus:border-[#333]" />
              </div>
              {teamBData && (
                <div className="flex items-center gap-2 mt-2 px-2">
                  <Avatar className="h-5 w-5"><AvatarImage src={teamBData.logo_url || ""} /><AvatarFallback>{teamBData.name[0]}</AvatarFallback></Avatar>
                  <span className="text-[11px] text-white">{teamBData.name}</span>
                </div>
              )}
            </div>
          </div>

          {compareQuery.isLoading ? (
            <Skeleton className="h-48 w-full rounded-xl" />
          ) : comparison ? (
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-3 gap-4 text-[11px]">
                  <div className="col-span-3 grid grid-cols-3 gap-4 py-2 border-b border-[#222] font-bold">
                    <span className="text-right text-white">{comparison.a.name}</span>
                    <span className="text-center text-[#666] text-[9px]">Métrica</span>
                    <span className="text-white">{comparison.b.name}</span>
                  </div>
                  {(() => {
                    const aStanding = comparison.a.standing || {};
                    const bStanding = comparison.b.standing || {};
                    const rows = [
                      ["Posición", aStanding.position, bStanding.position],
                      ["Puntos", aStanding.points, bStanding.points],
                      ["Jugados", aStanding.played, bStanding.played],
                      ["Ganados", aStanding.won, bStanding.won],
                      ["Empatados", aStanding.drawn, bStanding.drawn],
                      ["Perdidos", aStanding.lost, bStanding.lost],
                      ["Goles a favor", aStanding.goals_for, bStanding.goals_for],
                      ["Goles en contra", aStanding.goals_against, bStanding.goals_against],
                      ["Diferencia", aStanding.goal_difference, bStanding.goal_difference],
                      ["xG", comparison.a.xg, comparison.b.xg],
                      ["Goles totales", comparison.a.goals, comparison.b.goals],
                    ];
                    return rows.map(([label, aVal, bVal]) => (
                      <div key={label} className="col-span-3 grid grid-cols-3 gap-4 py-2 border-b border-[#222]">
                        <span className="text-right font-mono font-bold text-white">{String(aVal ?? "—")}</span>
                        <span className="text-center text-[#666] capitalize text-[9px]">{label}</span>
                        <span className="font-mono font-bold text-white">{String(bVal ?? "—")}</span>
                      </div>
                    ));
                  })()}
                </div>
              </CardContent>
            </Card>
          ) : teamAData && teamBData ? (
            <Card><CardContent className="p-8 text-center"><p className="text-[10px] text-[#555]">Selecciona dos equipos diferentes para comparar.</p></CardContent></Card>
          ) : null}
        </TabsContent>

        <TabsContent value="jugadores" className="mt-4">
          <Card><CardContent className="p-8 text-center"><p className="text-[10px] text-[#555]">Usa los perfiles de jugador para ver estadísticas detalladas.</p></CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
