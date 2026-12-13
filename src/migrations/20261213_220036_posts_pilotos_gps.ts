import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts_rels" ADD COLUMN "drivers_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "races_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "drivers_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "races_id" integer;
  ALTER TABLE "races" ADD COLUMN "title" varchar;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_drivers_fk" FOREIGN KEY ("drivers_id") REFERENCES "public"."drivers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_races_fk" FOREIGN KEY ("races_id") REFERENCES "public"."races"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_drivers_fk" FOREIGN KEY ("drivers_id") REFERENCES "public"."drivers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_races_fk" FOREIGN KEY ("races_id") REFERENCES "public"."races"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_rels_drivers_id_idx" ON "posts_rels" USING btree ("drivers_id");
  CREATE INDEX "posts_rels_races_id_idx" ON "posts_rels" USING btree ("races_id");
  CREATE INDEX "_posts_v_rels_drivers_id_idx" ON "_posts_v_rels" USING btree ("drivers_id");
  CREATE INDEX "_posts_v_rels_races_id_idx" ON "_posts_v_rels" USING btree ("races_id");

  -- Preenche o título ("GP do Brasil 2026") dos GPs que já estavam no banco.
  UPDATE "races" SET "title" = "name" || ' ' || "season";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_drivers_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_races_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_drivers_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_races_fk";
  
  DROP INDEX "posts_rels_drivers_id_idx";
  DROP INDEX "posts_rels_races_id_idx";
  DROP INDEX "_posts_v_rels_drivers_id_idx";
  DROP INDEX "_posts_v_rels_races_id_idx";
  ALTER TABLE "posts_rels" DROP COLUMN "drivers_id";
  ALTER TABLE "posts_rels" DROP COLUMN "races_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "drivers_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "races_id";
  ALTER TABLE "races" DROP COLUMN "title";`)
}
