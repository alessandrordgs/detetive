DROP INDEX "detetive"."account_issuer_account_id_unique";--> statement-breakpoint
ALTER TABLE "detetive"."account" ALTER COLUMN "issuer" DROP NOT NULL;