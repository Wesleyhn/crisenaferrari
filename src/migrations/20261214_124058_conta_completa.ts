import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_fans_wec_car" AS ENUM('50', '51', '83');
  CREATE TYPE "public"."enum_fans_avatar" AS ENUM('rosso', 'giallo', 'nero', 'bianco', 'tricolore', 'verde', 'azzurro', 'carbonio');
  CREATE TYPE "public"."enum_fans_newsletter_topic" AS ENUM('all', 'f1', 'wec');
  CREATE TABLE "fans_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"drivers_id" integer
  );
  
  ALTER TABLE "fans" ADD COLUMN "wec_car" "enum_fans_wec_car";
  ALTER TABLE "fans" ADD COLUMN "avatar" "enum_fans_avatar";
  ALTER TABLE "fans" ADD COLUMN "fan_since" numeric;
  ALTER TABLE "fans" ADD COLUMN "newsletter_topic" "enum_fans_newsletter_topic" DEFAULT 'all';
  ALTER TABLE "fans_rels" ADD CONSTRAINT "fans_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."fans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fans_rels" ADD CONSTRAINT "fans_rels_drivers_fk" FOREIGN KEY ("drivers_id") REFERENCES "public"."drivers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "fans_rels_order_idx" ON "fans_rels" USING btree ("order");
  CREATE INDEX "fans_rels_parent_idx" ON "fans_rels" USING btree ("parent_id");
  CREATE INDEX "fans_rels_path_idx" ON "fans_rels" USING btree ("path");
  CREATE INDEX "fans_rels_drivers_id_idx" ON "fans_rels" USING btree ("drivers_id");
  -- Igual às outras tabelas: ninguém lê pela API pública do Supabase, só o servidor do site.
  ALTER TABLE "fans_rels" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "fans_rels" CASCADE;
  ALTER TABLE "fans" DROP COLUMN "wec_car";
  ALTER TABLE "fans" DROP COLUMN "avatar";
  ALTER TABLE "fans" DROP COLUMN "fan_since";
  ALTER TABLE "fans" DROP COLUMN "newsletter_topic";
  DROP TYPE "public"."enum_fans_wec_car";
  DROP TYPE "public"."enum_fans_avatar";
  DROP TYPE "public"."enum_fans_newsletter_topic";`)
}
