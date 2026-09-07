"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRight, FileText } from "lucide-react";
import { CaseGenerationStatus } from "@/components/investigation/case-generation-status";

type InvestigationResponse = { investigationId: string };

export function NewCaseButton({ label = "Abrir novo caso", className = "btn btn--primary btn--tall btn--block" }: { label?: string; className?: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "creating" | "error">("idle");
  const idempotencyKey = useRef(crypto.randomUUID());

  async function createCase() {
    setState("creating");
    let response: Response;
    try {
      response = await fetch("/api/cases/generate", { method: "POST", headers: { "Idempotency-Key": idempotencyKey.current } });
    } catch {
      setState("error");
      return;
    }
    if (!response.ok) {
      idempotencyKey.current = crypto.randomUUID();
      setState("error");
      return;
    }
    const investigation = await response.json() as InvestigationResponse;
    localStorage.setItem("detetive.guest-investigation", investigation.investigationId);
    window.dispatchEvent(new Event("detetive:investigation"));
    idempotencyKey.current = crypto.randomUUID();
    router.push(`/cases/${investigation.investigationId}` as Route);
  }

  return (
    <>
      <button className={className} disabled={state === "creating"} onClick={createCase}>
        <FileText size={19} aria-hidden="true" />
        {state === "creating" ? "Abrindo arquivo..." : state === "error" ? "Tentar novamente" : label}
        <ArrowRight className="btn__end" size={19} aria-hidden="true" />
      </button>
      {state === "creating" && <CaseGenerationStatus />}
      {state === "error" && <p className="field__error" role="status">Não foi possível preparar um caso agora. Tente novamente.</p>}
    </>
  );
}
