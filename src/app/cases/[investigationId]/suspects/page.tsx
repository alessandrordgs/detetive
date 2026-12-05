"use client";

import { InterrogationPanel } from "@/components/investigation/interrogation-panel";
import { useInvestigation } from "@/components/investigation/investigation-context";
import { Notebook } from "@/components/investigation/notebook";

export default function SuspectsPage() {
  const { investigation, closed, refreshInvestigation, presentedEvidenceIds, setPresentedEvidenceIds } = useInvestigation();

  return (
    <>
      <h1 className="sr-only">Depoimentos, {investigation.case.title}</h1>
      <div className="investigation-workbench investigation-workbench--interrogation">
        <InterrogationPanel
          investigationId={investigation.investigationId}
          suspects={investigation.case.suspects}
          initialDialogues={investigation.dialogues}
          evidence={investigation.discoveredEvidence}
          presentedEvidenceIds={presentedEvidenceIds}
          onEvidenceSelection={setPresentedEvidenceIds}
          closed={closed}
          onInvestigationChanged={refreshInvestigation}
        />
        <div className="workbench-companion">
          <Notebook investigationId={investigation.investigationId} initialEntries={investigation.notebook} closed={closed} onInvestigationChanged={refreshInvestigation} />
        </div>
      </div>
    </>
  );
}
