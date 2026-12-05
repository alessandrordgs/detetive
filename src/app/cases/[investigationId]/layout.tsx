"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { CaseNav, CaseSidebar } from "@/components/investigation/case-nav";
import { casePath, InvestigationProvider, type InvestigationPayload } from "@/components/investigation/investigation-context";
import { SaveInvestigationButton } from "@/components/investigation/save-investigation-button";

export default function InvestigationLayout({ children }: { children: ReactNode }) {
  const { investigationId } = useParams<{ investigationId: string }>();
  const [investigation, setInvestigation] = useState<InvestigationPayload | null>(null);
  const [error, setError] = useState(false);
  const [presentedEvidenceIds, setPresentedEvidenceIds] = useState<string[]>([]);

  const refreshInvestigation = useCallback(async () => {
    const response = await fetch(`/api/investigations?investigationId=${investigationId}`);
    if (!response.ok) return;
    setInvestigation(await response.json() as InvestigationPayload);
  }, [investigationId]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/investigations?investigationId=${investigationId}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Investigation unavailable");
        return response.json() as Promise<InvestigationPayload>;
      })
      .then(setInvestigation)
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [investigationId]);

  const context = useMemo(() => investigation && {
    investigation,
    closed: investigation.status !== "active",
    basePath: `/cases/${investigation.investigationId}`,
    path: (step?: Parameters<typeof casePath>[1]) => casePath(investigation.investigationId, step),
    refreshInvestigation,
    presentedEvidenceIds,
    setPresentedEvidenceIds,
  }, [investigation, refreshInvestigation, presentedEvidenceIds]);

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

  if (!context) {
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
    <InvestigationProvider value={context}>
      <div className="investigation-shell page-grid">
        <header className="investigation-header">
          <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Arquivo</Link>
          <Link href={context.path()} className="investigation-header__title">
            <span className={context.closed ? "status-dot" : "status-dot status-dot--active"} aria-hidden="true" />
            <span>{context.investigation.case.title}</span>
            <span className="sr-only">{context.closed ? ", caso encerrado" : ", caso ativo"}</span>
          </Link>
          <SaveInvestigationButton investigationId={context.investigation.investigationId} isGuest={context.investigation.isGuest} />
        </header>

        <div className="investigation-body">
          <CaseSidebar />
          <main className="investigation-page">{children}</main>
        </div>

        <CaseNav />
      </div>
    </InvestigationProvider>
  );
}
