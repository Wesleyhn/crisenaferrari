import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_fans_helmets" AS ENUM('bahrein', 'monaco');
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'bahrein';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'monaco';
  CREATE TABLE "fans_helmets" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_fans_helmets",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "fans_helmets" ADD CONSTRAINT "fans_helmets_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."fans"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "fans_helmets_order_idx" ON "fans_helmets" USING btree ("order");
  CREATE INDEX "fans_helmets_parent_idx" ON "fans_helmets" USING btree ("parent_id");

  -- Tabela nova: fecha a API pública do Supabase (só o site, no servidor, lê e grava).
  ALTER TABLE "fans_helmets" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "fans_helmets" CASCADE;
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE text;
  UPDATE "fans" SET "avatar" = NULL WHERE "avatar" IN ('bahrein', 'monaco');
  DROP TYPE "public"."enum_fans_avatar";
  CREATE TYPE "public"."enum_fans_avatar" AS ENUM('rosso', 'giallo', 'nero', 'bianco', 'tricolore', 'verde', 'azzurro', 'carbonio', 'oro');
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE "public"."enum_fans_avatar" USING "avatar"::"public"."enum_fans_avatar";
  DROP TYPE "public"."enum_fans_helmets";`)
}
