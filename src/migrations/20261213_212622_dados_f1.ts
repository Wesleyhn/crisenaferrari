import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_results_type" AS ENUM('race', 'sprint');
  CREATE TABLE "races" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"api_id" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"season" numeric NOT NULL,
  	"round" numeric NOT NULL,
  	"name" varchar NOT NULL,
  	"api_name" varchar,
  	"circuit_name" varchar,
  	"locality" varchar,
  	"country" varchar,
  	"has_sprint" boolean DEFAULT false,
  	"race_start" timestamp(3) with time zone NOT NULL,
  	"sessions_fp1" timestamp(3) with time zone,
  	"sessions_fp2" timestamp(3) with time zone,
  	"sessions_fp3" timestamp(3) with time zone,
  	"sessions_sprint_qualifying" timestamp(3) with time zone,
  	"sessions_sprint" timestamp(3) with time zone,
  	"sessions_qualifying" timestamp(3) with time zone,
  	"results_synced_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "results" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"api_id" varchar NOT NULL,
  	"race_id" integer NOT NULL,
  	"driver_id" integer NOT NULL,
  	"team_id" integer NOT NULL,
  	"type" "enum_results_type" NOT NULL,
  	"position" numeric,
  	"position_text" varchar,
  	"points" numeric DEFAULT 0 NOT NULL,
  	"grid" numeric,
  	"laps" numeric,
  	"status" varchar,
  	"time" varchar,
  	"fastest_lap_rank" numeric,
  	"fastest_lap_time" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "drivers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"api_id" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"full_name" varchar NOT NULL,
  	"first_name" varchar NOT NULL,
  	"last_name" varchar NOT NULL,
  	"code" varchar,
  	"number" numeric,
  	"nationality" varchar,
  	"date_of_birth" timestamp(3) with time zone,
  	"team_id" integer,
  	"headshot_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "teams" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"api_id" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"nationality" varchar,
  	"color" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "driver_standings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"api_id" varchar NOT NULL,
  	"season" numeric NOT NULL,
  	"after_round" numeric NOT NULL,
  	"position" numeric NOT NULL,
  	"points" numeric NOT NULL,
  	"wins" numeric DEFAULT 0 NOT NULL,
  	"driver_id" integer NOT NULL,
  	"team_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "team_standings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"api_id" varchar NOT NULL,
  	"season" numeric NOT NULL,
  	"after_round" numeric NOT NULL,
  	"position" numeric NOT NULL,
  	"points" numeric NOT NULL,
  	"wins" numeric DEFAULT 0 NOT NULL,
  	"team_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "races_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "results_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "drivers_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "teams_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "driver_standings_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "team_standings_id" integer;
  ALTER TABLE "results" ADD CONSTRAINT "results_race_id_races_id_fk" FOREIGN KEY ("race_id") REFERENCES "public"."races"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "results" ADD CONSTRAINT "results_driver_id_drivers_id_fk" FOREIGN KEY ("driver_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "results" ADD CONSTRAINT "results_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "drivers" ADD CONSTRAINT "drivers_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "driver_standings" ADD CONSTRAINT "driver_standings_driver_id_drivers_id_fk" FOREIGN KEY ("driver_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "driver_standings" ADD CONSTRAINT "driver_standings_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_standings" ADD CONSTRAINT "team_standings_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "races_api_id_idx" ON "races" USING btree ("api_id");
  CREATE UNIQUE INDEX "races_slug_idx" ON "races" USING btree ("slug");
  CREATE INDEX "races_season_idx" ON "races" USING btree ("season");
  CREATE INDEX "races_race_start_idx" ON "races" USING btree ("race_start");
  CREATE INDEX "races_updated_at_idx" ON "races" USING btree ("updated_at");
  CREATE INDEX "races_created_at_idx" ON "races" USING btree ("created_at");
  CREATE UNIQUE INDEX "results_api_id_idx" ON "results" USING btree ("api_id");
  CREATE INDEX "results_race_idx" ON "results" USING btree ("race_id");
  CREATE INDEX "results_driver_idx" ON "results" USING btree ("driver_id");
  CREATE INDEX "results_team_idx" ON "results" USING btree ("team_id");
  CREATE INDEX "results_updated_at_idx" ON "results" USING btree ("updated_at");
  CREATE INDEX "results_created_at_idx" ON "results" USING btree ("created_at");
  CREATE UNIQUE INDEX "drivers_api_id_idx" ON "drivers" USING btree ("api_id");
  CREATE UNIQUE INDEX "drivers_slug_idx" ON "drivers" USING btree ("slug");
  CREATE INDEX "drivers_team_idx" ON "drivers" USING btree ("team_id");
  CREATE INDEX "drivers_updated_at_idx" ON "drivers" USING btree ("updated_at");
  CREATE INDEX "drivers_created_at_idx" ON "drivers" USING btree ("created_at");
  CREATE UNIQUE INDEX "teams_api_id_idx" ON "teams" USING btree ("api_id");
  CREATE UNIQUE INDEX "teams_slug_idx" ON "teams" USING btree ("slug");
  CREATE INDEX "teams_updated_at_idx" ON "teams" USING btree ("updated_at");
  CREATE INDEX "teams_created_at_idx" ON "teams" USING btree ("created_at");
  CREATE UNIQUE INDEX "driver_standings_api_id_idx" ON "driver_standings" USING btree ("api_id");
  CREATE INDEX "driver_standings_season_idx" ON "driver_standings" USING btree ("season");
  CREATE INDEX "driver_standings_driver_idx" ON "driver_standings" USING btree ("driver_id");
  CREATE INDEX "driver_standings_team_idx" ON "driver_standings" USING btree ("team_id");
  CREATE INDEX "driver_standings_updated_at_idx" ON "driver_standings" USING btree ("updated_at");
  CREATE INDEX "driver_standings_created_at_idx" ON "driver_standings" USING btree ("created_at");
  CREATE UNIQUE INDEX "team_standings_api_id_idx" ON "team_standings" USING btree ("api_id");
  CREATE INDEX "team_standings_season_idx" ON "team_standings" USING btree ("season");
  CREATE INDEX "team_standings_team_idx" ON "team_standings" USING btree ("team_id");
  CREATE INDEX "team_standings_updated_at_idx" ON "team_standings" USING btree ("updated_at");
  CREATE INDEX "team_standings_created_at_idx" ON "team_standings" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_races_fk" FOREIGN KEY ("races_id") REFERENCES "public"."races"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_results_fk" FOREIGN KEY ("results_id") REFERENCES "public"."results"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_drivers_fk" FOREIGN KEY ("drivers_id") REFERENCES "public"."drivers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_teams_fk" FOREIGN KEY ("teams_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_driver_standings_fk" FOREIGN KEY ("driver_standings_id") REFERENCES "public"."driver_standings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_team_standings_fk" FOREIGN KEY ("team_standings_id") REFERENCES "public"."team_standings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_races_id_idx" ON "payload_locked_documents_rels" USING btree ("races_id");
  CREATE INDEX "payload_locked_documents_rels_results_id_idx" ON "payload_locked_documents_rels" USING btree ("results_id");
  CREATE INDEX "payload_locked_documents_rels_drivers_id_idx" ON "payload_locked_documents_rels" USING btree ("drivers_id");
  CREATE INDEX "payload_locked_documents_rels_teams_id_idx" ON "payload_locked_documents_rels" USING btree ("teams_id");
  CREATE INDEX "payload_locked_documents_rels_driver_standings_id_idx" ON "payload_locked_documents_rels" USING btree ("driver_standings_id");
  CREATE INDEX "payload_locked_documents_rels_team_standings_id_idx" ON "payload_locked_documents_rels" USING btree ("team_standings_id");

  -- RLS ligado e sem políticas, como nas outras tabelas: a API pública da Supabase não lê nada.
  ALTER TABLE "races" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "results" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "drivers" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "teams" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "driver_standings" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "team_standings" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "races" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "results" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "drivers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "teams" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "driver_standings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "team_standings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "races" CASCADE;
  DROP TABLE "results" CASCADE;
  DROP TABLE "drivers" CASCADE;
  DROP TABLE "teams" CASCADE;
  DROP TABLE "driver_standings" CASCADE;
  DROP TABLE "team_standings" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_races_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_results_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_drivers_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_teams_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_driver_standings_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_team_standings_fk";
  
  DROP INDEX "payload_locked_documents_rels_races_id_idx";
  DROP INDEX "payload_locked_documents_rels_results_id_idx";
  DROP INDEX "payload_locked_documents_rels_drivers_id_idx";
  DROP INDEX "payload_locked_documents_rels_teams_id_idx";
  DROP INDEX "payload_locked_documents_rels_driver_standings_id_idx";
  DROP INDEX "payload_locked_documents_rels_team_standings_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "races_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "results_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "drivers_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "teams_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "driver_standings_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "team_standings_id";
  DROP TYPE "public"."enum_results_type";`)
}
