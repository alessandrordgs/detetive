"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, FileText, MapPin, MessagesSquare, Scale } from "lucide-react";
import { useInvestigation, type CaseStep } from "@/components/investigation/investigation-context";

const steps = [
  { segment: "", label: "Resumo", icon: FileText, mobile: false },
  { segment: "scene", label: "Cena", icon: MapPin, mobile: true },
  { segment: "suspects", label: "Depoimentos", icon: MessagesSquare, mobile: true },
  { segment: "notebook", label: "Caderno", icon: BookOpenText, mobile: true },
  { segment: "theory", label: "Teoria", icon: Scale, mobile: true },
] as const;

function useActiveSegment() {
  const pathname = usePathname();
  const { basePath } = useInvestigation();
  const rest = pathname.startsWith(basePath) ? pathname.slice(basePath.length) : "";
  return rest.split("/").filter(Boolean)[0] ?? "";
}

/** Bottom navigation, mobile and tablet only. */
export function CaseNav() {
  const { path } = useInvestigation();
  const active = useActiveSegment();

  return (
    <nav className="mobile-nav" aria-label="Etapas da investigação">
      {steps.filter((step) => step.mobile).map(({ segment, label, icon: Icon }) => (
        <Link className={segment === active ? "mobile-nav-item active" : "mobile-nav-item"} href={path(segment as CaseStep)} key={segment} aria-current={segment === active ? "page" : undefined}>
          <Icon size={19} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

/** Sidebar with every step and the case ledger, desktop only. */
export function CaseSidebar() {
  const { path, investigation } = useInvestigation();
  const active = useActiveSegment();

  const ledger = [
    { label: "Pontos examinados", value: `${investigation.examinedHotspotIds.length}/${investigation.case.hotspots.length}` },
    { label: "Evidências", value: String(investigation.discoveredEvidence.length) },
    { label: "Perguntas", value: String(investigation.dialogues.length) },
    { label: "Registros", value: String(investigation.notebook.length) },
  ];

  return (
    <aside className="editorial-sidebar case-sidebar" aria-label="Etapas da investigação">
      <p className="eyebrow">Etapas</p>
      <nav className="case-sidebar__steps">
        {steps.map(({ segment, label, icon: Icon }) => (
          <Link className={segment === active ? "editorial-nav active" : "editorial-nav"} href={path(segment as CaseStep)} key={segment || "resumo"} aria-current={segment === active ? "page" : undefined}>
            <Icon size={18} aria-hidden="true" /><span>{label}</span>
          </Link>
        ))}
      </nav>
      <dl className="case-ledger">
        {ledger.map(({ label, value }) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </aside>
  );
}
