import Link from "next/link";
import { BarChart3, FolderOpen, House, MapPin, UserRound } from "lucide-react";
import { AccountStatus } from "@/components/auth/account-status";
import { ContinueInvestigationButton } from "@/components/investigation/continue-investigation-button";
import { NewCaseButton } from "@/components/investigation/new-case-button";

const navigation = [
  { label: "Início", icon: House, href: "/", active: true },
  { label: "Arquivo", icon: FolderOpen, href: "/cases", active: false },
  { label: "Desempenho", icon: BarChart3, href: "/stats", active: false },
  { label: "Perfil", icon: UserRound, href: "/login", active: false },
] as const;

function CityMap() {
  return (
    <svg className="city-map" viewBox="0 0 760 520" aria-label="Mapa esquemático da área investigada" role="img">
      <path d="M18 84C161 34 255 123 382 68S593 28 742 87" />
      <path d="M23 202C152 159 255 240 361 197S584 142 736 215" />
      <path d="M8 331C122 267 245 352 357 299S590 273 751 348" />
      <path d="M84 16C143 121 91 205 142 314S93 413 161 505" />
      <path d="M280 7C332 113 257 185 307 291S274 393 324 514" />
      <path d="M506 13C461 125 543 208 489 321S540 416 491 509" />
      <path d="M665 13C616 128 691 193 635 296S683 420 637 505" />
      <path className="map-route" d="M72 403C146 365 192 379 247 329S331 232 403 249 491 332 557 271 645 191 704 135" />
      <circle cx="247" cy="329" r="11" />
      <circle cx="403" cy="249" r="8" />
      <circle cx="557" cy="271" r="8" />
      <circle className="map-focus" cx="704" cy="135" r="18" />
      <text x="704" y="100" textAnchor="middle">HOTEL AURORA</text>
      <text x="72" y="437" textAnchor="middle">DELEGACIA</text>
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className="editorial-shell page-grid">
      <header className="editorial-topbar">
        <Link href="/" className="wordmark" aria-label="Detetive, início">D<span>.</span></Link>
        <p className="topbar-descriptor">ARQUIVO PESSOAL DE INVESTIGAÇÕES</p>
        <div className="top-status"><AccountStatus /></div>
      </header>

      <div className="editorial-layout">
        <aside className="editorial-sidebar" aria-label="Navegação principal">
          <p className="eyebrow">Navegação</p>
          {navigation.map(({ label, icon: Icon, href, active }) => (
            <Link className={active ? "editorial-nav active" : "editorial-nav"} href={href} key={label} aria-current={active ? "page" : undefined}>
              <Icon size={18} aria-hidden="true" /><span>{label}</span>
            </Link>
          ))}
        </aside>

        <div className="editorial-workspace">
          <section className="case-intro">
            <p className="eyebrow">Sua próxima investigação</p>
            <h1>Detetive</h1>
            <p className="lead">As respostas nunca aparecem sozinhas. Elas deixam rastros.</p>
            <div className="case-actions">
              <NewCaseButton />
              <ContinueInvestigationButton />
            </div>
          </section>

          <section className="map-card" aria-label="Área investigada">
            <div className="map-card-header">
              <span><MapPin size={16} aria-hidden="true" /> Área investigada</span>
            </div>
            <CityMap />
            <p className="map-note">O último sinal conhecido foi registrado no Hotel Aurora.</p>
          </section>
        </div>
      </div>

      <nav className="mobile-nav" aria-label="Navegação principal">
        {navigation.map(({ label, icon: Icon, href, active }) => (
          <Link className={active ? "mobile-nav-item active" : "mobile-nav-item"} href={href} key={label} aria-current={active ? "page" : undefined}>
            <Icon size={20} aria-hidden="true" /><span>{label}</span>
          </Link>
        ))}
      </nav>
    </main>
  );
}
