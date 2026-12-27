import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'oro';
  ALTER TABLE "fans" ADD COLUMN "founder_number" numeric;
  ALTER TABLE "fans" ADD COLUMN "founder_public_at" timestamp(3) with time zone;
  CREATE UNIQUE INDEX "fans_founder_number_idx" ON "fans" USING btree ("founder_number");

  -- Quem já tem conta recebe o número pela ordem de chegada (só os 100 primeiros).
  UPDATE "fans" SET "founder_number" = "ordem"."n"
  FROM (SELECT "id", row_number() OVER (ORDER BY "created_at", "id") AS "n" FROM "fans") AS "ordem"
  WHERE "fans"."id" = "ordem"."id" AND "ordem"."n" <= 100;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE text;
  UPDATE "fans" SET "avatar" = NULL WHERE "avatar" = 'oro';
  DROP TYPE "public"."enum_fans_avatar";
  CREATE TYPE "public"."enum_fans_avatar" AS ENUM('rosso', 'giallo', 'nero', 'bianco', 'tricolore', 'verde', 'azzurro', 'carbonio');
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE "public"."enum_fans_avatar" USING "avatar"::"public"."enum_fans_avatar";
  DROP INDEX "fans_founder_number_idx";
  ALTER TABLE "fans" DROP COLUMN "founder_number";
  ALTER TABLE "fans" DROP COLUMN "founder_public_at";`)
}
