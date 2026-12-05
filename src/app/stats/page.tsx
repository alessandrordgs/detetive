"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { summarize, useInvestigationHistory } from "@/components/investigation/use-investigation-history";

export default function StatsPage() {
  const history = useInvestigationHistory();
  const summary = history.status === "ready" ? summarize(history.investigations) : null;

  return (
    <main className="briefing-page page-grid">
      <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Início</Link>
      <div className="briefing-column archive">
        <p className="eyebrow">Registro da detetive</p>
        <h1>Desempenho</h1>

        {history.status === "loading" && <p className="briefing-text" aria-busy="true">Somando o registro...</p>}
        {history.status === "error" && <p className="briefing-text">O registro não respondeu. Tente novamente em instantes.</p>}
        {summary && summary.resolved === 0 && (
          <p className="briefing-text">Seu desempenho aparece aqui depois do primeiro caso concluído: nota média, melhor nota e acertos de culpado.</p>
        )}
        {summary && summary.resolved > 0 && (
          <dl className="stat-grid">
            <div><dt>Casos encerrados</dt><dd>{summary.resolved}</dd></div>
            <div><dt>Nota média</dt><dd>{summary.average}</dd></div>
            <div><dt>Melhor nota</dt><dd>{summary.best}</dd></div>
            <div><dt>Culpado certo</dt><dd>{summary.culpritHits}/{summary.resolved}</dd></div>
          </dl>
        )}
        {summary && summary.active > 0 && <p className="briefing-text">{summary.active === 1 ? "Uma investigação segue aberta" : `${summary.active} investigações seguem abertas`} no <Link href="/cases">arquivo</Link>.</p>}
        {history.status === "ready" && !history.signedIn && <p className="briefing-text"><Link href="/login">Entre</Link> para acumular o registro entre casos.</p>}
      </div>
    </main>
  );
}
