import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_fans_helmets" ADD VALUE 'fiorano';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'fiorano' BEFORE 'hamilton';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "fans_helmets" WHERE "value" = 'fiorano';
  UPDATE "fans" SET "avatar" = NULL WHERE "avatar" = 'fiorano';
  ALTER TABLE "fans_helmets" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_fans_helmets";
  CREATE TYPE "public"."enum_fans_helmets" AS ENUM('bahrein', 'monaco');
  ALTER TABLE "fans_helmets" ALTER COLUMN "value" SET DATA TYPE "public"."enum_fans_helmets" USING "value"::"public"."enum_fans_helmets";
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE text;
  DROP TYPE "public"."enum_fans_avatar";
  CREATE TYPE "public"."enum_fans_avatar" AS ENUM('rosso', 'giallo', 'nero', 'bianco', 'tricolore', 'verde', 'azzurro', 'carbonio', 'oro', 'bahrein', 'monaco', 'hamilton', 'leclerc', 'antonelli', 'russell', 'norris', 'piastri', 'verstappen', 'hadjar', 'lawson', 'lindblad', 'gasly', 'colapinto', 'bortoleto', 'hulkenberg', 'camara', 'bearman', 'sainz', 'albon', 'alonso', 'stroll', 'perez', 'bottas');
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE "public"."enum_fans_avatar" USING "avatar"::"public"."enum_fans_avatar";`)
}
