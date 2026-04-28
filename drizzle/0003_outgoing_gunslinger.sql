ALTER TABLE "discovered_urls" ALTER COLUMN "query_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "discovered_urls" ADD COLUMN "query" text DEFAULT '' NOT NULL;