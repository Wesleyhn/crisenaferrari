import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fans" ADD COLUMN "favorite_team_id" integer;
  ALTER TABLE "fans" ADD CONSTRAINT "fans_favorite_team_id_teams_id_fk" FOREIGN KEY ("favorite_team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "fans_favorite_team_idx" ON "fans" USING btree ("favorite_team_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fans" DROP CONSTRAINT "fans_favorite_team_id_teams_id_fk";
  
  DROP INDEX "fans_favorite_team_idx";
  ALTER TABLE "fans" DROP COLUMN "favorite_team_id";`)
}
