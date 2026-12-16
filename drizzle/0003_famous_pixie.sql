ALTER TABLE "organizations" ADD COLUMN "primary_color" text DEFAULT '263 90% 66%' NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "secondary_color" text DEFAULT '224 12% 15%' NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "accent_color" text DEFAULT '224 12% 18%' NOT NULL;