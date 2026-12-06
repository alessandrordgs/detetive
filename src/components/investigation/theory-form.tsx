"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { FolderOpen, LockKeyhole } from "lucide-react";
import { NewCaseButton } from "@/components/investigation/new-case-button";
import type { SolutionTheoryField, TheoryAssessment, TheorySupport } from "@/domain/shared/types";

type TheoryOption = { value: string; label: string };
type Evidence = { id: string; name: string };
export type Result = { score: number; correctFields: string[]; decisiveEvidenceIds: string[]; classification: string; reconstruction: string; assessment?: TheoryAssessment | null };
export type InvestigationTally = { questions: number; factQuestions: number; evidenceFound: number; evidenceTotal: number };
export type TheoryDraft = { suspectId?: string; motive?: string; method?: string; crimeLocation?: string; evidenceIds?: string[]; explanation?: string; support?: TheorySupport };
const fieldLabels: Record<SolutionTheoryField, string> = { culprit: "Culpado", motive: "Motivo", method: "Método", crimeLocation: "Local" };

function excerpt(text: string, limit = 110) {
  return text.length <= limit ? text : `${text.slice(0, limit).trimEnd()}…`;
}

function OptionGroup({ label, name, options, value, onChange, lockedMessage }: { label: string; name: string; options: TheoryOption[]; value: string; onChange: (value: string) => void; lockedMessage: string }) {
  if (options.length === 0) {
    return (
      <div className="theory-locked">
        <LockKeyhole size={16} aria-hidden="true" />
        <span><strong>{label}</strong><span>{lockedMessage}</span></span>
      </div>
    );
  }

  return (
    <fieldset className="choice-set">
      <legend>{label}</legend>
      {options.map((option) => (
        <label className="choice" key={option.value}>
          <input checked={value === option.value} onChange={() => onChange(option.value)} type="radio" name={name} value={option.value} />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

export function TheoryForm({ investigationId, options, evidence, dialogues = [], gameplayVersion = 1, initialDraft, initialResult, closed = false, onResolved, tally }: { investigationId: string; options: { suspects: TheoryOption[]; motives: TheoryOption[]; methods: TheoryOption[]; crimeLocations: TheoryOption[] }; evidence: Evidence[]; dialogues?: { id: string; answer: string; speaker: string }[]; gameplayVersion?: number; initialDraft?: TheoryDraft | null; initialResult?: Result | null; closed?: boolean; onResolved: () => Promise<void>; tally?: InvestigationTally }) {
  const [suspectId, setSuspectId] = useState(initialDraft?.suspectId ?? "");
  const [motive, setMotive] = useState(initialDraft?.motive ?? "");
  const [method, setMethod] = useState(initialDraft?.method ?? "");
  const [crimeLocation, setCrimeLocation] = useState(initialDraft?.crimeLocation ?? "");
  const [evidenceIds, setEvidenceIds] = useState<string[]>(initialDraft?.evidenceIds ?? []);
  const [localResult, setResult] = useState<Result | null>(null);
  const result = localResult ?? initialResult;
  const [support, setSupport] = useState<TheorySupport>(() => {
    const draft = initialDraft?.support ?? { culprit: [], motive: [], method: [], crimeLocation: [] };
    // Older drafts may reference testimony that is no longer offered as a source.
    const visible = (source: { type: string; id: string }) => source.type === "evidence" ? evidence.some((item) => item.id === source.id) : dialogues.some((turn) => turn.id === source.id);
    return Object.fromEntries(Object.entries(draft).map(([field, sources]) => [field, sources.filter(visible)])) as TheorySupport;
  });
  const [explanation, setExplanation] = useState(initialDraft?.explanation ?? "");
  const [saved, setSaved] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const versionTwo = gameplayVersion === 2;
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [check, setCheck] = useState("");
  const [checksUsed, setChecksUsed] = useState(0);

  const missing = [
    suspectId ? null : "o culpado",
    motive ? null : "o motivo",
    method ? null : "o método",
    crimeLocation ? null : "o local do crime",
    versionTwo ? (Object.values(support).every((sources) => sources.length > 0) ? null : "fontes para cada conclusão") : evidenceIds.length > 0 ? null : "ao menos uma evidência",
  ].filter((field): field is string => field !== null);

  const fields = Object.keys(fieldLabels) as SolutionTheoryField[];
  const sources = [
    ...evidence.map((item) => ({ type: "evidence" as const, id: item.id, label: item.name, speaker: "" })),
    ...dialogues.map((turn) => ({ type: "dialogue" as const, id: turn.id, label: `“${excerpt(turn.answer)}”`, speaker: turn.speaker })),
  ];

  function toggleSupport(field: SolutionTheoryField, source: { type: "evidence" | "dialogue"; id: string }) {
    setSaved(""); setConfirmed(false); setCheck("");
    setSupport((current) => {
      const on = current[field].some((item) => item.type === source.type && item.id === source.id);
      return { ...current, [field]: on ? current[field].filter((item) => item.type !== source.type || item.id !== source.id) : [...current[field], { type: source.type, id: source.id }] };
    });
  }

  async function checkCurrentTheory() {
    if (isSubmitting || closed || missing.length) return;
    setIsSubmitting(true); setError(""); setCheck("");
    try {
      const response = await fetch(`/api/investigations/${investigationId}/theory/check`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const body = await response.json().catch(() => ({})) as { solid?: number | null; error?: { message?: string } };
      if (!response.ok) { setError(body.error?.message ?? "Não foi possível conferir agora."); return; }
      setChecksUsed((used) => used + 1);
      setCheck(body.solid ? `${body.solid} de 4 conclusões estão certas e bem sustentadas.` : "Menos de duas conclusões estão certas e bem sustentadas.");
    } catch { setError("A conexão foi interrompida. Tente conferir novamente."); }
    finally { setIsSubmitting(false); }
  }

  function toggleEvidence(evidenceId: string) {
    setEvidenceIds((currentEvidence) => currentEvidence.includes(evidenceId) ? currentEvidence.filter((id) => id !== evidenceId) : [...currentEvidence, evidenceId]);
  }

  function payload() {
    return { suspectId: suspectId || undefined, motive: motive || undefined, method: method || undefined, crimeLocation: crimeLocation || undefined, evidenceIds: versionTwo ? [...new Set(Object.values(support).flat().filter((source) => source.type === "evidence").map((source) => source.id))] : evidenceIds, explanation, ...(versionTwo ? { support } : {}) };
  }

  async function saveDraft() {
    if (isSubmitting || closed) return;
    setIsSubmitting(true); setError(""); setSaved("");
    try {
      const body = payload();
      const response = await fetch(`/api/investigations/${investigationId}/theory`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error("Não foi possível salvar o rascunho.");
      setSaved("Rascunho salvo. Você pode continuar investigando.");
    } catch { setError("Não foi possível salvar o rascunho. Suas alterações permanecem nesta tela."); }
    finally { setIsSubmitting(false); }
  }

  async function submitTheory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || closed || !confirmed || missing.length) return;
    setError("");
    setIsSubmitting(true);
    try {
    const response = await fetch(`/api/investigations/${investigationId}/theory`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
    if (!response.ok) {
      const payload = await response.json() as { error?: { message?: string } };
      setError(payload.error?.message ?? "Não foi possível avaliar sua teoria. Tente novamente.");
      setIsSubmitting(false);
      return;
    }
    setResult(await response.json() as Result);
    setIsSubmitting(false);
    await onResolved();
    } catch { setError("A conexão foi interrompida. Reabra o arquivo para conferir se a teoria foi registrada antes de reenviar."); }
    finally { setIsSubmitting(false); }
  }

  return (
    <section aria-labelledby="teoria">
      <div className="section-head">
        <h2 id="teoria">{result ? "Resultado" : "Sua teoria"}</h2>
      </div>

      {result ? (
        <div className="theory-result">
          <p className="theory-score">{result.score}<small>/100</small></p>
          <h3>{result.classification}</h3>
          <p className="lead">{result.reconstruction}</p>
          <p className="theory-hits">Acertos: {result.correctFields.join(", ") || "nenhum"}</p>
          {result.assessment && <dl className="theory-breakdown">{(Object.keys(fieldLabels) as SolutionTheoryField[]).map((field) => {
            const item = result.assessment![field];
            const support = item.requiredSupport ? `${item.coveredSupport ?? 0} de ${item.requiredSupport} provas-chave` : null;
            return <div key={field}>
              <dt>{fieldLabels[field]}{item.maxPoints !== undefined && <span>{item.points ?? 0}/{item.maxPoints}</span>}</dt>
              <dd>{item.correct ? "Conclusão correta" : "Conclusão incorreta"}{item.correct && ` · ${item.supported ? "sustentação completa" : item.refuted ? "refutada pelas fontes anexadas" : support ?? "sustentação insuficiente"}`}{item.confronted && " · inclui contradição comprovada"}{item.irrelevantSources > 0 && ` · ${item.irrelevantSources} fonte(s) sem relação, descontadas`}</dd>
            </div>;
          })}</dl>}
          {tally && <p className="theory-tally">{tally.questions} {tally.questions === 1 ? "pergunta" : "perguntas"}, {tally.factQuestions} com fato novo · {tally.evidenceFound} de {tally.evidenceTotal} pontos da cena examinados</p>}
          <div className="theory-next">
            <NewCaseButton label="Abrir próximo caso" className="btn btn--primary btn--tall" />
            <Link className="btn btn--ghost btn--tall" href="/cases"><FolderOpen size={18} aria-hidden="true" /> Ver arquivo</Link>
          </div>
        </div>
      ) : (
        <div className="section-box">
          <form onSubmit={submitTheory} onChange={() => { setSaved(""); setConfirmed(false); setCheck(""); }}>
            <fieldset className="theory-fields" disabled={closed || isSubmitting}>
            <OptionGroup label="Quem cometeu o crime?" name="theory-suspect" options={options.suspects} value={suspectId} onChange={setSuspectId} lockedMessage="Nenhuma pessoa foi identificada." />
            <OptionGroup label="Qual foi o motivo?" name="theory-motive" options={options.motives} value={motive} onChange={setMotive} lockedMessage="Encontre uma evidência ou depoimento sobre o motivo." />
            <OptionGroup label="Como ocorreu?" name="theory-method" options={options.methods} value={method} onChange={setMethod} lockedMessage="Examine objetos que indiquem o método." />
            <OptionGroup label="Onde o crime ocorreu?" name="theory-location" options={options.crimeLocations} value={crimeLocation} onChange={setCrimeLocation} lockedMessage="Compare indícios para localizar o crime." />

            {versionTwo ? <fieldset className="source-board choice-set--wide">
              <legend>Fontes da sua teoria</legend>
              <p className="field__hint">Marque para quais conclusões cada prova ou fala serve. Cada fonte certa soma; cada fonte sem relação desconta. Até oito por conclusão.</p>
              <p className="source-board__counts">{fields.map((field) => <span key={field}>{fieldLabels[field]} <strong>{support[field].length}</strong></span>)}</p>
              <ul className="source-board__list">
                {sources.map((source) => (
                  <li className="source-row" key={`${source.type}:${source.id}`}>
                    <span className="source-row__label">
                      <small>{source.type === "evidence" ? "Prova" : source.speaker}</small>
                      {source.label}
                    </span>
                    <span className="source-row__fields" role="group" aria-label={`Conclusões sustentadas por ${source.type === "evidence" ? source.label : `fala de ${source.speaker}`}`}>
                      {fields.map((field) => {
                        const checked = support[field].some((item) => item.type === source.type && item.id === source.id);
                        return <button type="button" key={field} className={checked ? "is-on" : undefined} aria-pressed={checked} disabled={!checked && support[field].length >= 8} onClick={() => toggleSupport(field, source)}>{fieldLabels[field]}</button>;
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            </fieldset> : <fieldset className="choice-set choice-set--wide">
              <legend>Quais evidências sustentam sua teoria?</legend>
              {evidence.length === 0
                ? <p className="empty">Descubra ao menos uma evidência na cena.</p>
                : evidence.map((item) => (
                    <label className="choice" key={item.id}>
                      <input checked={evidenceIds.includes(item.id)} onChange={() => toggleEvidence(item.id)} type="checkbox" value={item.id} />
                      {item.name}
                    </label>
                  ))}
            </fieldset>}

            <label className="field choice-set--wide">Explique sua linha de raciocínio (opcional)
              <textarea className="control" rows={3} maxLength={2000} value={explanation} onChange={(event) => setExplanation(event.target.value)} />
              <small>Texto para seu registro; não é pontuado pela IA.</small>
            </label>
            </fieldset>

            <div className="theory-submit">
              <button className="btn" disabled={closed || isSubmitting} onClick={saveDraft} type="button">Salvar rascunho</button>
              {versionTwo && <div className="theory-check">
                <button className="btn" disabled={closed || isSubmitting || missing.length > 0 || checksUsed >= 3} onClick={checkCurrentTheory} type="button">Conferir teoria</button>
                <small>Diz quantas conclusões estão sólidas, nunca quais. Até 3 conferências por caso.</small>
                {check && <p className="theory-check__result" role="status">{check}</p>}
              </div>}
              <label className="choice"><input type="checkbox" checked={confirmed} disabled={closed || isSubmitting} onChange={(event) => { event.stopPropagation(); setConfirmed(event.target.checked); }} />Entendo que a acusação final encerra esta investigação e não poderá ser alterada.</label>
              <button className="btn btn--primary" disabled={closed || isSubmitting || missing.length > 0 || !confirmed} type="submit">
                {isSubmitting ? "Avaliando..." : "Apresentar teoria"}
              </button>
              {missing.length > 0 && <p className="field__hint">Ainda falta definir {missing.join(", ")}.</p>}
              {error && <p className="field__error" role="status">{error}</p>}
              {saved && <p role="status">{saved}</p>}
              {closed && <p>Investigação encerrada. O arquivo está disponível somente para consulta.</p>}
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
