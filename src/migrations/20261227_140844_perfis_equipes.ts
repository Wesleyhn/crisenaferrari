import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "teams_x_pages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"handle" varchar NOT NULL,
  	"note" varchar
  );
  
  ALTER TABLE "teams_x_pages" ADD CONSTRAINT "teams_x_pages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "teams_x_pages_order_idx" ON "teams_x_pages" USING btree ("_order");
  CREATE INDEX "teams_x_pages_parent_id_idx" ON "teams_x_pages" USING btree ("_parent_id");

  -- Tabela nova: fecha a API pública do Supabase (só o site, no servidor, lê e grava).
  ALTER TABLE "teams_x_pages" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "teams_x_pages" CASCADE;`)
}
