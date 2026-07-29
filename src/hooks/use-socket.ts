"use client";

import { useState, useEffect, useCallback } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface PollOption {
  id: number;
  label: string;
  logo: string;
  votes: number;
  color: string;
}

interface PollData {
  question: string;
  options: PollOption[];
}

const MOCK_POLL: PollData = {
  question: "¿Quién ganará el próximo Clásico Nacional?",
  options: [
    { id: 1, label: "Club América", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=america", votes: 5200, color: "#00ff33" },
    { id: 2, label: "Chivas Guadalajara", logo: "https://api.dicebear.com/7.x/identicon/svg?seed=chivas", votes: 4800, color: "#ff3366" },
  ],
};

interface RawPollOption {
  id: number;
  label: string;
  logo: string;
  votes: number;
  color: number;
}

interface RawPollData {
  question: string;
  options: RawPollOption[];
}

export function usePollSocket() {
  const [poll, setPoll] = useState<PollData>(MOCK_POLL);
  const [connected, setConnected] = useState(false);

  const fetchPoll = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/polls/active`);
      if (res.ok) {
        const data: RawPollData = await res.json();
        setPoll({
          question: data.question,
          options: data.options.map((o) => ({
            id: o.id,
            label: o.label,
            logo: o.logo,
            votes: o.votes,
            color: `#${o.color.toString(16).padStart(6, "0")}`,
          })),
        });
        setConnected(true);
        return;
      }
    } catch {}
  }, []);

  useEffect(() => {
    const interval = setInterval(fetchPoll, 15000);
    return () => clearInterval(interval);
  }, [fetchPoll]);

  const vote = useCallback(
    async (optionId: number) => {
      try {
        const res = await fetch(`${API_URL}/api/polls/vote`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ optionId }),
        });
        if (res.ok) {
          const data: RawPollData = await res.json();
          setPoll({
            question: data.question,
            options: data.options.map((o) => ({
              id: o.id,
              label: o.label,
              logo: o.logo,
              votes: o.votes,
              color: `#${o.color.toString(16).padStart(6, "0")}`,
            })),
          });
        }
      } catch {}
    },
    []
  );

  return { poll, connected, vote };
}
