import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_partners_helmet" AS ENUM('toro');
  ALTER TYPE "public"."enum_fans_helmets" ADD VALUE 'toro';
  ALTER TYPE "public"."enum_fans_avatar" ADD VALUE 'toro' BEFORE 'hamilton';
  CREATE TABLE "partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"helmet" "enum_partners_helmet" NOT NULL,
  	"handle" varchar,
  	"ends_at" timestamp(3) with time zone NOT NULL,
  	"active" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "partner_claims" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"partner_id" integer NOT NULL,
  	"fan_id" integer NOT NULL,
  	"new_account" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "partners_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "partner_claims_id" integer;
  ALTER TABLE "partner_claims" ADD CONSTRAINT "partner_claims_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partner_claims" ADD CONSTRAINT "partner_claims_fan_id_fans_id_fk" FOREIGN KEY ("fan_id") REFERENCES "public"."fans"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "partners_slug_idx" ON "partners" USING btree ("slug");
  CREATE INDEX "partners_updated_at_idx" ON "partners" USING btree ("updated_at");
  CREATE INDEX "partners_created_at_idx" ON "partners" USING btree ("created_at");
  CREATE INDEX "partner_claims_partner_idx" ON "partner_claims" USING btree ("partner_id");
  CREATE INDEX "partner_claims_fan_idx" ON "partner_claims" USING btree ("fan_id");
  CREATE INDEX "partner_claims_updated_at_idx" ON "partner_claims" USING btree ("updated_at");
  CREATE INDEX "partner_claims_created_at_idx" ON "partner_claims" USING btree ("created_at");
  CREATE UNIQUE INDEX "partner_fan_idx" ON "partner_claims" USING btree ("partner_id","fan_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partner_claims_fk" FOREIGN KEY ("partner_claims_id") REFERENCES "public"."partner_claims"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("partners_id");
  CREATE INDEX "payload_locked_documents_rels_partner_claims_id_idx" ON "payload_locked_documents_rels" USING btree ("partner_claims_id");

  -- Tabelas novas: fecha a API pública do Supabase (só o site, no servidor, lê e grava).
  ALTER TABLE "partners" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "partner_claims" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "partners" CASCADE;
  DROP TABLE "partner_claims" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_partners_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_partner_claims_fk";
  
  -- O capacete deixa de existir: sai de quem ganhou e de quem está usando.
  DELETE FROM "fans_helmets" WHERE "value" = 'toro';
  UPDATE "fans" SET "avatar" = NULL WHERE "avatar" = 'toro';
  ALTER TABLE "fans_helmets" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_fans_helmets";
  CREATE TYPE "public"."enum_fans_helmets" AS ENUM('bahrein', 'monaco', 'fiorano');
  ALTER TABLE "fans_helmets" ALTER COLUMN "value" SET DATA TYPE "public"."enum_fans_helmets" USING "value"::"public"."enum_fans_helmets";
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE text;
  DROP TYPE "public"."enum_fans_avatar";
  CREATE TYPE "public"."enum_fans_avatar" AS ENUM('rosso', 'giallo', 'nero', 'bianco', 'tricolore', 'verde', 'azzurro', 'carbonio', 'oro', 'bahrein', 'monaco', 'fiorano', 'hamilton', 'leclerc', 'antonelli', 'russell', 'norris', 'piastri', 'verstappen', 'hadjar', 'lawson', 'lindblad', 'gasly', 'colapinto', 'bortoleto', 'hulkenberg', 'camara', 'bearman', 'sainz', 'albon', 'alonso', 'stroll', 'perez', 'bottas');
  ALTER TABLE "fans" ALTER COLUMN "avatar" SET DATA TYPE "public"."enum_fans_avatar" USING "avatar"::"public"."enum_fans_avatar";
  DROP INDEX "payload_locked_documents_rels_partners_id_idx";
  DROP INDEX "payload_locked_documents_rels_partner_claims_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "partners_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "partner_claims_id";
  DROP TYPE "public"."enum_partners_helmet";`)
}
