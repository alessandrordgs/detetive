"use client";

import { FileSearch } from "lucide-react";
import { useInvestigation } from "@/components/investigation/investigation-context";
import { Notebook } from "@/components/investigation/notebook";

export default function NotebookPage() {
  const { investigation, closed, refreshInvestigation } = useInvestigation();

  return (
    <>
      <h1 className="sr-only">Caderno, {investigation.case.title}</h1>
      <div className="investigation-workbench investigation-workbench--notebook">
        <Notebook investigationId={investigation.investigationId} initialEntries={investigation.notebook} closed={closed} onInvestigationChanged={refreshInvestigation} />
        <aside className="evidence-panel evidence-index" aria-labelledby="evidencias-registradas">
          <h3 id="evidencias-registradas">Evidências registradas</h3>
          {investigation.discoveredEvidence.length === 0
            ? <p className="empty">Nenhuma evidência registrada. Examine os pontos marcados na cena.</p>
            : <ul className="stack-list">
                {investigation.discoveredEvidence.map((item) => (
                  <li key={item.id}>
                    <FileSearch size={17} aria-hidden="true" />
                    <span><strong>{item.name}</strong><small>{item.description}</small></span>
                  </li>
                ))}
              </ul>}
        </aside>
      </div>
    </>
  );
}
