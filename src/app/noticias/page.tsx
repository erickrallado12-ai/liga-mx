"use client";

import { useCallback, useRef, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Newspaper, ExternalLink, Clock } from "lucide-react";

export default function NoticiasPage() {
  const [page, setPage] = useState(0);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ["news"],
    queryFn: ({ pageParam = 0 }) => api.news.list(12, pageParam),
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < 12) return undefined;
      return allPages.length * 12;
    },
    initialPageParam: 0,
    staleTime: 60_000,
  });

  const observer = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isFetchingNextPage) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });
      if (node) observer.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage],
  );

  const allNews = data?.pages.flat() || [];

  function timeAgo(dateStr?: string) {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return "hace minutos";
    if (hours < 24) return `hace ${hours}h`;
    return `hace ${Math.floor(hours / 24)}d`;
  }

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Newspaper className="h-5 w-5 text-blue-400" />
        <h1 className="text-lg font-bold text-white tracking-tight">Noticias</h1>
        <Badge variant="default" className="ml-2 text-[9px]">Liga MX</Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
        </div>
      ) : allNews.length === 0 ? (
        <Card><CardContent className="p-8 text-center"><p className="text-[10px] text-[#555]">No hay noticias disponibles.</p></CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {allNews.map((item, i) => (
            <a key={item.id || i} href={item.link || item.url} target="_blank" rel="noopener noreferrer">
              <Card className="hover:border-[#333] transition-all h-full">
                <CardContent className="p-0 flex flex-col h-full">
                  <div className="h-36 overflow-hidden rounded-t-xl bg-gradient-to-br from-[#1a1a2e] to-[#16213e] flex items-center justify-center">
                    {item.image_url ? (
                      <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Newspaper className="h-10 w-10 text-[#333]" />
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-[12px] font-semibold text-white leading-relaxed">{item.title}</h3>
                    {item.description && <p className="text-[9px] text-[#555] mt-1.5 line-clamp-2">{item.description}</p>}
                    <div className="flex items-center gap-2 mt-auto pt-3 text-[8px] text-[#444]">
                      {item.source && <span>{item.source}</span>}
                      {item.published_at && (
                        <span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> {timeAgo(item.published_at)}</span>
                      )}
                      <ExternalLink className="h-2.5 w-2.5 ml-auto" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </a>
          ))}
        </div>
      )}

      {hasNextPage && (
        <div ref={sentinelRef} className="flex justify-center py-6">
          {isFetchingNextPage && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
              {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
