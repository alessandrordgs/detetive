"use client";

import Link from "next/link";
import { ArrowRight, FileText, MapPin, UserRound } from "lucide-react";
import { useInvestigation } from "@/components/investigation/investigation-context";

export default function InvestigationBriefingPage() {
  const { investigation, closed, path } = useInvestigation();
  const started = investigation.examinedHotspotIds.length > 0 || investigation.dialogues.length > 0;
  const next = closed
    ? { href: path("theory"), label: "Ver resultado" }
    : started
      ? { href: path("theory"), label: "Montar teoria" }
      : { href: path("scene"), label: "Examinar a cena" };

  return (
    <>
      <section className="investigation-briefing">
        <p className="eyebrow">{closed ? "Caso encerrado" : "Caso ativo"}</p>
        <h1>{investigation.case.title}</h1>
        <p className="lead">{investigation.case.briefing}</p>
        <div className="tag-row">
          <span className="tag"><FileText size={16} aria-hidden="true" /> Vítima: {investigation.case.victim.name}</span>
          <span className="tag"><MapPin size={16} aria-hidden="true" /> Corpo encontrado: {investigation.case.victim.foundLocation}</span>
        </div>
        <div className="briefing-actions">
          <Link className="btn btn--primary btn--tall" href={next.href}>{next.label} <ArrowRight size={18} aria-hidden="true" /></Link>
          {started && !closed && <Link className="btn btn--ghost btn--tall" href={path("scene")}>Voltar à cena</Link>}
        </div>
      </section>

      <section aria-labelledby="pessoas-no-local">
        <div className="section-head">
          <h2 id="pessoas-no-local">Pessoas no local</h2>
          <Link className="section-head__link" href={path("suspects")}>Interrogar <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="suspect-register">
          {investigation.case.suspects.map((suspect) => (
            <article key={suspect.id}>
              <UserRound size={20} aria-hidden="true" />
              <span><strong>{suspect.name}</strong><small>{suspect.relationship}. {suspect.alibi}</small></span>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
