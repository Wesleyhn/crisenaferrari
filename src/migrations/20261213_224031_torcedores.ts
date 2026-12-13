import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "fans" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"auth_id" varchar NOT NULL,
  	"display_name" varchar NOT NULL,
  	"favorite_driver_id" integer,
  	"blocked" boolean DEFAULT false,
  	"terms_accepted_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "fans_id" integer;
  ALTER TABLE "fans" ADD CONSTRAINT "fans_favorite_driver_id_drivers_id_fk" FOREIGN KEY ("favorite_driver_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "fans_auth_id_idx" ON "fans" USING btree ("auth_id");
  CREATE INDEX "fans_favorite_driver_idx" ON "fans" USING btree ("favorite_driver_id");
  CREATE INDEX "fans_updated_at_idx" ON "fans" USING btree ("updated_at");
  CREATE INDEX "fans_created_at_idx" ON "fans" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_fans_fk" FOREIGN KEY ("fans_id") REFERENCES "public"."fans"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_fans_id_idx" ON "payload_locked_documents_rels" USING btree ("fans_id");

  -- Sem políticas: com RLS ligado, a chave pública do Supabase (que agora vai para o
  -- navegador, por causa do login) não lê nem grava nada aqui. Só o Payload, que
  -- conecta como "postgres", acessa a tabela.
  ALTER TABLE "fans" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fans" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "fans" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_fans_fk";
  
  DROP INDEX "payload_locked_documents_rels_fans_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "fans_id";`)
}
