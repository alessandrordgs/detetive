"use client";

import { useInvestigation } from "@/components/investigation/investigation-context";
import { TheoryForm } from "@/components/investigation/theory-form";

export default function TheoryPage() {
  const { investigation, closed, refreshInvestigation } = useInvestigation();
  // Only testimony that stated a fact can support a conclusion; the rest is noise. A turn that
  // repeats or confirms a known fact still counts, so drafts that cite it keep working.
  const dialogues = investigation.dialogues.filter((turn) => turn.revealedFact || turn.repeatedFact).map((turn) => ({
    ...turn,
    speaker: investigation.case.suspects.find((suspect) => suspect.id === turn.suspectId)?.name ?? "Depoimento",
  }));

  return (
    <>
      <h1 className="sr-only">Teoria, {investigation.case.title}</h1>
      <TheoryForm
        key={investigation.investigationId}
        investigationId={investigation.investigationId}
        options={investigation.theoryOptions}
        evidence={investigation.discoveredEvidence}
        dialogues={dialogues}
        gameplayVersion={investigation.gameplayVersion}
        initialDraft={investigation.theoryDraft}
        initialResult={investigation.result}
        closed={closed}
        onResolved={refreshInvestigation}
        tally={{
          questions: investigation.dialogues.length,
          factQuestions: investigation.dialogues.filter((turn) => turn.revealedFact).length,
          evidenceFound: investigation.examinedHotspotIds.length,
          evidenceTotal: investigation.case.hotspots.length,
        }}
      />
    </>
  );
}
