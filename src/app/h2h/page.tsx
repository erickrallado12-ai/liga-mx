"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Swords, Search } from "lucide-react";

export default function H2HPage() {
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");

  const teamsQuery = useQuery({
    queryKey: ["teams-all"],
    queryFn: () => api.teams.list(),
    retry: false,
    staleTime: 60_000,
  });

  const allTeams = teamsQuery.data || [];
  const t1 = allTeams.find((t) => t.name.toLowerCase().includes(team1.toLowerCase()));
  const t2 = allTeams.find((t) => t.name.toLowerCase().includes(team2.toLowerCase()));

  const summaryQuery = useQuery({
    queryKey: ["h2h-summary", t1?.id, t2?.id],
    queryFn: () => api.h2h.summary(t1!.id, t2!.id),
    enabled: !!t1 && !!t2 && t1.id !== t2.id,
    retry: false,
    staleTime: 60_000,
  });

  const matchesQuery = useQuery({
    queryKey: ["h2h-matches", t1?.id, t2?.id],
    queryFn: () => api.h2h.get(t1!.id, t2!.id),
    enabled: !!t1 && !!t2 && t1.id !== t2.id,
    retry: false,
    staleTime: 60_000,
  });

  const summary = summaryQuery.data;
  const matches = matchesQuery.data || [];

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Swords className="h-5 w-5 text-amber-400" />
        <h1 className="text-lg font-bold text-white tracking-tight">Historial (H2H)</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-[9px] text-[#666] uppercase tracking-wider mb-1 block">Equipo 1</label>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#555]" />
            <input value={team1} onChange={(e) => setTeam1(e.target.value)} placeholder="Buscar equipo..." className="w-full pl-7 pr-3 py-1.5 text-[10px] bg-[#111] border border-[#222] rounded-lg text-white placeholder-[#555] focus:outline-none focus:border-[#333]" />
          </div>
          {t1 && <span className="text-[10px] text-white mt-1 block px-2">{t1.name}</span>}
        </div>
        <div>
          <label className="text-[9px] text-[#666] uppercase tracking-wider mb-1 block">Equipo 2</label>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#555]" />
            <input value={team2} onChange={(e) => setTeam2(e.target.value)} placeholder="Buscar equipo..." className="w-full pl-7 pr-3 py-1.5 text-[10px] bg-[#111] border border-[#222] rounded-lg text-white placeholder-[#555] focus:outline-none focus:border-[#333]" />
          </div>
          {t2 && <span className="text-[10px] text-white mt-1 block px-2">{t2.name}</span>}
        </div>
      </div>

      {summaryQuery.isLoading ? (
        <Skeleton className="h-32 w-full rounded-xl" />
      ) : summary ? (
        <>
          <Card className="mb-6">
            <CardHeader><CardTitle>Resumen</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-lg border border-[#222]">
                  <p className="text-[9px] text-[#555] uppercase">{summary.team1.name}</p>
                  <p className="text-2xl font-black font-mono text-white mt-1">{summary.team1.wins}</p>
                  <p className="text-[9px] text-[#555]">Victorias</p>
                </div>
                <div className="p-4 rounded-lg border border-[#222]">
                  <p className="text-[9px] text-[#555] uppercase">Empates</p>
                  <p className="text-2xl font-black font-mono text-amber-400 mt-1">{summary.draws}</p>
                  <p className="text-[9px] text-[#555]">de {summary.played} partidos</p>
                </div>
                <div className="p-4 rounded-lg border border-[#222]">
                  <p className="text-[9px] text-[#555] uppercase">{summary.team2.name}</p>
                  <p className="text-2xl font-black font-mono text-white mt-1">{summary.team2.wins}</p>
                  <p className="text-[9px] text-[#555]">Victorias</p>
                </div>
              </div>
              <div className="flex justify-center gap-6 mt-4 text-[10px] text-[#555]">
                <span>Goles {summary.team1.name}: <strong className="text-white">{summary.team1.goals}</strong></span>
                <span>Goles {summary.team2.name}: <strong className="text-white">{summary.team2.goals}</strong></span>
              </div>
            </CardContent>
          </Card>

          {matches.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Partidos</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {matches.map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between p-3 rounded-lg border border-[#222] text-[11px]">
                      <span className="text-[#555] w-20">{m.home_team?.name || m.home_team}</span>
                      <span className="font-mono font-bold text-white">{m.home_score ?? "?"} - {m.away_score ?? "?"}</span>
                      <span className="text-[#555] w-20 text-right">{m.away_team?.name || m.away_team}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : t1 && t2 ? (
        <Card><CardContent className="p-8 text-center"><p className="text-[10px] text-[#555]">No hay historial entre estos equipos.</p></CardContent></Card>
      ) : null}
    </div>
  );
}
