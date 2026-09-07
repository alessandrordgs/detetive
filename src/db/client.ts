import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "@/db/schema";

const databaseUrl = process.env.NODE_ENV === "test"
  ? process.env.TEST_DATABASE_URL
  : env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("TEST_DATABASE_URL é obrigatória para testes que acessam o banco.");
}

const client = postgres(databaseUrl, { prepare: false });

export const db = drizzle(client, { schema });
