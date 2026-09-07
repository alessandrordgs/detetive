import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

function FingerprintMark() {
  return (
    <svg className="fingerprint-mark" viewBox="0 0 220 220" role="img" aria-label="Marca de impressão digital">
      <path d="M110 29c45 0 81 36 81 81 0 34-14 62-34 82" />
      <path d="M110 50c33 0 60 27 60 60 0 28-10 53-27 73" />
      <path d="M110 71c22 0 39 17 39 39 0 31-8 55-22 76" />
      <path d="M110 92c10 0 18 8 18 18 0 35-7 62-18 83" />
      <path d="M88 183c13-26 18-51 18-73 0-10-8-18-18-18s-18 8-18 18c0 28-6 52-18 71" />
      <path d="M48 174c14-20 22-42 22-64 0-22 18-39 40-39" />
      <path d="M34 151c10-13 15-27 15-41 0-34 27-61 61-61" />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <main className="access-shell page-grid">
      <Link href="/" className="access-back"><ArrowLeft size={16} aria-hidden="true" /> Voltar ao arquivo</Link>
      <section className="access-panel">
        <div className="access-symbol"><FingerprintMark /></div>
        <p className="eyebrow">Arquivo da detetive</p>
        <h1>Identifique-se.</h1>
        <p className="lead">Salve investigações, reveja suas deduções e continue de onde parou.</p>
        <GoogleSignInButton />
        <div className="access-divider">ou</div>
        <Link href="/cases/new" className="btn btn--ghost btn--block"><Search size={17} aria-hidden="true" /> Investigar como convidada</Link>
      </section>
      <aside className="access-aside">
        <p className="eyebrow">Acesso restrito</p>
        <p className="lead">Seus arquivos permanecem vinculados à sua investigação.</p>
      </aside>
    </main>
  );
}
