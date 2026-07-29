"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Goal, Trophy, BarChart3, Shirt, Calendar, TrendingUp, AlertTriangle, Cake, Ruler, Weight, Swords } from "lucide-react";
import Link from "next/link";

export default function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const playerId = Number(id);

  const playerQuery = useQuery({ queryKey: ["player", playerId], queryFn: () => api.players.get(playerId), retry: false, staleTime: 60_000 });
  const seasonStatsQuery = useQuery({ queryKey: ["player-season-stats", playerId], queryFn: () => api.players.seasonStats(playerId), retry: false, staleTime: 60_000, enabled: !!playerQuery.data });
  const matchStatsQuery = useQuery({ queryKey: ["player-match-stats", playerId], queryFn: () => api.players.matchStats(playerId), retry: false, staleTime: 60_000, enabled: !!playerQuery.data });
  const disciplineQuery = useQuery({ queryKey: ["player-discipline", playerId], queryFn: () => api.players.discipline(playerId), retry: false, staleTime: 60_000, enabled: !!playerQuery.data });
  const formQuery = useQuery({ queryKey: ["player-form", playerId], queryFn: () => api.players.form(playerId), retry: false, staleTime: 60_000, enabled: !!playerQuery.data });

  const player = playerQuery.data;
  const seasonStats = seasonStatsQuery.data;
  const matchStats = matchStatsQuery.data;
  const discipline = disciplineQuery.data;
  const formData = formQuery.data;
  const isLoading = playerQuery.isLoading;

  if (isLoading) {
    return (
      <div className="p-6 max-w-[1200px] mx-auto">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!player) {
    return (
      <div className="p-6 max-w-[1200px] mx-auto text-center">
        <p className="text-[#666]">Jugador no encontrado</p>
        <Link href="/jugadores"><Button variant="ghost" size="sm" className="mt-4">Volver</Button></Link>
      </div>
    );
  }

  const mainStats = seasonStats || player;

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/jugadores"><Button variant="ghost" size="icon" className="h-8 w-8"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <Avatar className="h-12 w-12 ring-2 ring-white/10">
          <AvatarImage src={player.photo_url || ""} />
          <AvatarFallback className="text-sm">{player.name?.[0] || "?"}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">{player.name}</h1>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {player.position && <Badge variant="default">{player.position}</Badge>}
            {player.nationality && (
              <div className="flex items-center gap-1">
                {player.flag_url && <img src={player.flag_url} alt="" className="w-3.5 h-2.5 rounded" />}
                <span className="text-[9px] text-[#555]">{player.nationality}</span>
              </div>
            )}
            {player.number && <span className="text-[9px] text-[#555] font-mono flex items-center gap-1"><Shirt className="h-3 w-3" /> #{player.number}</span>}
            {player.team_id && (
              <Link href={`/equipos/${player.team_id}`} className="text-[9px] text-blue-400 hover:underline">Ver equipo</Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-6">
        {mainStats.goals != null && <StatBox label="Goles" value={mainStats.goals} accent="#00ff33" />}
        {mainStats.assists != null && <StatBox label="Asistencias" value={mainStats.assists} accent="#00ff33" />}
        {mainStats.rating != null && <StatBox label="Rating" value={mainStats.rating?.toFixed?.(1) ?? mainStats.rating} />}
        {mainStats.appearances != null && <StatBox label="Partidos" value={mainStats.appearances} />}
        {mainStats.minutes != null && <StatBox label="Minutos" value={mainStats.minutes} />}
        {mainStats.shots != null && <StatBox label="Tiros" value={mainStats.shots} />}
        {mainStats.xg != null && <StatBox label="xG" value={Number(mainStats.xg).toFixed(2)} />}
        {mainStats.xa != null && <StatBox label="xA" value={Number(mainStats.xa).toFixed(2)} />}
      </div>

      <Tabs defaultValue="stats">
        <TabsList>
          <TabsTrigger value="stats"><BarChart3 className="h-3 w-3 mr-1.5" /> Estadísticas</TabsTrigger>
          <TabsTrigger value="matches"><Calendar className="h-3 w-3 mr-1.5" /> Partidos</TabsTrigger>
          <TabsTrigger value="form"><TrendingUp className="h-3 w-3 mr-1.5" /> Forma</TabsTrigger>
          <TabsTrigger value="discipline"><AlertTriangle className="h-3 w-3 mr-1.5" /> Disciplina</TabsTrigger>
          <TabsTrigger value="info"><Trophy className="h-3 w-3 mr-1.5" /> Info</TabsTrigger>
        </TabsList>

        <TabsContent value="stats" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Estadísticas de Temporada</CardTitle></CardHeader>
            <CardContent>
              {seasonStats ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {Object.entries(seasonStats as Record<string, any>).filter(([k]) => !["player_id", "player_name", "team_id", "season"].includes(k)).map(([key, val]) => (
                    <div key={key} className="p-2.5 rounded-lg border border-[#222]">
                      <p className="text-[7px] text-[#555] uppercase tracking-wider">{key.replace(/_/g, " ")}</p>
                      <p className="text-xs font-bold font-mono text-white mt-0.5">{typeof val === "number" ? (Number.isInteger(val) ? val : val.toFixed(2)) : String(val)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">Estadísticas no disponibles.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="matches" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Partido a Partido</CardTitle></CardHeader>
            <CardContent>
              {(() => {
                const msArr = Array.isArray(matchStats) ? matchStats : (matchStats?.value || []);
                if (!msArr.length) return <p className="text-[10px] text-[#555] text-center py-4">No hay datos partido a partido.</p>;
                return (
                  <div className="space-y-2">
                    {msArr.map((ms: any, i: number) => (
                      <div key={i} className="p-3 rounded-lg border border-[#222]">
                        <div className="flex items-center justify-between text-[10px] text-[#555] mb-2">
                          <span>Jornada {ms.match_id}</span>
                          <span>{ms.team_name || ms.team}</span>
                          {ms.starter ? <Badge variant="default">Titular</Badge> : <span className="text-[8px]">Suplente</span>}
                        </div>
                        <div className="flex flex-wrap gap-2 text-[9px] font-mono">
                          {ms.minutes != null && <span className="text-[#888]">{ms.minutes}&apos;</span>}
                          {ms.goals > 0 && <span className="text-[#00ff33]">{ms.goals} gol</span>}
                          {ms.assists > 0 && <span className="text-blue-400">{ms.assists} asist</span>}
                          {ms.rating != null && ms.rating > 0 && <span className="text-amber-400">Rating: {ms.rating.toFixed(1)}</span>}
                          {ms.shots > 0 && <span className="text-[#555]">{ms.shots} tiros</span>}
                          {ms.key_passes > 0 && <span className="text-[#555]">{ms.key_passes} pases clave</span>}
                        </div>
                        {ms.stats && (
                          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[7px] text-[#444]">
                            {Object.entries(ms.stats as Record<string, string>).slice(0, 8).map(([sk, sv]) => (
                              <span key={sk} className="truncate">{sk}: {sv}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="form" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Forma Reciente</CardTitle></CardHeader>
            <CardContent>
              {formData ? (
                <div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div className="p-3 rounded-lg border border-[#222] text-center">
                      <p className="text-[8px] text-[#555] uppercase">Partidos</p>
                      <p className="text-lg font-bold font-mono text-white mt-1">{formData.matches_considered}</p>
                    </div>
                    <div className="p-3 rounded-lg border border-[#222] text-center">
                      <p className="text-[8px] text-[#555] uppercase">Goles</p>
                      <p className="text-lg font-bold font-mono text-[#00ff33] mt-1">{formData.goals}</p>
                    </div>
                    <div className="p-3 rounded-lg border border-[#222] text-center">
                      <p className="text-[8px] text-[#555] uppercase">Asistencias</p>
                      <p className="text-lg font-bold font-mono text-blue-400 mt-1">{formData.assists}</p>
                    </div>
                    <div className="p-3 rounded-lg border border-[#222] text-center">
                      <p className="text-[8px] text-[#555] uppercase">Rating Prom</p>
                      <p className="text-lg font-bold font-mono text-amber-400 mt-1">{formData.avg_rating > 0 ? formData.avg_rating.toFixed(1) : "—"}</p>
                    </div>
                  </div>
                  {formData.matches?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[9px] text-[#555] uppercase tracking-wider mb-2">Últimos partidos</p>
                      {formData.matches.map((fm: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-lg border border-[#222] text-[10px]">
                          <span className="text-[#555] font-mono">#{fm.match_id}</span>
                          <span className="text-white">{fm.goals > 0 ? `${fm.goals} gol` : "sin gol"}</span>
                          {fm.rating != null && fm.rating > 0 && <span className="text-amber-400">{fm.rating.toFixed(1)}</span>}
                          {fm.minutes != null && <span className="text-[#555]">{fm.minutes}&apos;</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">Datos de forma no disponibles.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discipline" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Disciplina</CardTitle></CardHeader>
            <CardContent>
              {discipline ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg border border-[#222] text-center">
                    <p className="text-[8px] text-[#555] uppercase">TA</p>
                    <p className="text-lg font-bold font-mono text-amber-400 mt-1">{discipline.yellow_cards}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#222] text-center">
                    <p className="text-[8px] text-[#555] uppercase">TR</p>
                    <p className="text-lg font-bold font-mono text-[#ff3366] mt-1">{discipline.red_cards}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#222] text-center">
                    <p className="text-[8px] text-[#555] uppercase">Puntos</p>
                    <p className="text-lg font-bold font-mono text-white mt-1">{discipline.discipline_points}</p>
                  </div>
                  <div className={`p-3 rounded-lg border text-center ${discipline.suspension_risk ? "border-amber-400/30 bg-amber-400/5" : "border-[#222]"}`}>
                    <p className="text-[8px] text-[#555] uppercase">Riesgo</p>
                    <p className="text-lg font-bold font-mono mt-1">{discipline.suspension_risk ? <span className="text-amber-400">⚠ Sí</span> : <span className="text-[#00ff33]">No</span>}</p>
                  </div>
                </div>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">Datos de disciplina no disponibles.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="info" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Información del Jugador</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-[11px]">
                {[
                  { label: "Nombre", value: player.name, icon: null },
                  { label: "Posición", value: player.position, icon: Swords },
                  { label: "Nacionalidad", value: player.nationality, icon: null },
                  { label: "Dorsal", value: player.number ? `#${player.number}` : "—", icon: Shirt },
                  { label: "Edad", value: player.age ? `${player.age} años` : player.birth_date ? new Date().getFullYear() - new Date(player.birth_date).getFullYear() + " años" : "—", icon: Cake },
                  { label: "Altura", value: player.height || "—", icon: Ruler },
                  { label: "Peso", value: player.weight || "—", icon: Weight },
                  { label: "Equipo ID", value: player.team_id ? `#${player.team_id}` : "—", icon: null },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="p-3 rounded-lg border border-[#222]">
                    <p className="text-[8px] text-[#666] uppercase tracking-wider">{label}</p>
                    <p className="text-white font-medium mt-1 flex items-center gap-1.5">{Icon && <Icon className="h-3 w-3 text-[#555]" />}{value || "—"}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatBox({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="p-3 rounded-lg border border-[#222] text-center">
      <p className="text-[8px] text-[#555] uppercase tracking-wider">{label}</p>
      <p className={`text-sm font-bold font-mono mt-0.5 ${accent || "text-white"}`}>{value}</p>
    </div>
  );
}
