-- With the name in the index, the search reads the few runs it holds without the table. Postgres expects most runs to be
-- in it, and could read the whole table instead. An index entry holds at most 2,700 bytes: longer names stay out.
CREATE INDEX IF NOT EXISTS "ix_job_runs_own_name_created_at_job_id_id_name" ON "job_runs" USING btree ("created_at", "job_id", "id", "name") WHERE "name" <> "queue" AND octet_length("name") <= 1000;
--> statement-breakpoint
DROP INDEX IF EXISTS "ix_job_runs_own_name_created_at_job_id_id";
