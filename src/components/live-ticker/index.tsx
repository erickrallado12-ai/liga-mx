"use client";

import { useQuery } from "@tanstack/react-query";
import { api, type FastAPIMatch } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Swords, X, Minimize2, Maximize2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function LiveTicker() {
  const [minimized, setMinimized] = useState(false);

  const query = useQuery({
    queryKey: ["live-matches"],
    queryFn: () => api.matches.all({ status: "live", limit: 10 }),
    refetchInterval: 30_000,
    retry: false,
    staleTime: 0,
  });

  const liveMatches = query.data || [];

  if (liveMatches.length === 0) return null;

  if (minimized) {
    return (
      <button
        onClick={() => setMinimized(false)}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-full bg-[#00ff33]/10 border border-[#00ff33]/30 text-[#00ff33] hover:bg-[#00ff33]/20 transition-all"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#00ff33] animate-pulse" />
        <span className="text-[10px] font-mono">{liveMatches.length} en vivo</span>
        <Maximize2 className="h-3 w-3" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[340px] rounded-xl border border-[#00ff33]/20 bg-[#0a0a0a] shadow-2xl shadow-[#00ff33]/5 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#222] bg-[#00ff33]/5">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ff33] animate-pulse" />
          <span className="text-[10px] font-mono text-[#00ff33] font-medium">EN VIVO</span>
          <Badge variant="success" className="text-[8px]">{liveMatches.length}</Badge>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setMinimized(true)} className="p-1 rounded hover:bg-white/5 text-[#555] hover:text-white">
            <Minimize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="divide-y divide-[#222] max-h-[240px] overflow-y-auto">
        {liveMatches.map((m) => (
          <div key={m.id} className="flex items-center justify-between px-3 py-2 hover:bg-white/[0.02]">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Avatar className="h-5 w-5">
                <AvatarImage src={m.home_team?.logo_url || ""} />
                <AvatarFallback className="text-[7px]">{m.home_team?.name?.[0] || "?"}</AvatarFallback>
              </Avatar>
              <span className="text-[10px] text-white truncate">{m.home_team?.name || "?"}</span>
            </div>
            <div className="mx-2 flex flex-col items-center min-w-[50px]">
              <span className="text-xs font-black font-mono text-[#00ff33]">
                {m.home_score ?? "-"} - {m.away_score ?? "-"}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
              <span className="text-[10px] text-white truncate">{m.away_team?.name || "?"}</span>
              <Avatar className="h-5 w-5">
                <AvatarImage src={m.away_team?.logo_url || ""} />
                <AvatarFallback className="text-[7px]">{m.away_team?.name?.[0] || "?"}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        ))}
      </div>

      {query.isRefetching && (
        <div className="h-0.5 bg-[#222]">
          <div className="h-full w-full bg-[#00ff33] animate-pulse" style={{ width: "100%", animation: "pulse 1.5s ease-in-out infinite" }} />
        </div>
      )}
    </div>
  );
}
