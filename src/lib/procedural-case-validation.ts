import { z } from "zod";

const idSchema = z.string().min(1).max(100);
const timeSchema = z.string().regex(/^\d{2}:\d{2}$/);
const methodCategorySchema = z.enum(["blunt-force", "sharp-force", "firearm", "poisoning", "asphyxiation", "other"]);

const theoryOptionSchema = z.object({
  value: z.string().min(2),
  label: z.string().min(2),
  requires: z.array(z.array(idSchema).min(1)).min(1),
}).strict();

export const proceduralWorldStateSchema = z.object({
  gameplayVersion: z.literal(2).optional(),
  title: z.string().min(3).max(120),
  briefing: z.string().min(30).max(700),
  sceneTemplate: z.enum(["library", "hotel-room", "office", "lobby", "hallway"]),
  victim: z.object({ id: idSchema, name: z.string().min(2), foundLocation: z.string().min(2) }).strict(),
  culpritId: idSchema,
  motive: z.string().min(2),
  method: z.string().min(2),
  methodCategory: methodCategorySchema,
  crimeLocation: z.string().min(2),
  timeline: z.array(z.object({
    id: idSchema,
    kind: z.enum(["crime", "movement", "observation", "alibi", "discovery"]),
    time: timeSchema,
    endTime: timeSchema,
    location: z.string().min(2),
    participantIds: z.array(idSchema).min(1),
    description: z.string().min(3),
  }).strict()).min(3).max(8),
  suspects: z.array(z.object({ id: idSchema, name: z.string().min(2), relationship: z.string().min(2), alibi: z.string().min(2), tone: z.string().min(2) }).strict()).length(4),
  facts: z.array(z.object({
    id: idSchema,
    statement: z.string().min(3),
    knownBy: z.array(idSchema).min(1),
    evidenceId: idSchema.nullable().transform((value) => value ?? undefined),
    disclosure: z.enum(["open", "guarded", "hidden"]),
    revealConditions: z.array(z.object({ presentedEvidenceIds: z.array(idSchema).max(2), confrontedLieId: idSchema.nullable().transform((value) => value ?? undefined) }).strict()).max(3).optional(),
    source: z.object({ type: z.enum(["event", "evidence"]), referenceId: idSchema }).strict(),
  }).strict()).min(4).max(12),
  evidences: z.array(z.object({
    id: idSchema,
    name: z.string().min(2),
    description: z.string().min(3),
    category: z.enum(["physical", "documentary", "testimonial", "temporal", "behavioral"]),
    decisive: z.boolean(),
    compatibleMethodCategories: z.array(methodCategorySchema),
  }).strict()).min(5).max(8),
  hotspots: z.array(z.object({ id: idSchema, label: z.string().min(2), description: z.string().min(3), evidenceId: idSchema, position: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).strict() }).strict()).min(5).max(8),
  theoryOptions: z.object({
    motive: z.array(theoryOptionSchema).min(2).max(4),
    method: z.array(theoryOptionSchema).min(2).max(4),
    crimeLocation: z.array(theoryOptionSchema).min(2).max(4),
  }).strict(),
  secrets: z.array(z.object({ id: idSchema, suspectId: idSchema, statement: z.string().min(3), revealedByFactIds: z.array(idSchema).min(1) }).strict()).min(1).max(4),
  lies: z.array(z.object({ id: idSchema, suspectId: idSchema, statement: z.string().min(3), contradictedByFactIds: z.array(idSchema), contradictedByEvidenceIds: z.array(idSchema) }).strict()).min(1).max(4),
  solutionGraph: z.array(z.object({
    theoryField: z.enum(["culprit", "motive", "method", "crimeLocation"]),
    value: z.string().min(1),
    supportIds: z.array(idSchema),
    refutationIds: z.array(idSchema),
  }).strict()).min(4).max(16),
}).strict();
