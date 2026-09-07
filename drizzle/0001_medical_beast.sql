CREATE TYPE "detetive"."generation_attempt_status" AS ENUM('accepted', 'rejected', 'failed');--> statement-breakpoint
CREATE TABLE "detetive"."generation_attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"attempt_number" integer NOT NULL,
	"status" "detetive"."generation_attempt_status" NOT NULL,
	"scene_template" text,
	"rejection_reasons" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"duration_ms" integer NOT NULL,
	"world_state" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
