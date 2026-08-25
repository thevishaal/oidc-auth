CREATE TABLE "authorization_table" (
	"id" serial PRIMARY KEY,
	"code_hash" varchar(100),
	"user_id" uuid NOT NULL,
	"client_id" uuid NOT NULL,
	"redirect_uri" text NOT NULL,
	"scopes" text[] NOT NULL,
	"nonce" varchar(255),
	"code_challenge" varchar(255) NOT NULL,
	"code_challenge_method" varchar(5) DEFAULT 'S256' NOT NULL,
	"used_at" timestamp,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "authorization_table" ADD CONSTRAINT "authorization_table_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "authorization_table" ADD CONSTRAINT "authorization_table_client_id_clients_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE CASCADE;