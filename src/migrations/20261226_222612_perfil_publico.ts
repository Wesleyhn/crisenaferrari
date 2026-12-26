import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fans" ADD COLUMN "public_profile_at" timestamp(3) with time zone;
  ALTER TABLE "fans" ADD COLUMN "handle" varchar;
  CREATE UNIQUE INDEX "fans_handle_idx" ON "fans" USING btree ("handle");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "fans_handle_idx";
  ALTER TABLE "fans" DROP COLUMN "public_profile_at";
  ALTER TABLE "fans" DROP COLUMN "handle";`)
}
