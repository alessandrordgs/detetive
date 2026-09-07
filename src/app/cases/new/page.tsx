import Link from "next/link";
import { ArrowLeft, Fingerprint } from "lucide-react";
import { NewCaseButton } from "@/components/investigation/new-case-button";

export default function NewCasePage() {
  return (
    <main className="briefing-page page-grid">
      <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Arquivo</Link>
      <div className="briefing-column">
        <div className="briefing-seal" aria-hidden="true"><Fingerprint size={26} /></div>
        <p className="eyebrow">Novo caso</p>
        <h1>O Hotel da Névoa</h1>
        <p className="briefing-text">Uma reunião terminou em silêncio. Agora, quatro pessoas guardam versões diferentes da mesma noite.</p>
        <dl className="briefing-file">
          <div><dt>Vítima</dt><dd>Ricardo Almeida</dd></div>
          <div><dt>Local</dt><dd>Hotel Aurora</dd></div>
          <div><dt>Dificuldade</dt><dd>Normal</dd></div>
        </dl>
        <NewCaseButton className="btn btn--primary btn--tall briefing-action" label="Examinar o caso" />
        <p className="guest-note">Você pode começar sem uma conta. O progresso será salvo quando entrar.</p>
      </div>
    </main>
  );
}
