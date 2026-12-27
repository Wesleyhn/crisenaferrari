import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_partners_helmet" ADD VALUE 'seta';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   -- O valor sai da lista: antes, limpa quem usa (senão a conversão abaixo falha).
  DELETE FROM "partner_claims" WHERE "partner_id" IN (SELECT "id" FROM "partners" WHERE "helmet" = 'seta');
  DELETE FROM "partners" WHERE "helmet" = 'seta';
  ALTER TABLE "partners" ALTER COLUMN "helmet" SET DATA TYPE text;
  DROP TYPE "public"."enum_partners_helmet";
  CREATE TYPE "public"."enum_partners_helmet" AS ENUM('toro', 'acca');
  ALTER TABLE "partners" ALTER COLUMN "helmet" SET DATA TYPE "public"."enum_partners_helmet" USING "helmet"::"public"."enum_partners_helmet";`)
}
