CREATE TABLE "detetive"."api_rate_limits" (
	"scope" text NOT NULL,
	"subject_hash" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"request_count" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "api_rate_limits_scope_subject_hash_window_start_pk" PRIMARY KEY("scope","subject_hash","window_start"),
	CONSTRAINT "api_rate_limit_count_check" CHECK ("detetive"."api_rate_limits"."request_count" > 0)
);
--> statement-breakpoint
CREATE TABLE "detetive"."case_generation_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"response" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "case_generation_request_status_check" CHECK ("detetive"."case_generation_requests"."status" in ('processing', 'completed', 'failed'))
);
--> statement-breakpoint
CREATE INDEX "api_rate_limits_expires_at_idx" ON "detetive"."api_rate_limits" USING btree ("expires_at");