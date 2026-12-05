"use client";

import { useEffect, useState } from "react";
import { BookmarkCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function SaveInvestigationButton({ investigationId, isGuest }: { investigationId: string; isGuest: boolean }) {
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const { data: session } = authClient.useSession();

  async function save() {
    setState("saving");
    const response = await fetch(`/api/investigations/${investigationId}/save`, { method: "POST" });
    if (response.status === 401) {
      localStorage.setItem("detetive.pending-save", investigationId);
      await authClient.signIn.social({ provider: "google", callbackURL: window.location.pathname.startsWith(`/cases/${investigationId}`) ? window.location.pathname : `/cases/${investigationId}` });
      return;
    }
    if (!response.ok) {
      setState("error");
      return;
    }
    localStorage.removeItem("detetive.guest-investigation");
    window.dispatchEvent(new Event("detetive:investigation"));
    localStorage.removeItem("detetive.pending-save");
    setState("saved");
  }

  useEffect(() => {
    if (!session || localStorage.getItem("detetive.pending-save") !== investigationId) return;

    const controller = new AbortController();
    fetch(`/api/investigations/${investigationId}/save`, { method: "POST", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Save failed");
        localStorage.removeItem("detetive.guest-investigation");
        window.dispatchEvent(new Event("detetive:investigation"));
        localStorage.removeItem("detetive.pending-save");
        setState("saved");
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("error");
      });

    return () => controller.abort();
  }, [investigationId, session]);

  if (!isGuest || state === "saved") {
    return <span className="investigation-saved"><BookmarkCheck size={17} aria-hidden="true" /> <span className="wide-only">Investigação </span>salva</span>;
  }

  return (
    <button className="btn btn--ghost" disabled={state === "saving"} onClick={save}>
      <BookmarkCheck size={17} aria-hidden="true" />
      {state === "saving" ? "Salvando..." : state === "error" ? "Tentar novamente" : <>Salvar<span className="wide-only"> investigação</span></>}
    </button>
  );
}
