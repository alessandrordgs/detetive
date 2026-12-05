"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Send, UserRound } from "lucide-react";

type Suspect = { id: string; name: string; relationship: string; alibi: string };
type Dialogue = { id: string; suspectId: string; question: string; answer: string; presentedEvidenceIds?: string[]; confrontedDialogueId?: string | null; responseStyle?: string | null; confrontationProven?: boolean; revealedFact?: boolean };
type Evidence = { id: string; name: string; description: string };

export function InterrogationPanel({ investigationId, suspects, initialDialogues, evidence, presentedEvidenceIds, onEvidenceSelection, closed = false, onInvestigationChanged }: { investigationId: string; suspects: Suspect[]; initialDialogues: Dialogue[]; evidence: Evidence[]; presentedEvidenceIds: string[]; onEvidenceSelection: (ids: string[]) => void; closed?: boolean; onInvestigationChanged: () => Promise<void> }) {
  const [selectedSuspectId, setSelectedSuspectId] = useState(suspects[0]?.id ?? "");
  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [confrontedDialogueId, setConfrontedDialogueId] = useState<string>();
  const historyRef = useRef<HTMLDivElement>(null);
  const selectedSuspect = suspects.find((suspect) => suspect.id === selectedSuspectId);
  const currentDialogues = initialDialogues.filter((dialogue) => dialogue.suspectId === selectedSuspectId);

  useEffect(() => {
    const history = historyRef.current;
    if (history) history.scrollTo({ top: history.scrollHeight });
  }, [currentDialogues.length, selectedSuspectId]);
  const reactionLabels: Record<string, string> = { neutral: "Respondeu com naturalidade.", defensive: "Respondeu na defensiva.", irritated: "Respondeu com irritação.", evasive: "Respondeu de forma evasiva." };
  const lastStyle = currentDialogues.at(-1)?.responseStyle;
  const narrativeState = lastStyle ? reactionLabels[lastStyle] : "Depoimento registrado sem indicação de reação.";

  async function askQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim() || !selectedSuspect || isSending || closed) return;
    setIsSending(true);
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
    setConfrontedDialogueId(undefined);
    onEvidenceSelection([]);
    await onInvestigationChanged();
    } catch {
      setError("A conexão foi interrompida. Confira o histórico antes de reenviar a pergunta.");
    } finally {
      setIsSending(false);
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
              <span><strong>{suspect.name}</strong><small>{suspect.relationship}</small></span>
            </button>
          ))}
        </div>

        <div className="dialogue-panel">
          <p className="dialogue-mood">{narrativeState}</p>

          <div className="dialogue-history" ref={historyRef} aria-live="polite" aria-label={`Depoimento de ${selectedSuspect?.name}`}>
            {currentDialogues.length === 0
              ? <p className="empty">Nenhuma pergunta feita. Comece pelo álibi.</p>
              : currentDialogues.map((dialogue) => (
                  <div className={dialogue.revealedFact ? "dialogue-turn dialogue-turn--fact" : "dialogue-turn"} key={dialogue.id}>
                    <p className="dialogue-turn__line"><strong>Você</strong>{dialogue.question}</p>
                    <p className="dialogue-turn__line dialogue-turn__line--answer"><strong>{selectedSuspect?.name}</strong>{dialogue.answer}</p>
                    {dialogue.presentedEvidenceIds?.map((id) => <small key={id}>Prova apresentada: {evidence.find((item) => item.id === id)?.name ?? "Evidência registrada"} </small>)}
                    {dialogue.confrontedDialogueId && <blockquote>{initialDialogues.find((turn) => turn.id === dialogue.confrontedDialogueId)?.answer}</blockquote>}
                    {dialogue.revealedFact && <p className="tag tag--fact">Fato novo · anotado no caderno e disponível na teoria</p>}
                    {dialogue.confrontationProven && <p className="tag">Contradição comprovada pelas fontes apresentadas.</p>}
                    {!closed && <button className="btn" disabled={isSending} type="button" onClick={() => setConfrontedDialogueId(dialogue.id)}>Confrontar esta fala</button>}
                  </div>
                ))}
          </div>

          <form className="dialogue-form" onSubmit={askQuestion}>
            <fieldset className="choice-set evidence-attach" disabled={closed || isSending}>
              <legend>Apresentar provas (até duas)</legend>
              {evidence.length === 0 && <p className="field__hint">Examine a cena para descobrir evidências.</p>}
              {evidence.map((item) => <label className="choice" key={item.id}>
                <input type="checkbox" checked={presentedEvidenceIds.includes(item.id)} disabled={!presentedEvidenceIds.includes(item.id) && presentedEvidenceIds.length >= 2} onChange={(event) => onEvidenceSelection(event.target.checked ? [...presentedEvidenceIds, item.id] : presentedEvidenceIds.filter((id) => id !== item.id))} />{item.name}
              </label>)}
              {confrontedDialogueId && <div className="confrontation-note" role="status"><p>Confrontando: “{currentDialogues.find((turn) => turn.id === confrontedDialogueId)?.answer}”</p><button className="btn" type="button" onClick={() => setConfrontedDialogueId(undefined)}>Remover confronto</button><p>Selecione uma prova e explique a contradição na sua pergunta.</p></div>}
            </fieldset>
            <label className="field">
              <span className="sr-only">Pergunta para {selectedSuspect?.name}</span>
              <textarea disabled={closed || isSending} className="control" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Faça uma pergunta..." maxLength={800} rows={2} />
            </label>
            <button className="btn btn--primary" disabled={closed || isSending || !question.trim() || Boolean(confrontedDialogueId && !presentedEvidenceIds.length)} type="submit">
              <Send size={17} aria-hidden="true" />
              {isSending ? "Aguardando..." : "Perguntar"}
            </button>
            {error && <p className="field__error" role="status">{error}</p>}
          </form>
        </div>
      </div>
    </section>
  );
}
