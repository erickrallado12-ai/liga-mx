"use client";

import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, MapPin, User, Swords } from "lucide-react";
import Link from "next/link";

function formatDate(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function formatTime(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const matchId = Number(id);

  const fullQuery = useQuery({
    queryKey: ["match-full", matchId],
    queryFn: () => api.matches.full(matchId),
    retry: false,
    staleTime: 30_000,
  });

  const m = fullQuery.data;
  const isLoading = fullQuery.isLoading;

  if (isLoading) {
    return (
      <div className="p-6 max-w-[1200px] mx-auto">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl mb-4" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!m) {
    return (
      <div className="p-6 max-w-[1200px] mx-auto text-center">
        <p className="text-[#666]">Partido no encontrado</p>
        <Link href="/partidos"><Button variant="ghost" className="mt-4">Volver</Button></Link>
      </div>
    );
  }

  const isFinished = m.status === "finished";
  const isLive = m.status === "live";

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <Link href="/partidos">
          <Button variant="ghost" size="icon" className="h-8 w-8"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <span className="text-[10px] text-[#555] font-mono">Jornada {m.week_number || "?"}</span>
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col items-center gap-2 flex-1">
              <Avatar className="h-16 w-16 ring-2 ring-white/10">
                <AvatarImage src={m.home_team?.logo_url || ""} />
                <AvatarFallback className="text-base">{m.home_team?.name?.[0] || "?"}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-bold text-white text-center">{m.home_team?.name}</span>
            </div>

            <div className="flex flex-col items-center mx-6">
              {isFinished || isLive ? (
                <>
                  <span className={`text-4xl font-black font-mono ${isLive ? "text-[#00ff33]" : "text-white"}`}>
                    {m.score?.home ?? "-"} - {m.score?.away ?? "-"}
                  </span>
                  <Badge variant={isLive ? "success" : "default"} className="mt-2">{isLive ? "En Vivo" : "Finalizado"}</Badge>
                </>
              ) : (
                <>
                  <span className="text-2xl text-[#555] font-mono">vs</span>
                  <span className="text-[10px] text-[#555] mt-2">{formatTime(m.match_date)}</span>
                </>
              )}
            </div>

            <div className="flex flex-col items-center gap-2 flex-1">
              <Avatar className="h-16 w-16 ring-2 ring-white/10">
                <AvatarImage src={m.away_team?.logo_url || ""} />
                <AvatarFallback className="text-base">{m.away_team?.name?.[0] || "?"}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-bold text-white text-center">{m.away_team?.name}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mt-6 text-[10px] text-[#555]">
            {m.match_date && (
              <div className="flex items-center gap-1.5">
                <Clock className="h-3 w-3" /> {formatDate(m.match_date)} - {formatTime(m.match_date)}
              </div>
            )}
            {m.venue?.name && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3" /> {m.venue.name}{m.venue.city ? `, ${m.venue.city}` : ""}
              </div>
            )}
            {m.referee && (
              <div className="flex items-center gap-1.5">
                <User className="h-3 w-3" /> Árbitro: {m.referee}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="timeline">
        <TabsList>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="lineups">Alineaciones</TabsTrigger>
          <TabsTrigger value="stats">Estadísticas</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Línea de Tiempo</CardTitle></CardHeader>
            <CardContent>
              {m.timeline && m.timeline.length > 0 ? (
                <div className="space-y-2">
                  {m.timeline.map((ev: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-lg border border-[#222] text-[11px]">
                      <span className="font-mono font-bold text-[#00ff33] min-w-[30px]">{ev.minute}&apos;</span>
                      <span className="text-[#666] capitalize">{ev.type}</span>
                      <span className="text-white">{ev.description || ev.player || ""}</span>
                      {ev.team_name && <span className="text-[#555] ml-auto">{ev.team_name}</span>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">No hay eventos registrados.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lineups" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Alineaciones</CardTitle></CardHeader>
            <CardContent>
              {m.lineups ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[m.home_team?.name, m.away_team?.name].map((teamName, idx) => (
                    <div key={idx}>
                      <h3 className="text-[11px] font-bold text-white mb-2">{teamName}</h3>
                      {((m.lineups as any)[idx === 0 ? "home" : "away"] || []).map((p: any, i: number) => (
                        <div key={i} className="flex items-center gap-2 py-1 text-[10px]">
                          <span className="font-mono text-[#555] w-5">{p.number || p.shirt_number || "?"}</span>
                          <span className="text-white">{p.name}</span>
                          {p.position && <span className="text-[#555]">{p.position}</span>}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">Alineaciones no disponibles.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Estadísticas del Partido</CardTitle></CardHeader>
            <CardContent>
              {m.stats ? (
                <div className="space-y-3">
                  {Object.entries(m.stats as Record<string, [number, number]>).map(([key, [home, away]]) => (
                    <div key={key}>
                      <div className="flex items-center justify-between text-[10px] text-[#666] mb-1">
                        <span>{home}</span>
                        <span className="capitalize">{key.replace(/_/g, " ")}</span>
                        <span>{away}</span>
                      </div>
                      <div className="flex h-1.5 rounded-full bg-[#222] overflow-hidden">
                        <div className="bg-blue-500 rounded-l-full" style={{ width: `${(home / (home + away || 1)) * 100}%` }} />
                        <div className="bg-red-500 rounded-r-full" style={{ width: `${(away / (home + away || 1)) * 100}%` }} />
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
      </Tabs>
    </div>
  );
}
