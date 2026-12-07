"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// Paced by elapsed time, not by real progress: the last step stays open until the case
// actually arrives, so the screen never claims to be done before the server is.
const steps = [
  { at: 0, label: "Ocorrência registrada" },
  { at: 5, label: "Vítima identificada" },
  { at: 12, label: "Suspeitos convocados" },
  { at: 21, label: "Depoimentos colhidos" },
  { at: 32, label: "Evidências catalogadas" },
  { at: 44, label: "Linha do tempo reconstruída" },
  { at: 57, label: "Solução conferida" },
] as const;

function formatElapsed(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function CaseGenerationStatus() {
  const [elapsed, setElapsed] = useState(0);
  const [caseNumber] = useState(() => String(Math.floor(Math.random() * 9000) + 1000));

  useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearInterval(interval);
      document.body.style.overflow = overflow;
    };
  }, []);

  const current = steps.reduce((index, step, position) => (elapsed >= step.at ? position : index), 0);

  return createPortal(
    <div className="case-loading" role="status" aria-live="polite">
      <div className="case-loading__dossier">
        <span className="case-loading__tab" aria-hidden="true">Caso nº {caseNumber}</span>
        <header className="case-loading__head">
          <p className="eyebrow">Abrindo novo caso</p>
          <p className="case-loading__title">O arquivo está sendo montado.</p>
        </header>

        <p className="sr-only">{steps[current].label}.</p>
        <ol className="case-loading__steps" aria-hidden="true">
          {steps.map((step, index) => (
            <li key={step.label} className={index < current ? "is-done" : index === current ? "is-current" : "is-pending"} aria-current={index === current ? "step" : undefined}>
              <span className="case-loading__mark" aria-hidden="true" />
              <span className="case-loading__label">{step.label}</span>
            </li>
          ))}
        </ol>

        <dl className="case-loading__sheet" aria-hidden="true">
          <div><dt>Vítima</dt><dd><span className="case-loading__redacted" /></dd></div>
          <div><dt>Suspeitos</dt><dd><span className="case-loading__redacted case-loading__redacted--short" /></dd></div>
          <div><dt>Culpado</dt><dd><span className="case-loading__redacted" /></dd></div>
        </dl>

        <footer className="case-loading__foot">
          <span>Costuma levar cerca de um minuto.</span>
          <time aria-hidden="true">{formatElapsed(elapsed)}</time>
        </footer>
        <span className="case-loading__stamp" aria-hidden="true">Confidencial</span>
      </div>
    </div>,
    document.body,
  );
}
