import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "race_paces" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"api_id" varchar NOT NULL,
  	"race_id" integer NOT NULL,
  	"driver_id" integer NOT NULL,
  	"team_name" varchar,
  	"position" numeric,
  	"status" varchar,
  	"laps" jsonb NOT NULL,
  	"best_lap" numeric,
  	"best_lap_number" numeric,
  	"trace" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "race_paces_id" integer;
  ALTER TABLE "race_paces" ADD CONSTRAINT "race_paces_race_id_races_id_fk" FOREIGN KEY ("race_id") REFERENCES "public"."races"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "race_paces" ADD CONSTRAINT "race_paces_driver_id_drivers_id_fk" FOREIGN KEY ("driver_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "race_paces_api_id_idx" ON "race_paces" USING btree ("api_id");
  CREATE INDEX "race_paces_race_idx" ON "race_paces" USING btree ("race_id");
  CREATE INDEX "race_paces_driver_idx" ON "race_paces" USING btree ("driver_id");
  CREATE INDEX "race_paces_updated_at_idx" ON "race_paces" USING btree ("updated_at");
  CREATE INDEX "race_paces_created_at_idx" ON "race_paces" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_race_paces_fk" FOREIGN KEY ("race_paces_id") REFERENCES "public"."race_paces"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_race_paces_id_idx" ON "payload_locked_documents_rels" USING btree ("race_paces_id");

  -- Tabela nova: fecha a API pública do Supabase (só o site, no servidor, lê e grava).
  ALTER TABLE "race_paces" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "race_paces" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_race_paces_fk";
  
  DROP INDEX "payload_locked_documents_rels_race_paces_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "race_paces_id";`)
}
