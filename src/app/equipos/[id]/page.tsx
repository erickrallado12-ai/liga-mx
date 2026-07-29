"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, type FastAPIMatch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, MapPin, Building, Users, Goal, Calendar, Swords, TrendingUp, AlertTriangle } from "lucide-react";
import Link from "next/link";

function formatDate(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

function formatTime(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="p-3 rounded-lg border border-[#222] text-center">
      <p className="text-[9px] text-[#666] uppercase tracking-wider">{label}</p>
      <p className={`text-lg font-bold font-mono mt-1 ${accent || "text-white"}`}>{value}</p>
    </div>
  );
}

function MatchCard({ m }: { m: FastAPIMatch }) {
  const isFinished = m.status === "finished";
  const isLive = m.status === "live";
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${isLive ? "border-[#00ff33]/30 bg-[#00ff33]/5" : "border-[#222] hover:bg-white/[0.02]"}`}>
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <Avatar className="h-6 w-6"><AvatarImage src={m.home_team?.logo_url || ""} /><AvatarFallback>{m.home_team?.name?.[0] || "?"}</AvatarFallback></Avatar>
        <span className="text-[11px] font-medium text-white truncate">{m.home_team?.name || "?"}</span>
      </div>
      <div className="flex flex-col items-center mx-3 min-w-[60px]">
        {isFinished || isLive ? (
          <>
            <span className={`text-sm font-black font-mono ${isLive ? "text-[#00ff33]" : "text-white"}`}>{m.home_score ?? "-"} - {m.away_score ?? "-"}</span>
            <Badge variant={isLive ? "success" : "default"}>{isLive ? "En Vivo" : "Final"}</Badge>
          </>
        ) : (
          <>
            <span className="text-[8px] text-[#888]">{formatDate(m.match_date)}</span>
            <span className="text-[8px] text-[#555]">{formatTime(m.match_date)}</span>
          </>
        )}
      </div>
      <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
        <span className="text-[11px] font-medium text-white truncate">{m.away_team?.name || "?"}</span>
        <Avatar className="h-6 w-6"><AvatarImage src={m.away_team?.logo_url || ""} /><AvatarFallback>{m.away_team?.name?.[0] || "?"}</AvatarFallback></Avatar>
      </div>
    </div>
  );
}

export default function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const teamId = Number(id);

  const teamQuery = useQuery({ queryKey: ["team", teamId], queryFn: () => api.teams.get(teamId), retry: false, staleTime: 60_000 });
  const profileQuery = useQuery({ queryKey: ["team-profile", teamId], queryFn: () => api.teams.profile(teamId), retry: false, staleTime: 60_000 });
  const formQuery = useQuery({ queryKey: ["team-form", teamId], queryFn: () => api.teams.form(teamId), retry: false, staleTime: 60_000 });
  const playersQuery = useQuery({ queryKey: ["team-players", teamId], queryFn: () => api.teams.players(teamId), retry: false, staleTime: 60_000 });
  const matchesQuery = useQuery({ queryKey: ["team-matches", teamId], queryFn: () => api.matches.all({ team_id: teamId, limit: 20 }), retry: false, staleTime: 30_000 });
  const standingsQuery = useQuery({ queryKey: ["standings-for-team"], queryFn: () => api.standings.get(), retry: false, staleTime: 30_000 });
  const seasonStatsQuery = useQuery({ queryKey: ["team-season-stats", teamId], queryFn: () => api.teams.seasonStats(teamId), retry: false, staleTime: 60_000 });
  const disciplineQuery = useQuery({ queryKey: ["team-discipline", teamId], queryFn: () => api.teams.discipline(teamId), retry: false, staleTime: 60_000 });
  const streakQuery = useQuery({ queryKey: ["team-streak", teamId], queryFn: () => api.teams.streak(teamId), retry: false, staleTime: 60_000 });

  const team = teamQuery.data;
  const profile = profileQuery.data;
  const form = formQuery.data;
  const players = playersQuery.data;
  const matches = matchesQuery.data;
  const standing = standingsQuery.data?.find((s) => s.team.id === teamId);
  const seasonStats = seasonStatsQuery.data;
  const discipline = disciplineQuery.data;
  const streak = streakQuery.data;
  const isLoading = teamQuery.isLoading;

  if (isLoading) {
    return (
      <div className="p-6 max-w-[1200px] mx-auto">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="p-6 max-w-[1200px] mx-auto text-center">
        <p className="text-[#666]">Equipo no encontrado</p>
        <Link href="/equipos"><Button variant="ghost" size="sm" className="mt-4">Volver a equipos</Button></Link>
      </div>
    );
  }

  const seasonStatsEntries = seasonStats?.categories
    ? Object.entries(seasonStats.categories as Record<string, Record<string, number>>).flatMap(([group, stats]) =>
        Object.entries(stats).map(([key, val]) => ({ group, key, val }))
      )
    : [];

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/equipos"><Button variant="ghost" size="icon" className="h-8 w-8"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <Avatar className="h-10 w-10 ring-2 ring-white/10"><AvatarImage src={team.logo_url || ""} /><AvatarFallback>{team.name[0]}</AvatarFallback></Avatar>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">{team.name}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            {team.short_name && <span className="text-[9px] text-[#555]">{team.short_name}</span>}
            {team.founded && <span className="text-[8px] text-[#444]">Fundado {team.founded}</span>}
            {standing && <Badge variant={standing.position <= 6 ? "success" : standing.position <= 10 ? "warning" : "danger"}>#{standing.position}</Badge>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="Posición" value={standing ? `#${standing.position}` : "—"} accent="#ffd700" />
        <StatCard label="Puntos" value={standing?.points ?? "—"} />
        <StatCard label="PJ" value={standing?.played ?? "—"} />
        <StatCard label={`DG ${standing ? `(${standing.goals_for}-${standing.goals_against})` : ""}`} value={standing?.goal_difference ?? "—"} accent={standing && standing.goal_difference > 0 ? "#00ff33" : "#ff3366"} />
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-6 text-[10px] text-[#666]">
        {team.city && <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {team.city}</div>}
        {team.stadium?.name && (
          <div className="flex items-center gap-1.5">
            <Building className="h-3 w-3" /> {team.stadium.name}
            {team.stadium.capacity ? ` (${team.stadium.capacity.toLocaleString("es-MX")})` : ""}
          </div>
        )}
        {form?.summary && <div className="flex items-center gap-1.5"><Swords className="h-3 w-3" /><span className="text-[#00ff33]">{form.summary.W}G</span><span className="text-amber-400">{form.summary.D}E</span><span className="text-[#ff3366]">{form.summary.L}P</span></div>}
        {streak?.streaks && (
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-3 w-3 text-blue-400" />
            {streak.streaks.unbeaten > 1 && <span className="text-[#00ff33]">{streak.streaks.unbeaten} sin perder</span>}
          </div>
        )}
      </div>

      <Tabs defaultValue="matches">
        <TabsList>
          <TabsTrigger value="matches">Partidos</TabsTrigger>
          <TabsTrigger value="players">Jugadores</TabsTrigger>
          <TabsTrigger value="stats">Estadísticas</TabsTrigger>
          <TabsTrigger value="discipline">Disciplina</TabsTrigger>
          <TabsTrigger value="streak">Rachas</TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Partidos</CardTitle></CardHeader>
            <CardContent>
              {!matches || matches.length === 0 ? (
                <p className="text-[10px] text-[#555] text-center py-4">No hay partidos registrados.</p>
              ) : (
                <div className="space-y-2">{matches.map((m) => <MatchCard key={m.id} m={m} />)}</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="players" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Plantilla {players ? `(${players.length})` : ""}</CardTitle></CardHeader>
            <CardContent>
              {!players || players.length === 0 ? (
                <p className="text-[10px] text-[#555] text-center py-4">No hay jugadores registrados.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {players.map((p) => (
                    <Link key={p.id} href={`/jugadores/${p.id}`}>
                      <div className="flex items-center gap-2.5 p-2.5 rounded-lg border border-[#222] hover:bg-white/[0.02] cursor-pointer">
                        <Avatar className="h-7 w-7"><AvatarImage src={p.photo_url || ""} /><AvatarFallback className="text-[9px]">{p.name[0]}</AvatarFallback></Avatar>
                        <div>
                          <p className="text-[11px] font-medium text-white">{p.name}</p>
                          <div className="flex items-center gap-1.5">
                            {p.position && <span className="text-[8px] text-[#555]">{p.position}</span>}
                            {p.number && <span className="text-[8px] text-[#444] font-mono">#{p.number}</span>}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Estadísticas de Temporada</CardTitle></CardHeader>
            <CardContent>
              {seasonStatsEntries.length > 0 ? (
                <div className="space-y-4">
                  {Object.entries(seasonStats?.categories || {}).map(([group, stats]) => (
                    <div key={group}>
                      <h3 className="text-[10px] font-bold text-[#666] uppercase tracking-wider mb-2">{group.replace(/([A-Z])/g, " $1").trim()}</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {Object.entries(stats as Record<string, number>).map(([key, val]) => (
                          <div key={key} className="p-2 rounded-lg border border-[#222]">
                            <p className="text-[7px] text-[#555] uppercase tracking-wider">{key.replace(/([A-Z])/g, " $1").trim()}</p>
                            <p className="text-xs font-bold font-mono text-white mt-0.5">{typeof val === "number" ? (Number.isInteger(val) ? val : val.toFixed(2)) : String(val)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">Estadísticas no disponibles.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discipline" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Disciplina {discipline?.totals ? `(${discipline.totals.discipline_points} pts)` : ""}</CardTitle></CardHeader>
            <CardContent>
              {discipline?.players?.length ? (
                <div className="divide-y divide-[#222]">
                  {discipline.players.map((p: any, i: number) => (
                    <div key={i} className="flex items-center justify-between py-2.5 text-[11px]">
                      <span className="text-white font-medium">{p.player}</span>
                      <div className="flex items-center gap-3 text-[10px] font-mono">
                        <span className="text-amber-400">{p.yellow_cards} TA</span>
                        <span className="text-[#ff3366]">{p.red_cards} TR</span>
                        <span className="text-[#555]">{p.discipline_points} pts</span>
                        {p.suspension_risk && <AlertTriangle className="h-3 w-3 text-amber-400" />}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">No hay datos de disciplina.</p>
              )}
              {discipline?.totals && (
                <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[#222] text-[10px] text-[#555]">
                  <span>Total TA: <strong className="text-amber-400">{discipline.totals.yellow_cards}</strong></span>
                  <span>Total TR: <strong className="text-[#ff3366]">{discipline.totals.red_cards}</strong></span>
                  <span>Puntos: <strong className="text-white">{discipline.totals.discipline_points}</strong></span>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="streak" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Rachas Actuales</CardTitle></CardHeader>
            <CardContent>
              {streak?.streaks ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.entries(streak.streaks as Record<string, number>).map(([key, val]) => (
                    <div key={key} className="p-3 rounded-lg border border-[#222] text-center">
                      <p className="text-[9px] text-[#666] uppercase tracking-wider">{key.replace(/_/g, " ")}</p>
                      <p className={`text-lg font-bold font-mono mt-1 ${val > 0 ? "text-[#00ff33]" : "text-[#555]"}`}>{val}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">Datos de rachas no disponibles.</p>
              )}
              {streak?.recent_form && (
                <div className="flex items-center gap-1 mt-4 pt-3 border-t border-[#222]">
                  <span className="text-[9px] text-[#555] mr-2">Últimos:</span>
                  {streak.recent_form.split("").map((r: string, i: number) => (
                    <span key={i} className={`w-5 h-5 rounded text-[8px] font-bold flex items-center justify-center ${r === "W" ? "bg-[#00ff33]/10 text-[#00ff33]" : r === "D" ? "bg-amber-400/10 text-amber-400" : "bg-[#ff3366]/10 text-[#ff3366]"}`}>{r}</span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
