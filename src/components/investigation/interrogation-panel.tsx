"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { Check, FileSearch, Paperclip, Quote, Send, UserRound, X } from "lucide-react";

type Suspect = { id: string; name: string; relationship: string; alibi: string };
type Dialogue = { id: string; suspectId: string; question: string; answer: string; presentedEvidenceIds?: string[]; confrontedDialogueId?: string | null; responseStyle?: string | null; confrontationProven?: boolean; revealedFact?: boolean; repeatedFact?: boolean; evidenceOutcome?: "contradiction" | "effect" | "none" | null };
type Lead = "more" | "hiding" | "done";

const leadLabels: Record<Lead, string> = { more: "Tem mais a contar", hiding: "Esconde algo", done: "Já disse tudo" };
const outcomeLabels = { effect: "A prova fez efeito", none: "A prova não abalou" } as const;
type Evidence = { id: string; name: string; description: string };

export function InterrogationPanel({ investigationId, suspects, victimName, leads = {}, initialDialogues, evidence, presentedEvidenceIds, onEvidenceSelection, closed = false, onInvestigationChanged }: { investigationId: string; suspects: Suspect[]; victimName?: string; leads?: Record<string, Lead>; initialDialogues: Dialogue[]; evidence: Evidence[]; presentedEvidenceIds: string[]; onEvidenceSelection: (ids: string[]) => void; closed?: boolean; onInvestigationChanged: () => Promise<void> }) {
  const [selectedSuspectId, setSelectedSuspectId] = useState(suspects[0]?.id ?? "");
  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState("");
  const [error, setError] = useState("");
  const [confrontedDialogueId, setConfrontedDialogueId] = useState<string>();
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const selectedSuspect = suspects.find((suspect) => suspect.id === selectedSuspectId);
  const currentDialogues = initialDialogues.filter((dialogue) => dialogue.suspectId === selectedSuspectId);

  useEffect(() => {
    const history = historyRef.current;
    if (history) history.scrollTo({ top: history.scrollHeight });
  }, [currentDialogues.length, selectedSuspectId, isSending]);
  const moodLabels: Record<string, string> = { neutral: "Calmo", defensive: "Na defensiva", irritated: "Irritado", evasive: "Evasivo" };
  const lastStyle = currentDialogues.at(-1)?.responseStyle;
  const mood = lastStyle ? moodLabels[lastStyle] : undefined;
  const confrontedTurn = currentDialogues.find((turn) => turn.id === confrontedDialogueId);
  const needsEvidence = Boolean(confrontedDialogueId && !presentedEvidenceIds.length);
  const suggestions = ["Onde você estava na hora do crime?", "Como era sua relação com a vítima?", "Viu algo estranho naquela noite?"];
  const firstName = (name: string) => name.split(" ")[0];
  // Things the player already knows about, so a question is one tap away. Picking an
  // evidence topic attaches it, which is how a piece of evidence gets presented.
  const topics = [
    ...(victimName ? [{ key: "victim", label: firstName(victimName), ask: () => setQuestion(`Como era sua relação com ${firstName(victimName)}?`) }] : []),
    ...suspects.filter((suspect) => suspect.id !== selectedSuspectId).map((suspect) => ({ key: suspect.id, label: firstName(suspect.name), ask: () => setQuestion(`O que você pode me dizer sobre ${firstName(suspect.name)}?`) })),
    ...evidence.map((item) => ({ key: item.id, label: item.name, evidence: true, full: presentedEvidenceIds.length >= 2 && !presentedEvidenceIds.includes(item.id), ask: () => {
      if (!presentedEvidenceIds.includes(item.id)) toggleEvidence(item.id);
      setQuestion("O que você sabe sobre isso?");
    } })),
  ];

  function askAbout(topic: { ask: () => void }) {
    topic.ask();
    questionRef.current?.focus();
  }

  function toggleEvidence(id: string) {
    if (presentedEvidenceIds.includes(id)) onEvidenceSelection(presentedEvidenceIds.filter((item) => item !== id));
    else if (presentedEvidenceIds.length < 2) onEvidenceSelection([...presentedEvidenceIds, id]);
  }

  function confront(id: string) {
    setConfrontedDialogueId(id);
    if (!presentedEvidenceIds.length) setEvidenceOpen(true);
    questionRef.current?.focus();
  }

  // The question box starts at one line and grows with the text, up to the CSS max-height.
  function growToFit(event: FormEvent<HTMLTextAreaElement>) {
    const field = event.currentTarget;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight + 2}px`;
  }

  function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  async function askQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim() || !selectedSuspect || isSending || closed || needsEvidence) return;
    setEvidenceOpen(false);
    setIsSending(true);
    setPendingQuestion(question.trim());
    setError("");
    try {
    const response = await fetch(`/api/investigations/${investigationId}/suspects/${selectedSuspect.id}/dialogue`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, presentedEvidenceIds, confrontedDialogueId }),
    });
    if (!response.ok) {
      const payload = await response.json() as { error?: { message?: string } };
      setError(payload.error?.message ?? "O depoimento foi interrompido. Tente novamente.");
      setIsSending(false);
      return;
    }
    await response.json() as { dialogue: Dialogue };
    setQuestion("");
    if (questionRef.current) questionRef.current.style.height = "";
    setConfrontedDialogueId(undefined);
    onEvidenceSelection([]);
    await onInvestigationChanged();
    } catch {
      setError("A conexão foi interrompida. Confira o histórico antes de reenviar a pergunta.");
    } finally {
      setIsSending(false);
      setPendingQuestion("");
    }
  }

  return (
    <section aria-labelledby="depoimentos">
      <div className="section-head">
        <h2 id="depoimentos">Interrogatório</h2>
      </div>

      <div className="interrogation-layout">
        <div className="suspect-selector" role="tablist" aria-label="Pessoas no local">
          {suspects.map((suspect) => (
            <button
              className={suspect.id === selectedSuspectId ? "selected" : ""}
              disabled={isSending}
              onClick={() => { setSelectedSuspectId(suspect.id); setConfrontedDialogueId(undefined); }}
              key={suspect.id}
              role="tab"
              aria-selected={suspect.id === selectedSuspectId}
            >
              <UserRound size={18} aria-hidden="true" />
              <span>
                <strong>{suspect.name}</strong><small>{suspect.relationship}</small>
                {leads[suspect.id] && <em className={`suspect-lead suspect-lead--${leads[suspect.id]}`}>{leadLabels[leads[suspect.id]]}</em>}
              </span>
            </button>
          ))}
        </div>

        <div className="dialogue-panel">
          <header className="dialogue-head">
            <span><strong>{selectedSuspect?.name}</strong><small>{selectedSuspect?.relationship}</small></span>
            {mood && <span className="dialogue-head__mood">{mood}</span>}
          </header>

          <div className="dialogue-history" ref={historyRef} aria-live="polite" aria-label={`Depoimento de ${selectedSuspect?.name}`}>
            {currentDialogues.length === 0 && !isSending && (
              <div className="chat-empty">
                <p>Nenhuma pergunta ainda. Comece pelo álibi.</p>
                {!closed && <div className="chat-suggestions">
                  {suggestions.map((text) => <button type="button" key={text} onClick={() => { setQuestion(text); questionRef.current?.focus(); }}>{text}</button>)}
                </div>}
              </div>
            )}
            {currentDialogues.map((dialogue) => (
              <div className="chat-turn" key={dialogue.id}>
                <div className="chat-msg chat-msg--me">
                  {Boolean(dialogue.presentedEvidenceIds?.length) && (
                    <p className="chat-msg__meta"><Paperclip size={13} aria-hidden="true" />{dialogue.presentedEvidenceIds?.map((id) => evidence.find((item) => item.id === id)?.name ?? "Evidência registrada").join(", ")}</p>
                  )}
                  {dialogue.confrontedDialogueId && (
                    <blockquote className="chat-msg__quote">{initialDialogues.find((turn) => turn.id === dialogue.confrontedDialogueId)?.answer}</blockquote>
                  )}
                  <p>{dialogue.question}</p>
                </div>
                <div className={`chat-msg chat-msg--them${dialogue.confrontationProven ? " chat-msg--contradiction" : ""}`}>
                  {dialogue.confrontationProven && <span className="chat-msg__stamp" aria-hidden="true">Contradição!</span>}
                  <p>{dialogue.answer}</p>
                  {(dialogue.revealedFact || dialogue.repeatedFact || dialogue.confrontationProven || (dialogue.evidenceOutcome && dialogue.evidenceOutcome !== "contradiction")) && (
                    <p className="chat-msg__tags">
                      {dialogue.confrontationProven && <span className="chat-tag chat-tag--proof">Contradição comprovada · mentira derrubada</span>}
                      {dialogue.evidenceOutcome && dialogue.evidenceOutcome !== "contradiction" && <span className={`chat-tag chat-tag--${dialogue.evidenceOutcome === "effect" ? "effect" : "muted"}`}>{outcomeLabels[dialogue.evidenceOutcome]}</span>}
                      {dialogue.revealedFact && <span className="chat-tag chat-tag--fact">Fato novo · no caderno</span>}
                      {dialogue.repeatedFact && !dialogue.revealedFact && <span className="chat-tag chat-tag--muted">Já anotado</span>}
                    </p>
                  )}
                  {!closed && <button className="chat-msg__action" disabled={isSending} type="button" onClick={() => confront(dialogue.id)}>Confrontar esta fala</button>}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="chat-turn" role="status">
                <div className="chat-msg chat-msg--me"><p>{pendingQuestion}</p></div>
                <div className="chat-msg chat-msg--them chat-msg--pending">
                  <span className="sr-only">{selectedSuspect?.name} está pensando na resposta.</span>
                  <span className="skeleton-line" aria-hidden="true" />
                  <span className="skeleton-line skeleton-line--short" aria-hidden="true" />
                </div>
              </div>
            )}
          </div>

          {!closed && (
            <form className="chat-composer" onSubmit={askQuestion}>
              {evidenceOpen && (
                <div className="chat-evidence" role="group" aria-label="Provas para apresentar (até duas)">
                  {evidence.length === 0
                    ? <p className="field__hint">Examine a cena para descobrir evidências.</p>
                    : evidence.map((item) => {
                        const selected = presentedEvidenceIds.includes(item.id);
                        return (
                          <button className={selected ? "selected" : undefined} type="button" key={item.id} aria-pressed={selected} disabled={!selected && presentedEvidenceIds.length >= 2} onClick={() => toggleEvidence(item.id)}>
                            {selected ? <Check size={14} aria-hidden="true" /> : <FileSearch size={14} aria-hidden="true" />}{item.name}
                          </button>
                        );
                      })}
                </div>
              )}
              {(confrontedTurn || presentedEvidenceIds.length > 0) && (
                <div className="chat-chips">
                  {confrontedTurn && (
                    <span className="chat-chip chat-chip--quote">
                      <Quote size={13} aria-hidden="true" /><span>Confrontando: “{confrontedTurn.answer}”</span>
                      <button type="button" aria-label="Remover confronto" onClick={() => setConfrontedDialogueId(undefined)}><X size={14} aria-hidden="true" /></button>
                    </span>
                  )}
                  {presentedEvidenceIds.map((id) => (
                    <span className="chat-chip" key={id}>
                      <FileSearch size={13} aria-hidden="true" /><span>{evidence.find((item) => item.id === id)?.name ?? "Evidência"}</span>
                      <button type="button" aria-label="Remover prova" onClick={() => toggleEvidence(id)}><X size={14} aria-hidden="true" /></button>
                    </span>
                  ))}
                </div>
              )}
              {needsEvidence && <p className="field__hint">Anexe ao menos uma prova para confrontar a fala.</p>}
              {topics.length > 0 && !isSending && (
                <div className="chat-topics" role="group" aria-label="Perguntar sobre">
                  <span className="chat-topics__label">Perguntar sobre</span>
                  {topics.map((topic) => (
                    <button type="button" key={topic.key} className={"evidence" in topic ? "chat-topic chat-topic--evidence" : "chat-topic"} disabled={"full" in topic && topic.full === true} title={"full" in topic && topic.full === true ? "Já há duas provas anexadas" : undefined} onClick={() => askAbout(topic)}>
                      {"evidence" in topic && <FileSearch size={13} aria-hidden="true" />}{topic.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="chat-composer__row">
                <button className={`chat-composer__attach${evidenceOpen ? " is-open" : ""}`} type="button" aria-expanded={evidenceOpen} disabled={isSending} onClick={() => setEvidenceOpen((open) => !open)}>
                  <Paperclip size={17} aria-hidden="true" /><span>Prova{presentedEvidenceIds.length ? ` (${presentedEvidenceIds.length})` : ""}</span>
                </button>
                <label className="chat-composer__field">
                  <span className="sr-only">Pergunta para {selectedSuspect?.name}</span>
                  <textarea ref={questionRef} disabled={isSending} value={question} onChange={(event) => setQuestion(event.target.value)} onInput={growToFit} onKeyDown={submitOnEnter} placeholder={`Pergunte algo a ${selectedSuspect?.name.split(" ")[0] ?? "suspeito"}...`} maxLength={800} rows={1} />
                </label>
                <button className="chat-composer__send" disabled={isSending || !question.trim() || needsEvidence} type="submit" aria-label="Perguntar">
                  <Send size={17} aria-hidden="true" /><span>{isSending ? "Aguardando" : "Perguntar"}</span>
                </button>
              </div>
              {error && <p className="field__error" role="status">{error}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
