import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { cases, evidences, suspects } from "@/db/schema";
import { FIRST_CASE_ID, firstCaseWorldState } from "@/domain/case/case-world-state";
import { assertCaseWorldState } from "@/domain/case/case-validator";

const CASE_TITLE = "O Hotel da Névoa";
const CASE_BRIEFING = "Ricardo Almeida foi encontrado morto na biblioteca do Hotel Aurora. Quatro pessoas ainda estão no local.";

function suspectRows() {
  return firstCaseWorldState.suspects.map((suspect) => ({
    id: suspect.id,
    caseId: FIRST_CASE_ID,
    name: suspect.name,
    relationship: suspect.relationship,
    alibi: suspect.alibi,
    knowledge: {
      factIds: firstCaseWorldState.facts.filter((fact) => fact.knownBy.includes(suspect.id)).map((fact) => fact.id),
    },
  }));
}

function evidenceRows() {
  return firstCaseWorldState.evidences.map((evidence) => ({
    id: evidence.id,
    caseId: FIRST_CASE_ID,
    name: evidence.name,
    description: evidence.description,
    category: evidence.category,
    decisive: evidence.decisive,
  }));
}

export async function seedFirstCase() {
  assertCaseWorldState(firstCaseWorldState);

  const existingCase = await db.query.cases.findFirst({ where: eq(cases.id, FIRST_CASE_ID) });

  if (existingCase) {
    const storedState = existingCase.worldState as Partial<typeof firstCaseWorldState>;
    const isCurrentShape = Boolean(storedState.facts && storedState.hotspots && storedState.theoryOptions?.motive && storedState.theoryOptions.motive.length > 1);
    if (isCurrentShape) return existingCase;

    const [updatedCase] = await db
      .update(cases)
      .set({ worldState: firstCaseWorldState, updatedAt: new Date() })
      .where(eq(cases.id, FIRST_CASE_ID))
      .returning();

    await db.delete(suspects).where(eq(suspects.caseId, FIRST_CASE_ID));
    await db.delete(evidences).where(eq(evidences.caseId, FIRST_CASE_ID));
    await db.insert(suspects).values(suspectRows());
    await db.insert(evidences).values(evidenceRows());

    return updatedCase;
  }

  const [createdCase] = await db.insert(cases).values({
    id: FIRST_CASE_ID,
    title: CASE_TITLE,
    briefing: CASE_BRIEFING,
    sceneAsset: "hotel-aurora-library",
    worldState: firstCaseWorldState,
  }).returning();

  await db.insert(suspects).values(suspectRows());
  await db.insert(evidences).values(evidenceRows());

  return createdCase;
}
