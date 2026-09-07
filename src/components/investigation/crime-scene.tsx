"use client";

import { useState } from "react";
import { Check, CheckCircle2, FileSearch, Pin, X } from "lucide-react";
import { SceneArtwork } from "@/components/investigation/scene-artwork";

type Hotspot = {
  id: string;
  label: string;
  description: string;
  position: { x: number; y: number };
};

type Evidence = {
  id: string;
  name: string;
  description: string;
  category: string;
  origin?: string;
};

const categoryLabels: Record<string, string> = {
  physical: "Física",
  documentary: "Documental",
  testimonial: "Testemunhal",
  temporal: "Temporal",
  digital: "Digital",
  behavioral: "Comportamental",
};

type Discovery = { evidence: Evidence; discovered: boolean };

export function CrimeScene({ investigationId, sceneTitle, sceneTemplate, hotspots, examinedHotspotIds, initialEvidence, onPresentEvidence, closed = false, onInvestigationChanged }: { investigationId: string; sceneTitle: string; sceneTemplate: string; hotspots: Hotspot[]; examinedHotspotIds: string[]; initialEvidence: Evidence[]; onPresentEvidence: (id: string) => void; closed?: boolean; onInvestigationChanged: () => Promise<void> }) {
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [state, setState] = useState<"idle" | "discovering" | "success" | "error">("idle");
  const [discovery, setDiscovery] = useState<Discovery | null>(null);
  const [lastDiscoveredEvidenceId, setLastDiscoveredEvidenceId] = useState<string | null>(null);

  async function discoverSelectedHotspot() {
    if (!selectedHotspot) return;
    setState("discovering");
    const response = await fetch(`/api/investigations/${investigationId}/hotspots/${selectedHotspot.id}/discover`, { method: "POST" });
    if (!response.ok) {
      setState("error");
      return;
    }
    const result = await response.json() as Discovery;
    setDiscovery(result);
    if (result.discovered) setLastDiscoveredEvidenceId(result.evidence.id);
    setState("success");
    await onInvestigationChanged();
  }

  function closeDialog() {
    setState("idle");
    setDiscovery(null);
    setSelectedHotspot(null);
  }

  return (
    <section aria-labelledby="cena-do-crime">
      <div className="section-head">
        <h2 id="cena-do-crime">{sceneTitle}</h2>
        <p>{examinedHotspotIds.length} de {hotspots.length} pontos examinados</p>
      </div>

      <div className="scene-layout">
        <div className={`scene-artwork scene-template-${sceneTemplate}`}>
          <SceneArtwork sceneTemplate={sceneTemplate} />
          {hotspots.map((hotspot) => {
            const examined = examinedHotspotIds.includes(hotspot.id);
            return (
              <button
              className={`scene-hotspot${examined ? " scene-hotspot--examined" : ""}`}
              disabled={closed}
              style={{ left: `${hotspot.position.x}%`, top: `${hotspot.position.y}%` }}
              onClick={() => {
                setDiscovery(null);
                setState("idle");
                setSelectedHotspot(hotspot);
              }}
              key={hotspot.id}
              aria-label={examined ? `${hotspot.label}, evidência registrada` : `Examinar ${hotspot.label}`}
            >
              {examined ? <Check size={18} aria-hidden="true" /> : <Pin size={18} aria-hidden="true" />}
              <span>{hotspot.label}</span>
            </button>
            );
          })}
        </div>

        <aside className="evidence-panel" aria-labelledby="evidencias">
          <h3 id="evidencias">Evidências</h3>
          {initialEvidence.length === 0
            ? <p className="empty">Nenhuma evidência registrada. Examine os pontos marcados na cena.</p>
            : <ul className="stack-list">
                {initialEvidence.map((item) => (
                  <li className={item.id === lastDiscoveredEvidenceId ? "evidence-panel__item--new" : undefined} key={item.id}>
                    <FileSearch size={17} aria-hidden="true" />
                    <details><summary><strong>{item.name}</strong> · {categoryLabels[item.category] ?? item.category}</summary>
                      <p>{item.description}</p>
                      <small>Origem: {item.origin ?? sceneTitle}</small>
                      {!closed && <button className="btn" type="button" onClick={() => onPresentEvidence(item.id)}>Apresentar ao suspeito</button>}
                    </details>
                  </li>
                ))}
              </ul>}
        </aside>
      </div>

      {selectedHotspot && (
        <div className="dialog-backdrop" role="presentation">
          <section className={`dialog${state === "success" ? " discovery-dialog" : ""}`} role="dialog" aria-modal="true" aria-labelledby="hotspot-title">
            <button className="dialog__close" aria-label="Fechar" onClick={closeDialog}><X size={19} aria-hidden="true" /></button>
            {state === "success" && discovery ? (
              <div className="discovery-confirmation" role="status" aria-live="polite">
                <span className="discovery-confirmation__seal"><CheckCircle2 size={24} aria-hidden="true" /></span>
                <p className="eyebrow">{discovery.discovered ? "Nova evidência registrada" : "Evidência já registrada"}</p>
                <h3 id="hotspot-title">{discovery.evidence.name}</h3>
                <p>{discovery.evidence.description}</p>
                <span className="discovery-confirmation__meta">{categoryLabels[discovery.evidence.category] ?? discovery.evidence.category} · adicionada ao caderno</span>
                <button className="btn btn--primary" onClick={closeDialog}>Continuar examinando</button>
              </div>
            ) : (
              <>
                <p className="eyebrow">Ponto de interesse</p>
                <h3 id="hotspot-title">{selectedHotspot.label}</h3>
                <p className="empty">{selectedHotspot.description}</p>
                <button className="btn btn--primary" disabled={state === "discovering"} onClick={discoverSelectedHotspot}>
                  {state === "discovering" ? "Examinando..." : state === "error" ? "Tentar novamente" : examinedHotspotIds.includes(selectedHotspot.id) ? "Rever descoberta" : "Examinar e registrar"}
                </button>
                {state === "error" && <p className="field__error" role="status">O registro não respondeu. Tente novamente.</p>}
              </>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
