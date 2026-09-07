"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowRight, Clock3 } from "lucide-react";

type ActiveResponse = { investigation: { id: string } | null };

function subscribeToGuestInvestigation(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("detetive:investigation", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("detetive:investigation", callback);
  };
}

function getGuestInvestigation() {
  return localStorage.getItem("detetive.guest-investigation");
}

export function ContinueInvestigationButton() {
  const router = useRouter();
  const guestInvestigationId = useSyncExternalStore(subscribeToGuestInvestigation, getGuestInvestigation, () => null);
  const [accountInvestigationId, setAccountInvestigationId] = useState<string | null>(null);
  const investigationId = guestInvestigationId ?? accountInvestigationId;

  useEffect(() => {
    if (guestInvestigationId) return;

    const controller = new AbortController();
    fetch("/api/investigations?active=true", { signal: controller.signal })
      .then((response) => response.json() as Promise<ActiveResponse>)
      .then(({ investigation }) => setAccountInvestigationId(investigation?.id ?? null))
      .catch(() => setAccountInvestigationId(null));

    return () => controller.abort();
  }, [guestInvestigationId]);

  if (!investigationId) return null;

  return (
    <button className="btn btn--ghost btn--tall btn--block" onClick={() => router.push(`/cases/${investigationId}` as Route)}>
      <Clock3 size={19} aria-hidden="true" />
      <span className="btn__stack"><strong>Continuar investigação</strong><small>Arquivo aberto</small></span>
      <ArrowRight className="btn__end" size={19} aria-hidden="true" />
    </button>
  );
}
