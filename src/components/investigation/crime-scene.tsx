"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  Archive, ArrowUpDown, BedDouble, Blinds, BookOpen, Cctv, Clock, ConciergeBell, DoorClosed, FileText, Fingerprint, Fence,
  Footprints, Inbox, Lamp, LampDesk, Library, Luggage, MessageSquareQuote, Monitor, Phone, ScanFace, Search, ShoppingCart,
  Sofa, Vault, Wine, X, type LucideIcon,
} from "lucide-react";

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
  hotspotId?: string | null;
};

const categoryLabels: Record<string, string> = {
  physical: "Física",
  documentary: "Documental",
  testimonial: "Testemunhal",
  temporal: "Temporal",
  digital: "Digital",
  behavioral: "Comportamental",
};

const categoryIcons: Record<string, LucideIcon> = {
  physical: Fingerprint,
  documentary: FileText,
  testimonial: MessageSquareQuote,
  temporal: Clock,
  digital: Monitor,
  behavioral: Footprints,
};

// Hotspot ids are fixed per scene template, so each one gets a fixed object icon.
const hotspotIcons: Record<string, LucideIcon> = {
  desk: LampDesk, window: Blinds, clock: Clock, shelf: Library, camera: Cctv, "guest-log": BookOpen,
  bed: BedDouble, suitcase: Luggage, mirror: ScanFace, phone: Phone, balcony: Fence, minibar: Wine,
  safe: Vault, computer: Monitor, drawer: Inbox, archive: Archive,
  reception: ConciergeBell, sofa: Sofa, elevator: ArrowUpDown,
  door: DoorClosed, cart: ShoppingCart, lamp: Lamp, carpet: Footprints,
};

const tilts = [-1.6, 1.2, -0.8, 1.7, -1.2, 0.9, -1.4, 1.1];

function iconFor(hotspotId: string) {
  return hotspotIcons[hotspotId.replace(/^hotspot_/, "").replace(/^log$/, "guest-log")] ?? Search;
}

type Discovery = { evidence: Evidence; discovered: boolean };

export function CrimeScene({ investigationId, sceneTitle, hotspots, examinedHotspotIds, initialEvidence, onPresentEvidence, closed = false, onInvestigationChanged }: { investigationId: string; sceneTitle: string; sceneTemplate: string; hotspots: Hotspot[]; examinedHotspotIds: string[]; initialEvidence: Evidence[]; onPresentEvidence: (id: string) => void; closed?: boolean; onInvestigationChanged: () => Promise<void> }) {
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [state, setState] = useState<"idle" | "discovering" | "success" | "error">("idle");
  const [discovery, setDiscovery] = useState<Discovery | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [strings, setStrings] = useState<string[]>([]);

  const evidenceByHotspot = new Map(initialEvidence.filter((item) => item.hotspotId).map((item) => [item.hotspotId as string, item]));
  // A card turns over only once its dialog closes, so the player sees the flip.
  const isFiled = (hotspot: Hotspot) => examinedHotspotIds.includes(hotspot.id) && evidenceByHotspot.has(hotspot.id) && selectedHotspot?.id !== hotspot.id;
  const filedKey = hotspots.filter(isFiled).map((hotspot) => hotspot.id).join(",");

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const draw = () => {
      const origin = board.getBoundingClientRect();
      const pins = [...board.querySelectorAll<HTMLElement>(".board-card--filed .board-card__pin")].map((pin) => {
        const rect = pin.getBoundingClientRect();
        return { x: rect.left - origin.left + rect.width / 2, y: rect.top - origin.top + rect.height / 2 };
      });
      setStrings(pins.slice(1).map((to, index) => {
        const from = pins[index];
        return `M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${Math.max(from.y, to.y) + 34} ${to.x} ${to.y}`;
      }));
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(board);
    return () => observer.disconnect();
  }, [filedKey]);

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
    setState("success");
    await onInvestigationChanged();
  }

  function openHotspot(hotspot: Hotspot) {
    const evidence = examinedHotspotIds.includes(hotspot.id) ? evidenceByHotspot.get(hotspot.id) : undefined;
    setSelectedHotspot(hotspot);
    setDiscovery(evidence ? { evidence, discovered: false } : null);
    setState(evidence ? "success" : "idle");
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

      <div className="case-board" ref={boardRef}>
        <svg className="case-board__strings" aria-hidden="true">
          {strings.map((path) => <path d={path} key={path} />)}
        </svg>
        <ol className="case-board__grid">
          {hotspots.map((hotspot, index) => {
            const filed = isFiled(hotspot);
            const evidence = evidenceByHotspot.get(hotspot.id);
            const ObjectIcon = iconFor(hotspot.id);
            const CategoryIcon = evidence ? categoryIcons[evidence.category] ?? FileText : FileText;
            const number = String(index + 1).padStart(2, "0");
            return (
              <li className={`board-card${filed ? " board-card--filed" : ""}`} style={{ "--tilt": `${tilts[index % tilts.length]}deg` } as CSSProperties} key={hotspot.id}>
                <span className="board-card__pin" aria-hidden="true" />
                <button
                  className="board-card__body"
                  type="button"
                  disabled={closed && !filed}
                  onClick={() => openHotspot(hotspot)}
                  aria-label={filed && evidence ? `${hotspot.label}: ${evidence.name}, evidência registrada` : `Examinar ${hotspot.label}`}
                >
                  <span className="board-card__face board-card__face--front" aria-hidden="true">
                    <span className="board-card__tag">Ponto nº {number}</span>
                    <ObjectIcon className="board-card__icon" size={30} strokeWidth={1.5} />
                    <strong className="board-card__title">{hotspot.label}</strong>
                    <span className="board-card__note">{hotspot.description}</span>
                    {!closed && <span className="board-card__action">examinar</span>}
                  </span>
                  <span className="board-card__face board-card__face--back" aria-hidden="true">
                    <span className="board-card__tag">Evidência nº {number}</span>
                    <span className="board-card__photo"><CategoryIcon size={28} strokeWidth={1.5} /></span>
                    <strong className="board-card__title">{evidence?.name}</strong>
                    <span className="board-card__meta">{evidence ? categoryLabels[evidence.category] ?? evidence.category : ""}</span>
                    <span className="board-card__stamp">Registrada</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {selectedHotspot && (
        <div className="dialog-backdrop" role="presentation">
          <section className={`dialog${state === "success" ? " discovery-dialog" : ""}`} role="dialog" aria-modal="true" aria-labelledby="hotspot-title">
            <button className="dialog__close" aria-label="Fechar" onClick={closeDialog}><X size={19} aria-hidden="true" /></button>
            {state === "success" && discovery ? (
              <div className="discovery-confirmation" role="status" aria-live="polite">
                <p className="eyebrow">{discovery.discovered ? "Nova evidência registrada" : `Evidência · ${selectedHotspot.label}`}</p>
                <h3 id="hotspot-title">{discovery.evidence.name}</h3>
                <p>{discovery.evidence.description}</p>
                <span className="discovery-confirmation__meta">{categoryLabels[discovery.evidence.category] ?? discovery.evidence.category} · no caderno</span>
                <div className="discovery-confirmation__actions">
                  <button className="btn btn--primary" onClick={closeDialog}>{discovery.discovered ? "Prender no quadro" : "Voltar ao quadro"}</button>
                  {!closed && <button className="btn" type="button" onClick={() => onPresentEvidence(discovery.evidence.id)}>Apresentar ao suspeito</button>}
                </div>
              </div>
            ) : (
              <>
                <p className="eyebrow">Ponto de interesse</p>
                <h3 id="hotspot-title">{selectedHotspot.label}</h3>
                <p className="empty">{selectedHotspot.description}</p>
                <button className="btn btn--primary" disabled={state === "discovering"} onClick={discoverSelectedHotspot}>
                  {state === "discovering" ? "Examinando..." : state === "error" ? "Tentar novamente" : "Examinar e registrar"}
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
