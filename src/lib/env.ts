import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  MARITACA_API_KEY: z.string().min(1),
  MARITACA_MODEL: z.string().min(1),
  MARITACA_PROCEDURAL_MODEL: z.string().min(1),
  MARITACA_REASONING_EFFORT: z.enum(["none", "minimal", "low", "medium", "high", "xhigh"]).default("low"),
  CASE_GENERATION_PROVIDER: z.enum(["maritaca", "openrouter"]).default("maritaca"),
  OPENROUTER_API_KEY: z.string().min(1).optional(),
  OPENROUTER_PROCEDURAL_MODEL: z.string().min(1).default("openai/gpt-6-luna"),
  OPENROUTER_REASONING_EFFORT: z.enum(["minimal", "low", "medium", "high"]).default("low"),
  OPENROUTER_TIMEOUT_MS: z.coerce.number().int().min(10_000).max(300_000).default(150_000),
  CASE_GENERATION_HOURLY_LIMIT: z.coerce.number().int().min(1).max(10_000).default(100),
  DIALOGUE_HOURLY_LIMIT: z.coerce.number().int().min(1).max(100_000).default(1_000),
});

export const env = serverEnvSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  MARITACA_API_KEY: process.env.MARITACA_API_KEY,
  MARITACA_MODEL: process.env.MARITACA_MODEL,
  MARITACA_PROCEDURAL_MODEL: process.env.MARITACA_PROCEDURAL_MODEL ?? "sabia-4-thinking",
  MARITACA_REASONING_EFFORT: process.env.MARITACA_REASONING_EFFORT || undefined,
  CASE_GENERATION_PROVIDER: process.env.CASE_GENERATION_PROVIDER || undefined,
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || undefined,
  OPENROUTER_PROCEDURAL_MODEL: process.env.OPENROUTER_PROCEDURAL_MODEL || undefined,
  OPENROUTER_REASONING_EFFORT: process.env.OPENROUTER_REASONING_EFFORT || undefined,
  OPENROUTER_TIMEOUT_MS: process.env.OPENROUTER_TIMEOUT_MS || undefined,
  CASE_GENERATION_HOURLY_LIMIT: process.env.CASE_GENERATION_HOURLY_LIMIT,
  DIALOGUE_HOURLY_LIMIT: process.env.DIALOGUE_HOURLY_LIMIT,
});
