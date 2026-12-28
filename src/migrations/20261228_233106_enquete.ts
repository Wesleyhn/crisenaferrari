import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "posts_poll_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_posts_v_version_poll_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "poll_votes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"post_id" integer NOT NULL,
  	"fan_id" integer NOT NULL,
  	"option" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "posts" ADD COLUMN "poll_question" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_poll_question" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "poll_votes_id" integer;
  ALTER TABLE "posts_poll_options" ADD CONSTRAINT "posts_poll_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_poll_options" ADD CONSTRAINT "_posts_v_version_poll_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "poll_votes" ADD CONSTRAINT "poll_votes_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "poll_votes" ADD CONSTRAINT "poll_votes_fan_id_fans_id_fk" FOREIGN KEY ("fan_id") REFERENCES "public"."fans"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "posts_poll_options_order_idx" ON "posts_poll_options" USING btree ("_order");
  CREATE INDEX "posts_poll_options_parent_id_idx" ON "posts_poll_options" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_version_poll_options_order_idx" ON "_posts_v_version_poll_options" USING btree ("_order");
  CREATE INDEX "_posts_v_version_poll_options_parent_id_idx" ON "_posts_v_version_poll_options" USING btree ("_parent_id");
  CREATE INDEX "poll_votes_post_idx" ON "poll_votes" USING btree ("post_id");
  CREATE INDEX "poll_votes_fan_idx" ON "poll_votes" USING btree ("fan_id");
  CREATE INDEX "poll_votes_updated_at_idx" ON "poll_votes" USING btree ("updated_at");
  CREATE INDEX "poll_votes_created_at_idx" ON "poll_votes" USING btree ("created_at");
  CREATE UNIQUE INDEX "post_fan_1_idx" ON "poll_votes" USING btree ("post_id","fan_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_poll_votes_fk" FOREIGN KEY ("poll_votes_id") REFERENCES "public"."poll_votes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_poll_votes_id_idx" ON "payload_locked_documents_rels" USING btree ("poll_votes_id");

  -- Tabelas novas: fecha a API pública do Supabase (só o site, no servidor, lê e grava).
  ALTER TABLE "posts_poll_options" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_version_poll_options" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "poll_votes" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "posts_poll_options" CASCADE;
  DROP TABLE "_posts_v_version_poll_options" CASCADE;
  DROP TABLE "poll_votes" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_poll_votes_fk";
  
  DROP INDEX "payload_locked_documents_rels_poll_votes_id_idx";
  ALTER TABLE "posts" DROP COLUMN "poll_question";
  ALTER TABLE "_posts_v" DROP COLUMN "version_poll_question";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "poll_votes_id";`)
}
