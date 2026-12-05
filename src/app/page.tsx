import Link from "next/link";
import { BarChart3, FolderOpen, House, MessagesSquare, Scale, Search, Swords, UserRound } from "lucide-react";
import { AccountStatus } from "@/components/auth/account-status";
import { ContinueInvestigationButton } from "@/components/investigation/continue-investigation-button";
import { NewCaseButton } from "@/components/investigation/new-case-button";

const navigation = [
  { label: "Início", icon: House, href: "/", active: true },
  { label: "Arquivo", icon: FolderOpen, href: "/cases", active: false },
  { label: "Desempenho", icon: BarChart3, href: "/stats", active: false },
  { label: "Perfil", icon: UserRound, href: "/login", active: false },
] as const;

const steps = [
  { icon: Search, title: "Examine a cena", text: "Cada ponto marcado pode esconder uma evidência física, documental ou temporal." },
  { icon: MessagesSquare, title: "Interrogue", text: "Pergunte o que quiser. Cada suspeito só sabe o que viveu, e alguns mentem." },
  { icon: Swords, title: "Confronte", text: "Apresente provas contra uma fala. Uma contradição comprovada fica registrada." },
  { icon: Scale, title: "Acuse", text: "Aponte culpado, motivo, método e local, citando as fontes que sustentam cada um." },
] as const;

function CaseMap() {
  return (
    <svg className="case-map" viewBox="0 0 760 520" aria-label="Mapa esquemático da área investigada, com a rota da delegacia até o Hotel Aurora" role="img">
      <g className="case-map__streets">
        <path d="M18 84C161 34 255 123 382 68S593 28 742 87" />
        <path d="M23 202C152 159 255 240 361 197S584 142 736 215" />
        <path d="M8 331C122 267 245 352 357 299S590 273 751 348" />
        <path d="M14 452C140 418 262 470 380 430S600 410 748 460" />
        <path d="M84 16C143 121 91 205 142 314S93 413 161 505" />
        <path d="M280 7C332 113 257 185 307 291S274 393 324 514" />
        <path d="M506 13C461 125 543 208 489 321S540 416 491 509" />
        <path d="M665 13C616 128 691 193 635 296S683 420 637 505" />
      </g>
      <path className="case-map__route" d="M72 403C146 365 192 379 247 329S331 232 403 249 491 332 557 271 645 191 704 135" />
      <circle className="case-map__stop" cx="247" cy="329" r="7" />
      <circle className="case-map__stop" cx="403" cy="249" r="7" />
      <circle className="case-map__stop" cx="557" cy="271" r="7" />
      <circle className="case-map__pulse" cx="704" cy="135" r="18" />
      <circle className="case-map__focus" cx="704" cy="135" r="12" />
      <text x="704" y="96" textAnchor="middle">HOTEL AURORA</text>
      <text x="72" y="437" textAnchor="middle">DELEGACIA</text>
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="home page-grid">
      <header className="home-topbar">
        <Link href="/" className="wordmark" aria-label="Detetive, início">D<span>.</span></Link>
        <nav className="home-topnav" aria-label="Navegação principal">
          {navigation.slice(1, 3).map(({ label, icon: Icon, href }) => (
            <Link href={href} key={label}><Icon size={16} aria-hidden="true" />{label}</Link>
          ))}
        </nav>
        <div className="top-status"><AccountStatus /></div>
      </header>

      <main>
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero__copy">
            <p className="eyebrow home-hero__eyebrow"><span aria-hidden="true" /> Arquivo pessoal de investigações</p>
            <h1 id="home-title">Detetive<span aria-hidden="true">.</span></h1>
            <p className="home-hero__lead">As respostas nunca aparecem sozinhas. Elas deixam rastros.</p>
            <p className="home-hero__sub">Cada caso nasce com uma verdade fixa: vítima, culpado, motivo e mentiras. Você não adivinha. Você prova.</p>
            <div className="home-hero__actions">
              <NewCaseButton />
              <ContinueInvestigationButton />
            </div>
          </div>

          <div className="home-dossier">
            <div className="home-dossier__frame">
              <span className="crop crop--tl" aria-hidden="true" />
              <span className="crop crop--tr" aria-hidden="true" />
              <span className="crop crop--bl" aria-hidden="true" />
              <span className="crop crop--br" aria-hidden="true" />
              <CaseMap />
            </div>

            <aside className="case-file" aria-label="Ficha de ocorrência">
              <p className="case-file__head">Ficha de ocorrência</p>
              <dl>
                <div><dt>Local</dt><dd>Hotel Aurora</dd></div>
                <div><dt>Situação</dt><dd className="case-file__open">Em aberto</dd></div>
                <div><dt>Pessoas no local</dt><dd>Quatro</dd></div>
                <div><dt>Culpado</dt><dd><span className="redacted" aria-label="Informação sigilosa" role="img" /></dd></div>
              </dl>
              <span className="case-file__stamp" aria-hidden="true">Confidencial</span>
            </aside>
          </div>
        </section>

        <section className="home-steps" aria-labelledby="como-funciona">
          <div className="home-section-head">
            <p className="eyebrow">Como funciona</p>
            <h2 id="como-funciona">Quatro movimentos até a acusação.</h2>
          </div>
          <ol>
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title}>
                <span className="home-steps__index">{String(index + 1).padStart(2, "0")}</span>
                <Icon size={22} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="home-principle" aria-label="Princípio do jogo">
          <blockquote>
            <p>A IA interpreta o mundo.<br /><em>Ela não redefine a realidade do caso.</em></p>
          </blockquote>
          <p>Suspeitos só sabem o que presenciaram. Fatos protegidos só aparecem diante de provas, nunca por insistência. Toda conclusão precisa de fonte.</p>
        </section>
      </main>

      <footer className="home-footer">
        <span>D<span>.</span></span>
        <p>Casos curtos, rejogáveis e sempre solucionáveis.</p>
      </footer>

      <nav className="mobile-nav" aria-label="Navegação principal">
        {navigation.map(({ label, icon: Icon, href, active }) => (
          <Link className={active ? "mobile-nav-item active" : "mobile-nav-item"} href={href} key={label} aria-current={active ? "page" : undefined}>
            <Icon size={20} aria-hidden="true" /><span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
