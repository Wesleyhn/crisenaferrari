import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'hamilton';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'leclerc';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'antonelli';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'russell';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'norris';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'piastri';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'verstappen';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'hadjar';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'lawson';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'lindblad';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'gasly';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'colapinto';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'bortoleto';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'hulkenberg';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'camara';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'bearman';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'sainz';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'albon';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'alonso';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'stroll';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'perez';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'bottas';
  ALTER TABLE "fans" ADD COLUMN "driver_changed_at" timestamp(3) with time zone;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE text;
  UPDATE "fans" SET "avatar" = NULL WHERE "avatar" IN ('hamilton', 'leclerc', 'antonelli', 'russell', 'norris', 'piastri', 'verstappen', 'hadjar', 'lawson', 'lindblad', 'gasly', 'colapinto', 'bortoleto', 'hulkenberg', 'camara', 'bearman', 'sainz', 'albon', 'alonso', 'stroll', 'perez', 'bottas');
  DROP TYPE "public"."enum_fans_avatar";
  CREATE TYPE "public"."enum_fans_avatar" AS ENUM('rosso', 'giallo', 'nero', 'bianco', 'tricolore', 'verde', 'azzurro', 'carbonio', 'oro', 'bahrein', 'monaco');
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE "public"."enum_fans_avatar" USING "avatar"::"public"."enum_fans_avatar";
  ALTER TABLE "fans" DROP COLUMN "driver_changed_at";`)
}
