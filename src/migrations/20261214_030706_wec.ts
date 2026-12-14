import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_posts_category" AS ENUM('f1', 'wec');
  CREATE TYPE "public"."enum__posts_v_version_category" AS ENUM('f1', 'wec');
  CREATE TYPE "public"."enum_wec_events_results_car_class" AS ENUM('hypercar', 'lmgt3');
  CREATE TYPE "public"."enum_wec_events_country" AS ENUM('Saudi Arabia', 'Australia', 'Austria', 'Azerbaijan', 'Bahrain', 'Belgium', 'Brazil', 'Canada', 'Qatar', 'China', 'UAE', 'Spain', 'USA', 'France', 'Netherlands', 'Hungary', 'Italy', 'Japan', 'Malaysia', 'Mexico', 'Monaco', 'Portugal', 'UK', 'Singapore');
  CREATE TYPE "public"."enum_wec_cars_car_class" AS ENUM('hypercar', 'lmgt3');
  CREATE TABLE "wec_events_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "wec_events_results" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"car_class" "enum_wec_events_results_car_class" DEFAULT 'hypercar' NOT NULL,
  	"position" numeric,
  	"car_id" integer,
  	"entrant" varchar,
  	"note" varchar
  );
  
  CREATE TABLE "wec_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"season" numeric NOT NULL,
  	"round" numeric NOT NULL,
  	"duration" varchar,
  	"name" varchar NOT NULL,
  	"circuit_name" varchar,
  	"locality" varchar,
  	"country" "enum_wec_events_country",
  	"race_start" timestamp(3) with time zone NOT NULL,
  	"slug" varchar,
  	"title" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "wec_cars_drivers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"nationality" varchar
  );
  
  CREATE TABLE "wec_cars" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"season" numeric NOT NULL,
  	"number" varchar NOT NULL,
  	"car_class" "enum_wec_cars_car_class" DEFAULT 'hypercar' NOT NULL,
  	"team" varchar NOT NULL,
  	"model" varchar NOT NULL,
  	"factory" boolean DEFAULT true,
  	"title" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "posts" ADD COLUMN "category" "enum_posts_category" DEFAULT 'f1';
  ALTER TABLE "posts_rels" ADD COLUMN "wec_events_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_category" "enum__posts_v_version_category" DEFAULT 'f1';
  ALTER TABLE "_posts_v_rels" ADD COLUMN "wec_events_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "wec_events_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "wec_cars_id" integer;
  ALTER TABLE "wec_events_sessions" ADD CONSTRAINT "wec_events_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wec_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wec_events_results" ADD CONSTRAINT "wec_events_results_car_id_wec_cars_id_fk" FOREIGN KEY ("car_id") REFERENCES "public"."wec_cars"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "wec_events_results" ADD CONSTRAINT "wec_events_results_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wec_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wec_cars_drivers" ADD CONSTRAINT "wec_cars_drivers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wec_cars"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "wec_events_sessions_order_idx" ON "wec_events_sessions" USING btree ("_order");
  CREATE INDEX "wec_events_sessions_parent_id_idx" ON "wec_events_sessions" USING btree ("_parent_id");
  CREATE INDEX "wec_events_results_order_idx" ON "wec_events_results" USING btree ("_order");
  CREATE INDEX "wec_events_results_parent_id_idx" ON "wec_events_results" USING btree ("_parent_id");
  CREATE INDEX "wec_events_results_car_idx" ON "wec_events_results" USING btree ("car_id");
  CREATE INDEX "wec_events_season_idx" ON "wec_events" USING btree ("season");
  CREATE INDEX "wec_events_race_start_idx" ON "wec_events" USING btree ("race_start");
  CREATE UNIQUE INDEX "wec_events_slug_idx" ON "wec_events" USING btree ("slug");
  CREATE INDEX "wec_events_updated_at_idx" ON "wec_events" USING btree ("updated_at");
  CREATE INDEX "wec_events_created_at_idx" ON "wec_events" USING btree ("created_at");
  CREATE INDEX "wec_cars_drivers_order_idx" ON "wec_cars_drivers" USING btree ("_order");
  CREATE INDEX "wec_cars_drivers_parent_id_idx" ON "wec_cars_drivers" USING btree ("_parent_id");
  CREATE INDEX "wec_cars_season_idx" ON "wec_cars" USING btree ("season");
  CREATE INDEX "wec_cars_updated_at_idx" ON "wec_cars" USING btree ("updated_at");
  CREATE INDEX "wec_cars_created_at_idx" ON "wec_cars" USING btree ("created_at");
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_wec_events_fk" FOREIGN KEY ("wec_events_id") REFERENCES "public"."wec_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_wec_events_fk" FOREIGN KEY ("wec_events_id") REFERENCES "public"."wec_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_wec_events_fk" FOREIGN KEY ("wec_events_id") REFERENCES "public"."wec_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_wec_cars_fk" FOREIGN KEY ("wec_cars_id") REFERENCES "public"."wec_cars"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_category_idx" ON "posts" USING btree ("category");
  CREATE INDEX "posts_rels_wec_events_id_idx" ON "posts_rels" USING btree ("wec_events_id");
  CREATE INDEX "_posts_v_version_version_category_idx" ON "_posts_v" USING btree ("version_category");
  CREATE INDEX "_posts_v_rels_wec_events_id_idx" ON "_posts_v_rels" USING btree ("wec_events_id");
  CREATE INDEX "payload_locked_documents_rels_wec_events_id_idx" ON "payload_locked_documents_rels" USING btree ("wec_events_id");
  CREATE INDEX "payload_locked_documents_rels_wec_cars_id_idx" ON "payload_locked_documents_rels" USING btree ("wec_cars_id");
  -- Mesma regra das outras tabelas: RLS ligado e sem políticas, então a chave pública
  -- da Supabase não lê nem grava nada aqui (o Payload conecta como "postgres").
  ALTER TABLE "wec_events" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "wec_events_sessions" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "wec_events_results" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "wec_cars" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "wec_cars_drivers" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "wec_events_sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wec_events_results" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wec_events" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wec_cars_drivers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wec_cars" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "wec_events_sessions" CASCADE;
  DROP TABLE "wec_events_results" CASCADE;
  DROP TABLE "wec_events" CASCADE;
  DROP TABLE "wec_cars_drivers" CASCADE;
  DROP TABLE "wec_cars" CASCADE;
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_wec_events_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_wec_events_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_wec_events_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_wec_cars_fk";
  
  DROP INDEX "posts_category_idx";
  DROP INDEX "posts_rels_wec_events_id_idx";
  DROP INDEX "_posts_v_version_version_category_idx";
  DROP INDEX "_posts_v_rels_wec_events_id_idx";
  DROP INDEX "payload_locked_documents_rels_wec_events_id_idx";
  DROP INDEX "payload_locked_documents_rels_wec_cars_id_idx";
  ALTER TABLE "posts" DROP COLUMN "category";
  ALTER TABLE "posts_rels" DROP COLUMN "wec_events_id";
  ALTER TABLE "_posts_v" DROP COLUMN "version_category";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "wec_events_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "wec_events_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "wec_cars_id";
  DROP TYPE "public"."enum_posts_category";
  DROP TYPE "public"."enum__posts_v_version_category";
  DROP TYPE "public"."enum_wec_events_results_car_class";
  DROP TYPE "public"."enum_wec_events_country";
  DROP TYPE "public"."enum_wec_cars_car_class";`)
}
