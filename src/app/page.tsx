"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api, type FastAPIMatch, type FastAPIStanding } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { generateMatches, generateTeamStats } from "@/data/mock-data";
import type { Match, TeamStats } from "@/types";
import { ArrowRight, Goal, Trophy, Calendar } from "lucide-react";

function adaptMatches(fastapiMatches: FastAPIMatch[]): Match[] {
  return fastapiMatches.map((m) => {
    const date = m.match_date ? new Date(m.match_date) : new Date();
    return {
      id: m.id,
      homeTeam: m.home_team?.name || `Team ${m.home_team_id}`,
      homeLogo: m.home_team?.logo_url || "",
      homeScore: m.home_score ?? 0,
      awayTeam: m.away_team?.name || `Team ${m.away_team_id}`,
      awayLogo: m.away_team?.logo_url || "",
      awayScore: m.away_score ?? 0,
      competition: "Liga MX",
      date: date.toLocaleDateString("es-MX", { day: "numeric", month: "short" }),
      time: date.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }),
      status: (m.status === "finished" ? "finished" : m.status === "live" ? "live" : "upcoming") as Match["status"],
      homeWinProb: 45,
      drawProb: 25,
      awayWinProb: 30,
      thumbnail: "",
    };
  });
}

function adaptStandings(standings: FastAPIStanding[]): TeamStats[] {
  return standings.map((s) => ({
    id: s.team.id,
    name: s.team.name,
    logo: s.team.logo_url || "",
    played: s.played,
    wins: s.won,
    draws: s.drawn,
    losses: s.lost,
    goalsFor: s.goals_for,
    goalsAgainst: s.goals_against,
    goalDifference: s.goal_difference,
    points: s.points,
    form: [],
    xG: 0,
    xGA: 0,
  }));
}

function getLiguillaZone(pos: number): { label: string; color: string } {
  if (pos <= 6) return { label: "Liguilla", color: "#00ff33" };
  if (pos <= 10) return { label: "Play-In", color: "#ffd700" };
  return { label: "Eliminado", color: "#ff3366" };
}

export default function Home() {
  const fallbackTeamStats = useMemo(() => generateTeamStats(), []);
  const fallbackMatches = useMemo(() => generateMatches(), []);

  const standingsQuery = useQuery({
    queryKey: ["standings-main"],
    queryFn: () => api.standings.get(),
    retry: false,
    staleTime: 30_000,
  });

  const matchesQuery = useQuery({
    queryKey: ["matches-main"],
    queryFn: () => api.matches.all({ limit: 10 }),
    retry: false,
    staleTime: 30_000,
  });

  const scorersQuery = useQuery({
    queryKey: ["scorers-main"],
    queryFn: () => api.players.topScorers(),
    retry: false,
    staleTime: 30_000,
  });

  const standings: TeamStats[] = useMemo(() => {
    if (standingsQuery.data?.length) return adaptStandings(standingsQuery.data);
    return fallbackTeamStats;
  }, [standingsQuery.data, fallbackTeamStats]);

  const matches: Match[] = useMemo(() => {
    if (matchesQuery.data?.length) return adaptMatches(matchesQuery.data);
    return fallbackMatches;
  }, [matchesQuery.data, fallbackMatches]);

  const isLive = !!matchesQuery.data?.length;

  return (
    <div className="p-6 max-w-[1440px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Resumen</h1>
          <p className="text-[10px] text-[#666] font-mono">Apertura 2026 · {isLive ? "Datos en vivo" : "Demostración"}</p>
        </div>
        {isLive && (
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00ff33] animate-pulse" />
            <span className="text-[9px] text-[#00ff33]/60 font-mono">EN VIVO</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-3.5 w-3.5 text-[#ffd700]" />
              <CardTitle>Posiciones</CardTitle>
            </div>
            <Link href="/posiciones">
              <Button variant="ghost" size="sm" className="text-[10px] gap-1">
                Ver todo <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="border-b border-[#222] text-[#666] text-[9px] uppercase tracking-wider">
                    <th className="text-left px-4 py-2 font-medium w-8">#</th>
                    <th className="text-left px-2 py-2 font-medium">Equipo</th>
                    <th className="text-center px-2 py-2 font-medium w-8">PJ</th>
                    <th className="text-center px-2 py-2 font-medium w-8">G</th>
                    <th className="text-center px-2 py-2 font-medium w-8">E</th>
                    <th className="text-center px-2 py-2 font-medium w-8">P</th>
                    <th className="text-center px-2 py-2 font-medium w-10">DG</th>
                    <th className="text-center px-2 py-2 font-medium w-10">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.slice(0, 6).map((s) => {
                    const zone = getLiguillaZone(s.id);
                    return (
                      <tr key={s.id} className="border-b border-[#181818] hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-2.5">
                          <span className="font-mono font-bold text-white">{s.id}</span>
                        </td>
                        <td className="px-2 py-2.5">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-5 w-5">
                              <AvatarImage src={s.logo} />
                              <AvatarFallback>{s.name[0]}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-white text-[11px]">{s.name}</span>
                          </div>
                        </td>
                        <td className="text-center py-2.5 font-mono text-[#999]">{s.played}</td>
                        <td className="text-center py-2.5 font-mono text-[#999]">{s.wins}</td>
                        <td className="text-center py-2.5 font-mono text-[#999]">{s.draws}</td>
                        <td className="text-center py-2.5 font-mono text-[#999]">{s.losses}</td>
                        <td className={`text-center py-2.5 font-mono font-bold ${s.goalDifference > 0 ? "text-[#00ff33]" : s.goalDifference < 0 ? "text-[#ff3366]" : "text-[#999]"}`}>
                          {s.goalDifference > 0 ? `+${s.goalDifference}` : s.goalDifference}
                        </td>
                        <td className="text-center py-2.5 font-mono font-bold text-white">{s.points}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-[#222]">
              <Link href="/posiciones">
                <Button variant="ghost" size="sm" className="w-full text-[10px] text-[#666] hover:text-white">
                  Ver tabla completa de posiciones
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Goal className="h-3.5 w-3.5 text-[#00ff33]" />
              <CardTitle>Goleadores</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {scorersQuery.isLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <ScrollArea className="h-[320px]">
                {(scorersQuery.data || []).slice(0, 10).map((s, i) => (
                  <div key={s.id} className="flex items-center justify-between px-4 py-2.5 border-b border-[#181818] hover:bg-white/[0.02]">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-5 text-center font-mono text-[10px] font-bold ${i === 0 ? "text-[#ffd700]" : i < 3 ? "text-[#666]" : "text-[#444]"}`}>
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-[11px] font-medium text-white">{s.player}</p>
                        <p className="text-[8px] text-[#555]">{s.team}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold font-mono text-[#00ff33]">{s.goals}</span>
                      {s.assists ? (
                        <span className="text-[9px] text-[#555] font-mono">{s.assists} asist.</span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-blue-400" />
            <CardTitle>Últimos Partidos</CardTitle>
          </div>
          <Link href="/partidos">
            <Button variant="ghost" size="sm" className="text-[10px] gap-1">
              Ver todos <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matches.slice(0, 6).map((m) => (
              <div key={m.id} className="flex items-center justify-between p-3 rounded-lg border border-[#222] bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={m.homeLogo} />
                    <AvatarFallback>{m.homeTeam[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-[11px] font-medium text-white truncate">{m.homeTeam}</span>
                </div>
                <div className="flex flex-col items-center mx-3 min-w-[60px]">
                  <span className="text-sm font-black font-mono text-white">
                    {m.status === "upcoming" ? "vs" : `${m.homeScore} - ${m.awayScore}`}
                  </span>
                  <Badge variant={m.status === "finished" ? "default" : m.status === "live" ? "success" : "warning"} className="mt-1">
                    {m.status === "finished" ? "Final" : m.status === "live" ? "En Vivo" : m.date}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 flex-1 min-w-0 justify-end">
                  <span className="text-[11px] font-medium text-white truncate">{m.awayTeam}</span>
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={m.awayLogo} />
                    <AvatarFallback>{m.awayTeam[0]}</AvatarFallback>
                  </Avatar>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
