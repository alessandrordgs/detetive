"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, FileText, MapPin, UserRound } from "lucide-react";
import { CaseNav } from "@/components/investigation/case-nav";
import { SaveInvestigationButton } from "@/components/investigation/save-investigation-button";
import { CrimeScene } from "@/components/investigation/crime-scene";
import { Notebook } from "@/components/investigation/notebook";
import { InterrogationPanel } from "@/components/investigation/interrogation-panel";
import { TheoryForm, type TheoryDraft, type Result } from "@/components/investigation/theory-form";

type InvestigationPayload = {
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
  discoveredEvidence: { id: string; name: string; description: string; category: string }[];
  notebook: { id: string; type: "note" | "timeline" | "contradiction"; content: string; source: "player" | "system" }[];
  dialogues: { id: string; suspectId: string; question: string; answer: string }[];
  theoryOptions: { suspects: { value: string; label: string }[]; motives: { value: string; label: string }[]; methods: { value: string; label: string }[]; crimeLocations: { value: string; label: string }[] };
};

export default function InvestigationPage({ params }: { params: Promise<{ investigationId: string }> }) {
  const [investigation, setInvestigation] = useState<InvestigationPayload | null>(null);
  const [error, setError] = useState(false);
  const [presentedEvidenceIds, setPresentedEvidenceIds] = useState<string[]>([]);

  const refreshInvestigation = useCallback(async () => {
    const { investigationId } = await params;
    const response = await fetch(`/api/investigations?investigationId=${investigationId}`);
    if (!response.ok) return;
    setInvestigation(await response.json() as InvestigationPayload);
  }, [params]);

  useEffect(() => {
    const controller = new AbortController();

    params.then(({ investigationId }) =>
      fetch(`/api/investigations?investigationId=${investigationId}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error("Investigation unavailable");
          return response.json() as Promise<InvestigationPayload>;
        })
        .then(setInvestigation)
        .catch(() => {
          if (!controller.signal.aborted) setError(true);
        }),
    );

    return () => controller.abort();
  }, [params]);

  if (error) {
    return (
      <main className="briefing-page page-grid">
        <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Arquivo</Link>
        <div className="briefing-column">
          <p className="eyebrow">Arquivo indisponível</p>
          <h1>A investigação não abriu.</h1>
          <p className="briefing-text">O arquivo não respondeu. Volte ao início e tente abrir a investigação novamente.</p>
        </div>
      </main>
    );
  }

  if (!investigation) {
    return (
      <main className="briefing-page page-grid" aria-busy="true">
        <div className="briefing-column">
          <p className="eyebrow">Recuperando arquivo</p>
          <h1>Organizando evidências...</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="investigation-page page-grid">
      <header className="investigation-header">
        <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Arquivo</Link>
        <SaveInvestigationButton investigationId={investigation.investigationId} isGuest={investigation.isGuest} />
      </header>

      <section className="investigation-briefing">
        <p className="eyebrow">{investigation.status === "active" ? "Caso ativo" : "Caso encerrado"}</p>
        <h1>{investigation.case.title}</h1>
        <p className="lead">{investigation.case.briefing}</p>
        <div className="tag-row">
          <span className="tag"><FileText size={16} aria-hidden="true" /> Vítima: {investigation.case.victim.name}</span>
          <span className="tag"><MapPin size={16} aria-hidden="true" /> Corpo encontrado: {investigation.case.victim.foundLocation}</span>
        </div>
      </section>

      <section aria-labelledby="pessoas-no-local">
        <div className="section-head">
          <h2 id="pessoas-no-local">Pessoas no local</h2>
        </div>
        <div className="suspect-register">
          {investigation.case.suspects.map((suspect) => (
            <article key={suspect.id}>
              <UserRound size={20} aria-hidden="true" />
              <span><strong>{suspect.name}</strong><small>{suspect.relationship}. {suspect.alibi}</small></span>
            </article>
          ))}
        </div>
      </section>

      <CrimeScene investigationId={investigation.investigationId} sceneTitle={investigation.case.sceneTitle} sceneTemplate={investigation.case.sceneTemplate} hotspots={investigation.case.hotspots} examinedHotspotIds={investigation.examinedHotspotIds} initialEvidence={investigation.discoveredEvidence} closed={investigation.status !== "active"} onPresentEvidence={(id) => { setPresentedEvidenceIds([id]); document.getElementById("depoimentos")?.scrollIntoView({ behavior: "smooth" }); }} onInvestigationChanged={refreshInvestigation} />

      <div className="investigation-workbench">
        <Notebook investigationId={investigation.investigationId} initialEntries={investigation.notebook} closed={investigation.status !== "active"} onInvestigationChanged={refreshInvestigation} />
        <InterrogationPanel investigationId={investigation.investigationId} suspects={investigation.case.suspects} initialDialogues={investigation.dialogues} evidence={investigation.discoveredEvidence} presentedEvidenceIds={presentedEvidenceIds} onEvidenceSelection={setPresentedEvidenceIds} closed={investigation.status !== "active"} onInvestigationChanged={refreshInvestigation} />
      </div>

      <TheoryForm key={investigation.investigationId} investigationId={investigation.investigationId} options={investigation.theoryOptions} evidence={investigation.discoveredEvidence} dialogues={investigation.dialogues.map((turn) => ({ ...turn, speaker: investigation.case.suspects.find((suspect) => suspect.id === turn.suspectId)?.name ?? "Depoimento" }))} gameplayVersion={investigation.gameplayVersion} initialDraft={investigation.theoryDraft} initialResult={investigation.result} closed={investigation.status !== "active"} onResolved={refreshInvestigation} />

      <CaseNav />
    </main>
  );
}
