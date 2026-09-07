import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewCaseButton } from "@/components/investigation/new-case-button";

export default function CasesPage() {
  return (
    <main className="briefing-page page-grid">
      <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Início</Link>
      <div className="briefing-column">
        <p className="eyebrow">Arquivo de investigações</p>
        <h1>Seus casos</h1>
        <p className="briefing-text">Nenhum caso encerrado até agora. Cada investigação concluída passa a ficar reunida aqui.</p>
        <NewCaseButton className="btn btn--primary btn--tall briefing-action" />
      </div>
    </main>
  );
}
