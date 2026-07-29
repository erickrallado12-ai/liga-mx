"use client";

import { useQuery } from "@tanstack/react-query";
import { api, type FastAPITeam } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, MapPin, Building } from "lucide-react";

function TeamCard({ team }: { team: FastAPITeam }) {
  return (
    <Card className="hover:border-[#333] transition-all duration-200 cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-10 w-10 ring-1 ring-white/10">
            <AvatarImage src={team.logo_url || ""} />
            <AvatarFallback className="text-sm">{team.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-[12px] font-semibold text-white">{team.name}</h3>
            {team.short_name && (
              <p className="text-[8px] text-[#555]">{team.short_name}</p>
            )}
          </div>
        </div>
        <div className="space-y-1.5">
          {team.city && (
            <div className="flex items-center gap-1.5 text-[9px] text-[#666]">
              <MapPin className="h-3 w-3" />
              {team.city}
            </div>
          )}
          {team.stadium?.name && (
            <div className="flex items-center gap-1.5 text-[9px] text-[#666]">
              <Building className="h-3 w-3" />
              {team.stadium.name}
              {team.stadium.capacity ? ` (${team.stadium.capacity.toLocaleString()})` : ""}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function EquiposPage() {
  const query = useQuery({
    queryKey: ["teams"],
    queryFn: () => api.teams.list(),
    retry: false,
    staleTime: 60_000,
  });

  const teams = query.data || [];

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Equipos</h1>
          <p className="text-[10px] text-[#666] font-mono">Apertura 2026 · {teams.length} equipos</p>
        </div>
      </div>

      {query.isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {Array.from({ length: 18 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : teams.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-8 w-8 text-[#333] mx-auto mb-2" />
            <p className="text-[10px] text-[#555]">No se encontraron equipos. Conecta la API para ver datos reales.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      )}
    </div>
  );
}
