"use client";

import type { Route } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LogIn } from "lucide-react";
import { NewCaseButton } from "@/components/investigation/new-case-button";
import { useInvestigationHistory } from "@/components/investigation/use-investigation-history";

const dateFormat = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

export default function CasesPage() {
  const history = useInvestigationHistory();

  return (
    <main className="briefing-page page-grid">
      <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Início</Link>
      <div className="briefing-column archive">
        <p className="eyebrow">Arquivo de investigações</p>
        <h1>Seus casos</h1>

        {history.status === "loading" && <p className="briefing-text" aria-busy="true">Abrindo o arquivo...</p>}
        {history.status === "error" && <p className="briefing-text">O arquivo não respondeu. Tente novamente em instantes.</p>}
        {history.status === "ready" && history.investigations.length === 0 && (
          <p className="briefing-text">Nenhum caso no arquivo até agora. Cada investigação aberta passa a ficar reunida aqui.</p>
        )}
        {history.status === "ready" && history.investigations.length > 0 && (
          <ol className="archive-list">
            {history.investigations.map((item) => (
              <li key={item.id}>
                <Link href={`/cases/${item.id}${item.status === "resolved" ? "/theory" : ""}` as Route}>
                  <span className={item.status === "active" ? "status-dot status-dot--active" : "status-dot"} aria-hidden="true" />
                  <span className="archive-list__body">
                    <strong>{item.title}</strong>
                    <small>{item.status === "active" ? "Em andamento" : item.classification ?? "Encerrado"} · {dateFormat.format(new Date(item.updatedAt))}</small>
                  </span>
                  {item.score !== null && <span className="archive-list__score">{item.score}</span>}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        )}
        {history.status === "ready" && !history.signedIn && (
          <p className="briefing-text archive-guest"><LogIn size={16} aria-hidden="true" /> Como convidada, o arquivo guarda só a investigação atual. <Link href="/login">Entre</Link> para manter todos os casos.</p>
        )}
        <NewCaseButton className="btn btn--primary btn--tall briefing-action" />
      </div>
    </main>
  );
}
