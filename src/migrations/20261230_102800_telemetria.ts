import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "telemetry_laps" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"api_id" varchar NOT NULL,
  	"race_id" integer NOT NULL,
  	"driver_id" integer NOT NULL,
  	"team_name" varchar,
  	"position" numeric,
  	"phase" numeric,
  	"lap_time" numeric NOT NULL,
  	"sector1" numeric NOT NULL,
  	"sector2" numeric NOT NULL,
  	"sector3" numeric NOT NULL,
  	"trace" jsonb NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "telemetry_laps_id" integer;
  ALTER TABLE "telemetry_laps" ADD CONSTRAINT "telemetry_laps_race_id_races_id_fk" FOREIGN KEY ("race_id") REFERENCES "public"."races"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "telemetry_laps" ADD CONSTRAINT "telemetry_laps_driver_id_drivers_id_fk" FOREIGN KEY ("driver_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "telemetry_laps_api_id_idx" ON "telemetry_laps" USING btree ("api_id");
  CREATE INDEX "telemetry_laps_race_idx" ON "telemetry_laps" USING btree ("race_id");
  CREATE INDEX "telemetry_laps_driver_idx" ON "telemetry_laps" USING btree ("driver_id");
  CREATE INDEX "telemetry_laps_updated_at_idx" ON "telemetry_laps" USING btree ("updated_at");
  CREATE INDEX "telemetry_laps_created_at_idx" ON "telemetry_laps" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_telemetry_laps_fk" FOREIGN KEY ("telemetry_laps_id") REFERENCES "public"."telemetry_laps"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_telemetry_laps_id_idx" ON "payload_locked_documents_rels" USING btree ("telemetry_laps_id");

  -- Tabela nova: fecha a API pública do Supabase (só o site, no servidor, lê e grava).
  ALTER TABLE "telemetry_laps" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "telemetry_laps" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_telemetry_laps_fk";
  
  DROP INDEX "payload_locked_documents_rels_telemetry_laps_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "telemetry_laps_id";`)
}
