/**
 * Compares case-generation models through the full pipeline (gateway, validators, retries,
 * publication). Every run makes paid calls and publishes accepted cases to DATABASE_URL.
 *
 *   pnpm bakeoff --models deepseek/deepseek-v4.1-flash,openai/gpt-6-luna --runs 20 --interval 20
 */
import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { GenerationProvider, GenerationUsage } from "@/server/ai/procedural-case-gateway";
import { generateProceduralCase, type GenerationAttemptReport } from "@/server/cases/procedural-case-service";

type Run = {
  model: string;
  run: number;
  accepted: boolean;
  attempts: GenerationAttemptReport[];
  calls: GenerationUsage[];
  durationMs: number;
  costUsd: number | null;
  error?: string;
};

function argument(name: string, fallback?: string) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

const provider = (argument("provider", "openrouter") as GenerationProvider);
const models = (argument("models") ?? "").split(",").map((model) => model.trim()).filter(Boolean);
const runs = Number(argument("runs", "20"));
const intervalSeconds = Number(argument("interval", "20"));
if (models.length === 0 || !Number.isInteger(runs) || runs < 1) {
  console.error("Uso: pnpm bakeoff --models <id[,id]> [--runs 20] [--interval 20] [--provider openrouter|maritaca]");
  process.exit(1);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const average = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

async function runOnce(model: string, run: number): Promise<Run> {
  const attempts: GenerationAttemptReport[] = [];
  const calls: GenerationUsage[] = [];
  const startedAt = Date.now();
  let accepted = false;
  let error: string | undefined;
  try {
    await generateProceduralCase({ provider, model, onAttempt: (attempt) => attempts.push(attempt), onUsage: (usage) => calls.push(usage) });
    accepted = true;
  } catch (caught) {
    error = caught instanceof Error ? (caught as Error & { code?: string }).code ?? caught.message : String(caught);
  }
  const costs = calls.map((call) => call.costUsd);
  return {
    model, run, accepted, attempts, calls, error,
    durationMs: Date.now() - startedAt,
    costUsd: costs.every((cost) => typeof cost === "number") ? costs.reduce<number>((sum, cost) => sum + (cost as number), 0) : null,
  };
}

function summarize(model: string, results: Run[]) {
  const accepted = results.filter((result) => result.accepted);
  const knownCosts = results.map((result) => result.costUsd).filter((cost): cost is number => cost !== null);
  const totalCost = knownCosts.reduce((sum, cost) => sum + cost, 0);
  const reasons = new Map<string, number>();
  for (const attempt of results.flatMap((result) => result.attempts).filter((attempt) => attempt.status !== "accepted")) {
    for (const reason of attempt.rejectionReasons) reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  }
  return {
    model,
    runs: results.length,
    accepted: accepted.length,
    acceptanceRate: results.length ? accepted.length / results.length : 0,
    firstTryAccepted: accepted.filter((result) => result.attempts.length === 1).length,
    averageAttemptsWhenAccepted: average(accepted.map((result) => result.attempts.length)),
    averageSecondsWhenAccepted: average(accepted.map((result) => result.durationMs / 1000)),
    totalCostUsd: knownCosts.length === results.length ? totalCost : null,
    costPerAcceptedCaseUsd: knownCosts.length === results.length && accepted.length ? totalCost / accepted.length : null,
    topRejectionReasons: [...reasons.entries()].sort((first, second) => second[1] - first[1]).slice(0, 10),
  };
}

async function main() {
  const all: Run[] = [];
  for (let run = 1; run <= runs; run += 1) {
    // Interleave models so both see the same provider conditions over time.
    for (const model of models) {
      const result = await runOnce(model, run);
      all.push(result);
      const cost = result.costUsd === null ? "custo ?" : `US$ ${result.costUsd.toFixed(4)}`;
      console.log(`[${model}] ${run}/${runs} ${result.accepted ? "aceito" : `falhou (${result.error})`} · ${result.attempts.length} tentativa(s) · ${(result.durationMs / 1000).toFixed(1)}s · ${cost}`);
      if (intervalSeconds > 0) await sleep(intervalSeconds * 1000);
    }
  }

  const summaries = models.map((model) => summarize(model, all.filter((result) => result.model === model)));
  console.table(summaries.map((summary) => Object.fromEntries(Object.entries(summary).filter(([key]) => key !== "topRejectionReasons"))));
  for (const summary of summaries) {
    console.log(`\nMotivos de rejeição mais comuns, ${summary.model}:`);
    for (const [reason, count] of summary.topRejectionReasons) console.log(`  ${count}× ${reason}`);
  }

  const directory = join(process.cwd(), "specs/002-casos-procedurais/amostras");
  mkdirSync(directory, { recursive: true });
  const file = join(directory, `bakeoff-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(file, JSON.stringify({ provider, runs, intervalSeconds, summaries, results: all }, null, 2));
  console.log(`\nRelatório: ${file}`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
