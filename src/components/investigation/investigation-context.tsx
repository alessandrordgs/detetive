"use client";

import { createContext, useContext } from "react";
import type { Route } from "next";
import type { Result, TheoryDraft } from "@/components/investigation/theory-form";

export type InvestigationPayload = {
  investigationId: string;
  status: string;
  gameplayVersion: number;
  theoryDraft: TheoryDraft | null;
  result: Result | null;
  isGuest: boolean;
  examinedHotspotIds: string[];
  case: {
    title: string;
    briefing: string;
    sceneTitle: string;
    sceneTemplate: string;
    victim: { name: string; foundLocation: string };
    suspects: { id: string; name: string; relationship: string; alibi: string }[];
    hotspots: { id: string; label: string; description: string; position: { x: number; y: number } }[];
  };
  discoveredEvidence: { id: string; name: string; description: string; category: string; origin?: string; hotspotId?: string | null }[];
  notebook: { id: string; type: "note" | "timeline" | "contradiction"; content: string; source: "player" | "system" }[];
  dialogues: { id: string; suspectId: string; question: string; answer: string; revealedFact?: boolean; repeatedFact?: boolean; confrontationProven?: boolean; evidenceOutcome?: "contradiction" | "effect" | "none" | null }[];
  suspectLeads?: Record<string, "more" | "hiding" | "done">;
  theoryOptions: { suspects: { value: string; label: string }[]; motives: { value: string; label: string }[]; methods: { value: string; label: string }[]; crimeLocations: { value: string; label: string }[] };
};

export type CaseStep = "" | "scene" | "suspects" | "notebook" | "theory";

export function casePath(investigationId: string, step: CaseStep = ""): Route {
  return (step ? `/cases/${investigationId}/${step}` : `/cases/${investigationId}`) as Route;
}

export type InvestigationContextValue = {
  investigation: InvestigationPayload;
  closed: boolean;
  basePath: string;
  path: (step?: CaseStep) => Route;
  refreshInvestigation: () => Promise<void>;
  presentedEvidenceIds: string[];
  setPresentedEvidenceIds: (ids: string[]) => void;
};

const InvestigationContext = createContext<InvestigationContextValue | null>(null);

export const InvestigationProvider = InvestigationContext.Provider;

export function useInvestigation() {
  const value = useContext(InvestigationContext);
  if (!value) throw new Error("useInvestigation must be used inside the investigation layout");
  return value;
}
