import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "predictions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"fan_id" integer NOT NULL,
  	"race_id" integer NOT NULL,
  	"first_id" integer NOT NULL,
  	"second_id" integer NOT NULL,
  	"third_id" integer NOT NULL,
  	"pole_id" integer NOT NULL,
  	"ferrari_best" numeric NOT NULL,
  	"ferrari_other" numeric NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "predictions_id" integer;
  ALTER TABLE "predictions" ADD CONSTRAINT "predictions_fan_id_fans_id_fk" FOREIGN KEY ("fan_id") REFERENCES "public"."fans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "predictions" ADD CONSTRAINT "predictions_race_id_races_id_fk" FOREIGN KEY ("race_id") REFERENCES "public"."races"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "predictions" ADD CONSTRAINT "predictions_first_id_drivers_id_fk" FOREIGN KEY ("first_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "predictions" ADD CONSTRAINT "predictions_second_id_drivers_id_fk" FOREIGN KEY ("second_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "predictions" ADD CONSTRAINT "predictions_third_id_drivers_id_fk" FOREIGN KEY ("third_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "predictions" ADD CONSTRAINT "predictions_pole_id_drivers_id_fk" FOREIGN KEY ("pole_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "predictions_fan_idx" ON "predictions" USING btree ("fan_id");
  CREATE INDEX "predictions_race_idx" ON "predictions" USING btree ("race_id");
  CREATE INDEX "predictions_first_idx" ON "predictions" USING btree ("first_id");
  CREATE INDEX "predictions_second_idx" ON "predictions" USING btree ("second_id");
  CREATE INDEX "predictions_third_idx" ON "predictions" USING btree ("third_id");
  CREATE INDEX "predictions_pole_idx" ON "predictions" USING btree ("pole_id");
  CREATE INDEX "predictions_updated_at_idx" ON "predictions" USING btree ("updated_at");
  CREATE INDEX "predictions_created_at_idx" ON "predictions" USING btree ("created_at");
  CREATE UNIQUE INDEX "fan_race_idx" ON "predictions" USING btree ("fan_id","race_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_predictions_fk" FOREIGN KEY ("predictions_id") REFERENCES "public"."predictions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_predictions_id_idx" ON "payload_locked_documents_rels" USING btree ("predictions_id");
  -- Igual às outras tabelas: ninguém lê pela API pública do Supabase, só o servidor do site.
  ALTER TABLE "predictions" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "predictions" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "predictions" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_predictions_fk";
  
  DROP INDEX "payload_locked_documents_rels_predictions_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "predictions_id";`)
}
