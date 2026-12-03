ALTER TABLE "auth_users" ADD COLUMN "username" text;--> statement-breakpoint
ALTER TABLE "auth_users" ADD COLUMN "display_username" text;--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "auth_user_id" text;--> statement-breakpoint
ALTER TABLE "clients" ADD CONSTRAINT "clients_auth_user_id_auth_users_id_fk" FOREIGN KEY ("auth_user_id") REFERENCES "public"."auth_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "auth_users_username_unique" ON "auth_users" USING btree ("username") WHERE "auth_users"."username" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "clients_organization_auth_user_unique" ON "clients" USING btree ("organization_id","auth_user_id") WHERE "clients"."auth_user_id" is not null;