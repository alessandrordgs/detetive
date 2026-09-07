"use client";

import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";

type Entry = {
  id: string;
  type: "note" | "timeline" | "contradiction";
  content: string;
  source: "player" | "system";
};

const entryLabels = {
  note: "Anotação",
  timeline: "Linha do tempo",
  contradiction: "Contradição",
};

export function Notebook({ investigationId, initialEntries, closed = false, onInvestigationChanged }: { investigationId: string; initialEntries: Entry[]; closed?: boolean; onInvestigationChanged: () => Promise<void> }) {
  const [type, setType] = useState<Entry["type"]>("note");
  const [content, setContent] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");

  async function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim() || closed || state === "saving") return;
    setState("saving");
    const response = await fetch(`/api/investigations/${investigationId}/notebook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, content }),
    });
    if (!response.ok) {
      setState("error");
      return;
    }
    await response.json() as { entry: Entry };
    setContent("");
    setState("idle");
    await onInvestigationChanged();
  }

  return (
    <section aria-labelledby="caderno">
      <div className="section-head">
        <h2 id="caderno">Caderno</h2>
      </div>

      <div className="notebook-sheet">
        {!closed && <form className="notebook-form" onSubmit={addEntry}>
          <label className="field">
            <span className="sr-only">Registrar no caderno</span>
            <textarea className="control" value={content} onChange={(event) => setContent(event.target.value)} placeholder="O que parece relevante?" maxLength={1000} rows={3} />
          </label>

          <div className="notebook-controls">
            <fieldset className="type-strip">
              <legend className="sr-only">Tipo de registro</legend>
              {(Object.entries(entryLabels) as [Entry["type"], string][]).map(([value, label]) => (
                <label className={value === "contradiction" ? "type-strip__option type-strip__option--alert" : "type-strip__option"} key={value}>
                  <input checked={type === value} onChange={() => setType(value)} type="radio" name="notebook-entry-type" value={value} />
                  {label}
                </label>
              ))}
            </fieldset>

            <button className="btn btn--ink" disabled={state === "saving" || !content.trim()} type="submit">
              <Plus size={17} aria-hidden="true" />
              {state === "saving" ? "Registrando..." : "Adicionar"}
            </button>
          </div>

          {state === "error" && <p className="notebook-error" role="status">O caderno não respondeu. Tente novamente.</p>}
        </form>}

        <div className="notebook-entries">
          {initialEntries.length === 0
            ? <p className="empty">Nenhum registro ainda. Compare horários, objetos e depoimentos.</p>
            : initialEntries.map((entry, index) => (
                <article className={`notebook-entry ${entry.type}`} key={entry.id}>
                  <span className="notebook-entry__index" aria-hidden="true">{String(initialEntries.length - index).padStart(2, "0")}</span>
                  <div className="notebook-entry__body">
                    <span className="notebook-entry__type">{entryLabels[entry.type]}</span>
                    <p>{entry.content}</p>
                  </div>
                </article>
              ))}
        </div>
      </div>
    </section>
  );
}
