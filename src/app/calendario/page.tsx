"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" });
}

export default function CalendarioPage() {
  const [currentWeek, setCurrentWeek] = useState(1);

  const query = useQuery({
    queryKey: ["calendar"],
    queryFn: () => api.calendar.get(),
    retry: false,
    staleTime: 60_000,
  });

  const cal = query.data;
  const isLoading = query.isLoading;

  const jornada = cal?.jornadas?.find((j) => j.jornada === currentWeek);
  const totalWeeks = cal?.jornadas?.length || 0;

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-blue-400" />
          <h1 className="text-lg font-bold text-white tracking-tight">Calendario</h1>
          <Badge variant="default" className="ml-2 text-[9px]">Apertura 2026</Badge>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="sm" disabled={currentWeek <= 1} onClick={() => setCurrentWeek((w) => Math.max(1, w - 1))}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
        </Button>
        <span className="text-sm font-bold text-white font-mono">Jornada {currentWeek}</span>
        <Button variant="ghost" size="sm" disabled={currentWeek >= totalWeeks} onClick={() => setCurrentWeek((w) => Math.min(totalWeeks, w + 1))}>
          Siguiente <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : jornada ? (
        <div className="space-y-2">
          {jornada.matches.map((m) => {
            const isFinished = m.status === "finished";
            return (
              <Link key={m.id} href={`/partidos/${m.id}`}>
                <Card className="hover:border-[#333] transition-colors cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Avatar className="h-8 w-8"><AvatarImage src={m.home_team?.logo_url || ""} /><AvatarFallback>{m.home_team?.name?.[0]}</AvatarFallback></Avatar>
                        <span className="text-[12px] font-semibold text-white">{m.home_team?.name}</span>
                      </div>
                      <div className="flex flex-col items-center mx-4 min-w-[70px]">
                        {isFinished && m.score ? (
                          <span className="text-base font-black font-mono text-white">{m.score.home} - {m.score.away}</span>
                        ) : (
                          <span className="text-[9px] text-[#666]">vs</span>
                        )}
                        <span className="text-[8px] text-[#555] mt-1">{formatDate(m.date)}</span>
                      </div>
                      <div className="flex items-center gap-3 flex-1 min-w-0 justify-end">
                        <span className="text-[12px] font-semibold text-white">{m.away_team?.name}</span>
                        <Avatar className="h-8 w-8"><AvatarImage src={m.away_team?.logo_url || ""} /><AvatarFallback>{m.away_team?.name?.[0]}</AvatarFallback></Avatar>
                      </div>
                    </div>
                    {m.venue && <p className="text-[8px] text-[#555] mt-2 text-center">{m.venue}</p>}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <Card><CardContent className="p-8 text-center"><p className="text-[10px] text-[#555]">No hay datos del calendario.</p></CardContent></Card>
      )}

      {totalWeeks > 0 && (
        <div className="flex items-center justify-center gap-1.5 mt-6">
          {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((w) => (
            <button
              key={w}
              onClick={() => setCurrentWeek(w)}
              className={`w-6 h-6 rounded text-[9px] font-mono font-bold transition-colors ${w === currentWeek ? "bg-[#00ff33] text-black" : "bg-[#222] text-[#555] hover:text-white"}`}
            >{w}</button>
          ))}
        </div>
      )}
    </div>
  );
}
