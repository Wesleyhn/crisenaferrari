import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_fans_helmets" ADD VALUE 'rubino';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'rubino' BEFORE 'hamilton';
  ALTER TYPE "public"."enum_partners_helmet" ADD VALUE 'rubino';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   -- O valor sai das listas: antes, limpa quem usa (senão as conversões abaixo falham).
  DELETE FROM "fans_helmets" WHERE "value" = 'rubino';
  UPDATE "fans" SET "avatar" = NULL WHERE "avatar" = 'rubino';
  DELETE FROM "partner_claims" WHERE "partner_id" IN (SELECT "id" FROM "partners" WHERE "helmet" = 'rubino');
  DELETE FROM "partners" WHERE "helmet" = 'rubino';
  ALTER TABLE "fans_helmets" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_fans_helmets";
  CREATE TYPE "public"."enum_fans_helmets" AS ENUM('bahrein', 'monaco', 'fiorano', 'toro', 'acca', 'seta', 'brasiliano', 'cuore');
  ALTER TABLE "fans_helmets" ALTER COLUMN "value" SET DATA TYPE "public"."enum_fans_helmets" USING "value"::"public"."enum_fans_helmets";
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE text;
  DROP TYPE "public"."enum_fans_avatar";
  CREATE TYPE "public"."enum_fans_avatar" AS ENUM('rosso', 'giallo', 'nero', 'bianco', 'tricolore', 'verde', 'azzurro', 'carbonio', 'oro', 'bahrein', 'monaco', 'fiorano', 'toro', 'acca', 'seta', 'brasiliano', 'cuore', 'hamilton', 'leclerc', 'antonelli', 'russell', 'norris', 'piastri', 'verstappen', 'hadjar', 'lawson', 'lindblad', 'gasly', 'colapinto', 'bortoleto', 'hulkenberg', 'camara', 'bearman', 'sainz', 'albon', 'alonso', 'stroll', 'perez', 'bottas');
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE "public"."enum_fans_avatar" USING "avatar"::"public"."enum_fans_avatar";
  ALTER TABLE "partners" ALTER COLUMN "helmet" SET DATA TYPE text;
  DROP TYPE "public"."enum_partners_helmet";
  CREATE TYPE "public"."enum_partners_helmet" AS ENUM('toro', 'acca', 'seta', 'brasiliano', 'cuore');
  ALTER TABLE "partners" ALTER COLUMN "helmet" SET DATA TYPE "public"."enum_partners_helmet" USING "helmet"::"public"."enum_partners_helmet";`)
}
