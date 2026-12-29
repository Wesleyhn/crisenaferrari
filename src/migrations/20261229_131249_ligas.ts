import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "leagues" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"code" varchar NOT NULL,
  	"owner_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "league_members" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"league_id" integer NOT NULL,
  	"fan_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "fans" ADD COLUMN "subscriber_until" timestamp(3) with time zone;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "leagues_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "league_members_id" integer;
  ALTER TABLE "leagues" ADD CONSTRAINT "leagues_owner_id_fans_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."fans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "league_members" ADD CONSTRAINT "league_members_league_id_leagues_id_fk" FOREIGN KEY ("league_id") REFERENCES "public"."leagues"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "league_members" ADD CONSTRAINT "league_members_fan_id_fans_id_fk" FOREIGN KEY ("fan_id") REFERENCES "public"."fans"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "leagues_code_idx" ON "leagues" USING btree ("code");
  CREATE INDEX "leagues_owner_idx" ON "leagues" USING btree ("owner_id");
  CREATE INDEX "leagues_updated_at_idx" ON "leagues" USING btree ("updated_at");
  CREATE INDEX "leagues_created_at_idx" ON "leagues" USING btree ("created_at");
  CREATE INDEX "league_members_league_idx" ON "league_members" USING btree ("league_id");
  CREATE INDEX "league_members_fan_idx" ON "league_members" USING btree ("fan_id");
  CREATE INDEX "league_members_updated_at_idx" ON "league_members" USING btree ("updated_at");
  CREATE INDEX "league_members_created_at_idx" ON "league_members" USING btree ("created_at");
  CREATE UNIQUE INDEX "league_fan_idx" ON "league_members" USING btree ("league_id","fan_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leagues_fk" FOREIGN KEY ("leagues_id") REFERENCES "public"."leagues"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_league_members_fk" FOREIGN KEY ("league_members_id") REFERENCES "public"."league_members"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_leagues_id_idx" ON "payload_locked_documents_rels" USING btree ("leagues_id");
  CREATE INDEX "payload_locked_documents_rels_league_members_id_idx" ON "payload_locked_documents_rels" USING btree ("league_members_id");

  -- Tabelas novas: fecha a API pública do Supabase (só o site, no servidor, lê e grava).
  ALTER TABLE "leagues" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "league_members" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "leagues" CASCADE;
  DROP TABLE "league_members" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_leagues_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_league_members_fk";
  
  DROP INDEX "payload_locked_documents_rels_leagues_id_idx";
  DROP INDEX "payload_locked_documents_rels_league_members_id_idx";
  ALTER TABLE "fans" DROP COLUMN "subscriber_until";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "leagues_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "league_members_id";`)
}
