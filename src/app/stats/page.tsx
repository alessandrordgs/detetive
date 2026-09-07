import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function StatsPage() {
  return (
    <main className="briefing-page page-grid">
      <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Início</Link>
      <div className="briefing-column">
        <p className="eyebrow">Registro da detetive</p>
        <h1>Desempenho</h1>
        <p className="briefing-text">Seu desempenho aparece aqui depois do primeiro caso concluído: precisão, pistas usadas, evidências encontradas e interrogatórios.</p>
      </div>
    </main>
  );
}
