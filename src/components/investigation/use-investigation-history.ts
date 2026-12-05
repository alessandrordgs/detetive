"use client";

import { useEffect, useState } from "react";

export type HistoryItem = {
  id: string;
  title: string;
  status: string;
  startedAt: string;
  updatedAt: string;
  score: number | null;
  classification: string | null;
  correctFields: string[];
};

type HistoryState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; signedIn: boolean; investigations: HistoryItem[] };

export function useInvestigationHistory() {
  const [state, setState] = useState<HistoryState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/investigations?history=true", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("History unavailable");
        const body = await response.json() as { signedIn: boolean; investigations: HistoryItem[] };
        setState({ status: "ready", ...body });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });
    return () => controller.abort();
  }, []);

  return state;
}

export function summarize(investigations: HistoryItem[]) {
  const resolved = investigations.filter((item) => item.score !== null);
  const scores = resolved.map((item) => item.score as number);
  return {
    total: investigations.length,
    active: investigations.filter((item) => item.status === "active").length,
    resolved: resolved.length,
    average: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
    best: scores.length ? Math.max(...scores) : null,
    culpritHits: resolved.filter((item) => item.correctFields.includes("culpado")).length,
  };
}
