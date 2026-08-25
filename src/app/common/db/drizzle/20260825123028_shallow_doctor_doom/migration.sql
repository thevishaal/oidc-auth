CREATE TABLE "refresh_token" (
	"token_hash" varchar(255) PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"client_id" uuid,
	"is_self" boolean DEFAULT false NOT NULL,
	"revoked_at" timestamp,
	"granted_type_support" varchar(30) NOT NULL,
	"scopes" text[],
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "refresh_token" ADD CONSTRAINT "refresh_token_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "refresh_token" ADD CONSTRAINT "refresh_token_client_id_clients_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE CASCADE;