import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgSchema,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { CaseWorldState, EvidenceCategory } from "@/domain/shared/types";

export const detectiveSchema = pgSchema("detetive");

export const investigationStatus = detectiveSchema.enum("investigation_status", ["active", "submitted", "resolved", "abandoned"]);
export const caseStatus = detectiveSchema.enum("case_status", ["ready", "archived"]);
export const evidenceCategory = detectiveSchema.enum("evidence_category", ["physical", "documentary", "testimonial", "temporal", "behavioral"]);
export const notebookEntryType = detectiveSchema.enum("notebook_entry_type", ["note", "timeline", "contradiction"]);
export const notebookEntrySource = detectiveSchema.enum("notebook_entry_source", ["player", "system"]);
export const generationAttemptStatus = detectiveSchema.enum("generation_attempt_status", ["accepted", "rejected", "failed"]);

export const user = detectiveSchema.table("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
}, (table) => [uniqueIndex("user_email_unique").on(table.email)]);

export const session = detectiveSchema.table("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
}, (table) => [
  uniqueIndex("session_token_unique").on(table.token),
  index("session_user_id_idx").on(table.userId),
]);

export const account = detectiveSchema.table("account", {
  id: text("id").primaryKey(),
  // Better Auth 1.7.3 no longer writes issuer. Keep the legacy column nullable
  // so existing accounts remain readable while new OAuth inserts succeed.
  issuer: text("issuer"),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
}, (table) => [
  index("account_user_id_idx").on(table.userId),
]);

export const verification = detectiveSchema.table("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
}, (table) => [index("verification_identifier_idx").on(table.identifier)]);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const cases = detectiveSchema.table("cases", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  briefing: text("briefing").notNull(),
  sceneAsset: text("scene_asset").notNull(),
  worldState: jsonb("world_state").$type<CaseWorldState>().notNull(),
  status: caseStatus("status").notNull().default("ready"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const suspects = detectiveSchema.table("suspects", {
  id: text("id").primaryKey(),
  caseId: text("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  relationship: text("relationship").notNull(),
  alibi: text("alibi").notNull(),
  knowledge: jsonb("knowledge").notNull(),
});

export const evidences = detectiveSchema.table("evidences", {
  id: text("id").primaryKey(),
  caseId: text("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: evidenceCategory("category").$type<EvidenceCategory>().notNull(),
  decisive: boolean("decisive").notNull().default(false),
});

export const investigations = detectiveSchema.table("investigations", {
  id: text("id").primaryKey(),
  caseId: text("case_id").notNull().references(() => cases.id),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  status: investigationStatus("status").notNull().default("active"),
  discoveredEvidenceIds: text("discovered_evidence_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  theoryDraft: jsonb("theory_draft").$type<import("zod").infer<typeof import("@/lib/validation").theoryDraftSchema>>(),
  unlockedHotspotIds: text("unlocked_hotspot_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const dialogues = detectiveSchema.table("dialogues", {
  id: text("id").primaryKey(),
  investigationId: text("investigation_id").notNull().references(() => investigations.id, { onDelete: "cascade" }),
  suspectId: text("suspect_id").notNull().references(() => suspects.id),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  presentedEvidenceIds: text("presented_evidence_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  confrontedDialogueId: text("confronted_dialogue_id"),
  confrontedLieIds: text("confronted_lie_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  statedLieIds: text("stated_lie_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  responseStyle: text("response_style"),
  revealedFactIds: text("revealed_fact_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notebookEntries = detectiveSchema.table("notebook_entries", {
  id: text("id").primaryKey(),
  investigationId: text("investigation_id").notNull().references(() => investigations.id, { onDelete: "cascade" }),
  type: notebookEntryType("type").notNull(),
  content: text("content").notNull(),
  relatedEntityIds: text("related_entity_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  source: notebookEntrySource("source").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const theories = detectiveSchema.table("theories", {
  id: text("id").primaryKey(),
  investigationId: text("investigation_id").notNull().references(() => investigations.id, { onDelete: "cascade" }),
  suspectId: text("suspect_id").notNull(),
  motive: text("motive").notNull(),
  method: text("method").notNull(),
  crimeLocation: text("crime_location").notNull(),
  evidenceIds: text("evidence_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  explanation: text("explanation"),
  support: jsonb("support").$type<import("@/domain/shared/types").TheorySupport>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const results = detectiveSchema.table("results", {
  theoryId: text("theory_id").primaryKey().references(() => theories.id, { onDelete: "cascade" }),
  score: integer("score").notNull(),
  correctFields: text("correct_fields").array().notNull().default(sql`ARRAY[]::text[]`),
  decisiveEvidenceIds: text("decisive_evidence_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  reconstruction: text("reconstruction").notNull(),
  classification: text("classification").notNull(),
  assessment: jsonb("assessment").$type<import("@/domain/shared/types").TheoryAssessment>(),
});

export const generationAttempts = detectiveSchema.table("generation_attempts", {
  id: text("id").primaryKey(),
  requestId: text("request_id").notNull(),
  attemptNumber: integer("attempt_number").notNull(),
  status: generationAttemptStatus("status").notNull(),
  sceneTemplate: text("scene_template"),
  rejectionReasons: text("rejection_reasons").array().notNull().default(sql`ARRAY[]::text[]`),
  diagnostic: jsonb("diagnostic"),
  durationMs: integer("duration_ms").notNull(),
  worldState: jsonb("world_state"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("generation_attempt_request_attempt_unique").on(table.requestId, table.attemptNumber),
  check("generation_attempt_number_check", sql`${table.attemptNumber} between 1 and 3`),
  check("generation_attempt_duration_check", sql`${table.durationMs} >= 0`),
]);

export const apiRateLimits = detectiveSchema.table("api_rate_limits", {
  scope: text("scope").notNull(),
  subjectHash: text("subject_hash").notNull(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  requestCount: integer("request_count").notNull().default(1),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.scope, table.subjectHash, table.windowStart] }),
  index("api_rate_limits_expires_at_idx").on(table.expiresAt),
  check("api_rate_limit_count_check", sql`${table.requestCount} > 0`),
]);

export const caseGenerationRequests = detectiveSchema.table("case_generation_requests", {
  id: text("id").primaryKey(),
  status: text("status").notNull(),
  response: jsonb("response").$type<{
    investigationId: string;
    case: { id: string; title: string; briefing: string; sceneTemplate: string };
  }>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [check("case_generation_request_status_check", sql`${table.status} in ('processing', 'completed', 'failed')`)]);
