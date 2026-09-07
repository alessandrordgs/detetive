ALTER TABLE "detetive"."dialogues" ADD COLUMN "presented_evidence_ids" text[] DEFAULT ARRAY[]::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "detetive"."dialogues" ADD COLUMN "confronted_dialogue_id" text;--> statement-breakpoint
ALTER TABLE "detetive"."dialogues" ADD COLUMN "response_style" text;