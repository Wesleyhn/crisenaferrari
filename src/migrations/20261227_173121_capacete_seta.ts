import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_fans_helmets" ADD VALUE 'seta';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'seta' BEFORE 'hamilton';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   -- O valor sai da lista: antes, limpa quem usa (senão a conversão abaixo falha).
  DELETE FROM "fans_helmets" WHERE "value" = 'seta';
  UPDATE "fans" SET "avatar" = NULL WHERE "avatar" = 'seta';
  ALTER TABLE "fans_helmets" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_fans_helmets";
  CREATE TYPE "public"."enum_fans_helmets" AS ENUM('bahrein', 'monaco', 'fiorano', 'toro', 'acca');
  ALTER TABLE "fans_helmets" ALTER COLUMN "value" SET DATA TYPE "public"."enum_fans_helmets" USING "value"::"public"."enum_fans_helmets";
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE text;
  DROP TYPE "public"."enum_fans_avatar";
  CREATE TYPE "public"."enum_fans_avatar" AS ENUM('rosso', 'giallo', 'nero', 'bianco', 'tricolore', 'verde', 'azzurro', 'carbonio', 'oro', 'bahrein', 'monaco', 'fiorano', 'toro', 'acca', 'hamilton', 'leclerc', 'antonelli', 'russell', 'norris', 'piastri', 'verstappen', 'hadjar', 'lawson', 'lindblad', 'gasly', 'colapinto', 'bortoleto', 'hulkenberg', 'camara', 'bearman', 'sainz', 'albon', 'alonso', 'stroll', 'perez', 'bottas');
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE "public"."enum_fans_avatar" USING "avatar"::"public"."enum_fans_avatar";`)
}
