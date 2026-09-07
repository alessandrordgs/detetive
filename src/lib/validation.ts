import { z } from "zod";

export const investigationIdSchema = z.uuid();
export const entityIdSchema = z.string().min(1).max(160);
const theorySourcesSchema = z.array(z.object({ type: z.enum(["evidence", "dialogue"]), id: entityIdSchema }).strict()).max(8).refine((sources) => new Set(sources.map((source) => `${source.type}:${source.id}`)).size === sources.length);
export const theorySupportSchema = z.object({ culprit: theorySourcesSchema, motive: theorySourcesSchema, method: theorySourcesSchema, crimeLocation: theorySourcesSchema }).strict();

export const questionSchema = z.object({
  question: z.string().trim().min(1).max(800),
  presentedEvidenceIds: z.array(entityIdSchema).max(2).refine((ids) => new Set(ids).size === ids.length).default([]),
  confrontedDialogueId: z.uuid().optional(),
});

export const theorySchema = z.object({
  suspectId: entityIdSchema,
  motive: z.string().min(1).max(200),
  method: z.string().min(1).max(200),
  crimeLocation: z.string().min(1).max(200),
  evidenceIds: z.array(entityIdSchema).max(8).refine((ids) => new Set(ids).size === ids.length),
  explanation: z.string().trim().max(2000).optional(),
  support: theorySupportSchema.optional(),
});

export const notebookEntrySchema = z.object({
  type: z.enum(["note", "timeline", "contradiction"]),
  content: z.string().trim().min(1).max(1000),
  relatedEntityIds: z.array(entityIdSchema).max(8).default([]),
});

export const theoryDraftSchema = theorySchema.partial();
