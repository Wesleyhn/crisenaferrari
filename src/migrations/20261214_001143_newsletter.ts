import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" ADD COLUMN "send_newsletter" boolean DEFAULT true;
  ALTER TABLE "posts" ADD COLUMN "newsletter_sent_at" timestamp(3) with time zone;
  ALTER TABLE "_posts_v" ADD COLUMN "version_send_newsletter" boolean DEFAULT true;
  ALTER TABLE "_posts_v" ADD COLUMN "version_newsletter_sent_at" timestamp(3) with time zone;
  ALTER TABLE "fans" ADD COLUMN "newsletter" boolean DEFAULT false;
  ALTER TABLE "fans" ADD COLUMN "newsletter_consent_at" timestamp(3) with time zone;

  -- Posts que já estavam publicados antes da newsletter existir não devem ser
  -- enviados por e-mail se alguém editar e publicar de novo.
  UPDATE "posts" SET "send_newsletter" = false WHERE "_status" = 'published';
  -- O painel abre a versão mais recente do histórico (_posts_v), então ela também precisa.
  UPDATE "_posts_v" SET "version_send_newsletter" = false
    WHERE "parent_id" IN (SELECT "id" FROM "posts" WHERE "_status" = 'published');`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" DROP COLUMN "send_newsletter";
  ALTER TABLE "posts" DROP COLUMN "newsletter_sent_at";
  ALTER TABLE "_posts_v" DROP COLUMN "version_send_newsletter";
  ALTER TABLE "_posts_v" DROP COLUMN "version_newsletter_sent_at";
  ALTER TABLE "fans" DROP COLUMN "newsletter";
  ALTER TABLE "fans" DROP COLUMN "newsletter_consent_at";`)
}
