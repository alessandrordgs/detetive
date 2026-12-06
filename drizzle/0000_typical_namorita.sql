CREATE SCHEMA IF NOT EXISTS "detetive";
--> statement-breakpoint
CREATE TYPE "detetive"."case_status" AS ENUM('ready', 'archived');--> statement-breakpoint
CREATE TYPE "detetive"."evidence_category" AS ENUM('physical', 'documentary', 'testimonial', 'temporal', 'behavioral');--> statement-breakpoint
CREATE TYPE "detetive"."investigation_status" AS ENUM('active', 'submitted', 'resolved', 'abandoned');--> statement-breakpoint
CREATE TYPE "detetive"."notebook_entry_source" AS ENUM('player', 'system');--> statement-breakpoint
CREATE TYPE "detetive"."notebook_entry_type" AS ENUM('note', 'timeline', 'contradiction');--> statement-breakpoint
CREATE TABLE "detetive"."account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."cases" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"briefing" text NOT NULL,
	"scene_asset" text NOT NULL,
	"world_state" jsonb NOT NULL,
	"status" "detetive"."case_status" DEFAULT 'ready' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."dialogues" (
	"id" text PRIMARY KEY NOT NULL,
	"investigation_id" text NOT NULL,
	"suspect_id" text NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"revealed_fact_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."evidences" (
	"id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"category" "detetive"."evidence_category" NOT NULL,
	"decisive" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."investigations" (
	"id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"user_id" text,
	"status" "detetive"."investigation_status" DEFAULT 'active' NOT NULL,
	"discovered_evidence_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"unlocked_hotspot_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."notebook_entries" (
	"id" text PRIMARY KEY NOT NULL,
	"investigation_id" text NOT NULL,
	"type" "detetive"."notebook_entry_type" NOT NULL,
	"content" text NOT NULL,
	"related_entity_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"source" "detetive"."notebook_entry_source" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."results" (
	"theory_id" text PRIMARY KEY NOT NULL,
	"score" integer NOT NULL,
	"correct_fields" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"decisive_evidence_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"reconstruction" text NOT NULL,
	"classification" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."suspects" (
	"id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"name" text NOT NULL,
	"relationship" text NOT NULL,
	"alibi" text NOT NULL,
	"knowledge" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."theories" (
	"id" text PRIMARY KEY NOT NULL,
	"investigation_id" text NOT NULL,
	"suspect_id" text NOT NULL,
	"motive" text NOT NULL,
	"method" text NOT NULL,
	"crime_location" text NOT NULL,
	"evidence_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"explanation" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean NOT NULL,
	"image" text,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detetive"."verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "detetive"."account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "detetive"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."dialogues" ADD CONSTRAINT "dialogues_investigation_id_investigations_id_fk" FOREIGN KEY ("investigation_id") REFERENCES "detetive"."investigations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."dialogues" ADD CONSTRAINT "dialogues_suspect_id_suspects_id_fk" FOREIGN KEY ("suspect_id") REFERENCES "detetive"."suspects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."evidences" ADD CONSTRAINT "evidences_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "detetive"."cases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."investigations" ADD CONSTRAINT "investigations_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "detetive"."cases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."investigations" ADD CONSTRAINT "investigations_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "detetive"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."notebook_entries" ADD CONSTRAINT "notebook_entries_investigation_id_investigations_id_fk" FOREIGN KEY ("investigation_id") REFERENCES "detetive"."investigations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."results" ADD CONSTRAINT "results_theory_id_theories_id_fk" FOREIGN KEY ("theory_id") REFERENCES "detetive"."theories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "detetive"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."suspects" ADD CONSTRAINT "suspects_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "detetive"."cases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detetive"."theories" ADD CONSTRAINT "theories_investigation_id_investigations_id_fk" FOREIGN KEY ("investigation_id") REFERENCES "detetive"."investigations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "session_token_unique" ON "detetive"."session" USING btree ("token");--> statement-breakpoint
CREATE UNIQUE INDEX "user_email_unique" ON "detetive"."user" USING btree ("email");