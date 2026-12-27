import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_wec_events_country" ADD VALUE 'Turkey';
  CREATE TABLE "drivers_x_pages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"handle" varchar NOT NULL,
  	"note" varchar
  );
  
  ALTER TABLE "drivers_x_pages" ADD CONSTRAINT "drivers_x_pages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."drivers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "drivers_x_pages_order_idx" ON "drivers_x_pages" USING btree ("_order");
  CREATE INDEX "drivers_x_pages_parent_id_idx" ON "drivers_x_pages" USING btree ("_parent_id");
  ALTER TABLE "drivers_x_pages" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "drivers_x_pages" CASCADE;
  ALTER TABLE "wec_events" ALTER COLUMN "country" SET DATA TYPE text;
  DROP TYPE "public"."enum_wec_events_country";
  CREATE TYPE "public"."enum_wec_events_country" AS ENUM('Saudi Arabia', 'Australia', 'Austria', 'Azerbaijan', 'Bahrain', 'Belgium', 'Brazil', 'Canada', 'Qatar', 'China', 'UAE', 'Spain', 'USA', 'France', 'Netherlands', 'Hungary', 'Italy', 'Japan', 'Malaysia', 'Mexico', 'Monaco', 'Portugal', 'UK', 'Singapore');
  ALTER TABLE "wec_events" ALTER COLUMN "country" SET DATA TYPE "public"."enum_wec_events_country" USING "country"::"public"."enum_wec_events_country";`)
}
