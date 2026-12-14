import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_wec_events_results_source" AS ENUM('openwec', 'manual');
  ALTER TABLE "wec_events" ADD COLUMN "results_source" "enum_wec_events_results_source";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "wec_events" DROP COLUMN "results_source";
  DROP TYPE "public"."enum_wec_events_results_source";`)
}
