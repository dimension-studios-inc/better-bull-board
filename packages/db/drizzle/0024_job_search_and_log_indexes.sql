-- Serves the run search. Runs usually carry the name of their queue, which the search finds by queue.
CREATE INDEX IF NOT EXISTS "ix_job_runs_own_name_created_at_job_id_id" ON "job_runs" USING btree ("created_at", "job_id", "id") WHERE "name" <> "queue";
--> statement-breakpoint
-- Never used: a log is always read through its run (ux_job_logs_run_ts_seq).
ALTER TABLE "job_logs" DROP CONSTRAINT IF EXISTS "job_logs_pkey";
--> statement-breakpoint
-- The default waits for 20% of dead rows, more than a million here, and vacuums once a day.
ALTER TABLE "job_runs" SET (autovacuum_vacuum_scale_factor = 0.02);
