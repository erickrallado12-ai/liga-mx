"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Trophy, Swords } from "lucide-react";

export default function LiguillaPage() {
  const classQuery = useQuery({
    queryKey: ["liguilla"],
    queryFn: () => api.liguilla.get(),
    retry: false,
    staleTime: 60_000,
  });

  const bracketQuery = useQuery({
    queryKey: ["liguilla-bracket"],
    queryFn: () => api.liguilla.bracket(),
    retry: false,
    staleTime: 60_000,
  });

  const raw = classQuery.data as any;
  const entries = raw ? [
    ...(raw.liguilla_directa || []).map((e: any) => ({ ...e, classification: "Liguilla" })),
    ...(raw.play_in || []).map((e: any) => ({ ...e, classification: "Play-In" })),
    ...(raw.eliminados || []).map((e: any) => ({ ...e, classification: "Eliminado" })),
  ] : [];
  const bracket = bracketQuery.data;

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="h-5 w-5 text-amber-400" />
        <h1 className="text-lg font-bold text-white tracking-tight">Liguilla</h1>
        <Badge variant="default" className="ml-2 text-[9px]">Apertura 2026</Badge>
      </div>

      <Tabs defaultValue="clasificacion">
        <TabsList>
          <TabsTrigger value="clasificacion">Clasificación</TabsTrigger>
          <TabsTrigger value="bracket">Cuadro</TabsTrigger>
        </TabsList>

        <TabsContent value="clasificacion" className="mt-4">
          {classQuery.isLoading ? (
            <div className="space-y-2">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}</div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-[#222]">
                  {entries.map((e: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02]">
                      <span className={`w-7 text-center font-mono font-bold text-sm ${e.classification === "Liguilla" ? "text-[#00ff33]" : e.classification === "Play-In" ? "text-amber-400" : "text-[#ff3366]"}`}>{e.position}</span>
                      <Avatar className="h-7 w-7"><AvatarImage src={e.logo_url || ""} /><AvatarFallback>{(e.team || "?")[0]}</AvatarFallback></Avatar>
                      <span className="text-[12px] font-semibold text-white flex-1">{e.team}</span>
                      <div className="flex items-center gap-2 text-[10px] font-mono">
                        <span className="text-[#555]">{e.points} pts</span>
                        <span className={e.goal_difference >= 0 ? "text-[#00ff33]" : "text-[#ff3366]"}>{e.goal_difference > 0 ? "+" : ""}{e.goal_difference}</span>
                      </div>
                      <Badge variant={e.classification === "Liguilla" ? "success" : e.classification === "Play-In" ? "warning" : "danger"}>{e.classification}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="bracket" className="mt-4">
          <Card>
            <CardContent className="p-6">
              {bracket ? (
                <pre className="text-[10px] text-[#555] font-mono whitespace-pre-wrap">{JSON.stringify(bracket, null, 2)}</pre>
              ) : (
                <p className="text-[10px] text-[#555] text-center py-4">El cuadro de la liguilla se generará cuando esté definida.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
