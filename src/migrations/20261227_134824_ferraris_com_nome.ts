import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "predictions" ADD COLUMN "ferrari_best_driver_id" integer;
  ALTER TABLE "predictions" ADD COLUMN "ferrari_other_driver_id" integer;
  ALTER TABLE "predictions" ADD CONSTRAINT "predictions_ferrari_best_driver_id_drivers_id_fk" FOREIGN KEY ("ferrari_best_driver_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "predictions" ADD CONSTRAINT "predictions_ferrari_other_driver_id_drivers_id_fk" FOREIGN KEY ("ferrari_other_driver_id") REFERENCES "public"."drivers"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "predictions_ferrari_best_driver_idx" ON "predictions" USING btree ("ferrari_best_driver_id");
  CREATE INDEX "predictions_ferrari_other_driver_idx" ON "predictions" USING btree ("ferrari_other_driver_id");

  -- Palpites antigos diziam só "melhor" e "outra" Ferrari. Dá para saber quem é quem quando a pessoa pôs um
  -- piloto da Ferrari no pódio na mesma posição. Só preenche se houver uma única leitura possível.
  WITH ferrari AS (
    SELECT d.id FROM "drivers" d JOIN "teams" t ON t.id = d.team_id WHERE t.slug = 'ferrari'
  ), leitura AS (
    SELECT p.id, a.id AS best, b.id AS other
    FROM "predictions" p CROSS JOIN ferrari a JOIN ferrari b ON b.id <> a.id
    WHERE NOT EXISTS (
      SELECT 1 FROM (VALUES (p.first_id, 1), (p.second_id, 2), (p.third_id, 3)) AS s(driver, place)
      WHERE (s.driver = a.id AND s.place <> p.ferrari_best) OR (s.driver = b.id AND s.place <> p.ferrari_other)
    )
  )
  UPDATE "predictions" p SET "ferrari_best_driver_id" = l.best, "ferrari_other_driver_id" = l.other
  FROM leitura l WHERE l.id = p.id AND (SELECT count(*) FROM leitura x WHERE x.id = p.id) = 1;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "predictions" DROP CONSTRAINT "predictions_ferrari_best_driver_id_drivers_id_fk";
  
  ALTER TABLE "predictions" DROP CONSTRAINT "predictions_ferrari_other_driver_id_drivers_id_fk";
  
  DROP INDEX "predictions_ferrari_best_driver_idx";
  DROP INDEX "predictions_ferrari_other_driver_idx";
  ALTER TABLE "predictions" DROP COLUMN "ferrari_best_driver_id";
  ALTER TABLE "predictions" DROP COLUMN "ferrari_other_driver_id";`)
}
