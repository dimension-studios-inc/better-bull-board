import { sql } from "drizzle-orm"
import {
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"

import { jobStatusEnum, logLevelEnum } from "./enum"

/** Largest value of `delay_ms`, about 24.8 days: a longer delay is stored as this. */
export const MAX_DELAY_MS = 2_147_483_647

export const jobRunsTable = pgTable(
  "job_runs",
  {
    id: uuid()
      .primaryKey()
      .notNull()
      .default(sql`uuid_generate_v7()`),
    jobId: text("job_id").notNull(), // BullMQ job id (string)
    queue: text("queue").notNull(),
    name: text("name"), // job name (optional)
    status: jobStatusEnum("status").notNull(),

    attempt: smallint("attempt").notNull().default(0),
    maxAttempts: smallint("max_attempts").notNull().default(1),
    priority: integer("priority"),
    delayMs: integer("delay_ms").notNull().default(0),
    backoff: jsonb("backoff"), // { type, delay, strategy... }

    repeatJobKey: text("repeat_job_key"),
    parentJobId: text("parent_job_id"),
    workerId: text("worker_id"),

    tags: text("tags")
      .array()
      .default(sql`ARRAY[]::text[]`),

    data: jsonb("data"), // trimmed payload (safe to store)
    result: jsonb("result"),

    errorMessage: text("error_message"),
    errorStack: text("error_stack"),

    createdAt: timestamp("created_at", { precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    enqueuedAt: timestamp("enqueued_at", { precision: 3, mode: "date" }),
    startedAt: timestamp("started_at", { precision: 3, mode: "date" }),
    finishedAt: timestamp("finished_at", { precision: 3, mode: "date" }),

    durationMs: integer("duration_ms").generatedAlwaysAs(
      sql`EXTRACT(EPOCH FROM (finished_at - started_at)) * 1000`,
    ),
  },
  // These indexes outweigh the table itself and are all maintained on every insert and retention
  // delete. The keyset indexes below also serve queries on their leading columns (status,
  // queue + created_at, …), so don't add an index that is a prefix of one of them.
  (t) => [
    uniqueIndex("ux_job_runs_queue_jobid_enqueuedat").on(t.queue, t.jobId, t.enqueuedAt), // Job ids can overlap across queues.
    index("ix_job_runs_created_at_job_id_id").on(t.createdAt, t.jobId, t.id),
    index("ix_job_runs_queue_created_at_job_id_id").on(t.queue, t.createdAt, t.jobId, t.id),
    index("ix_job_runs_status_created_at_job_id_id").on(t.status, t.createdAt, t.jobId, t.id),
    index("ix_job_runs_queue_status_created_at_job_id_id").on(
      t.queue,
      t.status,
      t.createdAt,
      t.jobId,
      t.id,
    ),
    index("ix_job_runs_duration_created_at_job_id_id").using(
      "btree",
      sql`COALESCE(${t.durationMs}, 0)`,
      t.createdAt,
      t.jobId,
      t.id,
    ),
    index("ix_job_runs_job").on(t.jobId),
    // Only holds the runs whose name the search cannot find by queue, which it reads without the table
    index("ix_job_runs_own_name_created_at_job_id_id_name")
      .on(t.createdAt, t.jobId, t.id, t.name)
      .where(sql`${t.name} <> ${t.queue} AND octet_length(${t.name}) <= 1000`),
    // Latest runs of a scheduler, for the schedulers page
    index("ix_job_runs_repeat_key_created_at")
      .on(t.repeatJobKey, t.createdAt)
      .where(sql`${t.repeatJobKey} IS NOT NULL`),
    index("ix_job_runs_tags_gin").using("gin", t.tags),
  ],
)

export const jobRunsInsertSchema = createInsertSchema(jobRunsTable)
export const jobRunsSelectSchema = createSelectSchema(jobRunsTable)

// Many rows per run (append-only)
export const jobLogsTable = pgTable(
  "job_logs",
  {
    // No primary key: a log is always read through its run, and the index would cost as much as the one below
    id: uuid()
      .notNull()
      .default(sql`uuid_generate_v7()`),
    jobRunId: uuid("job_run_id")
      .notNull()
      .references(() => jobRunsTable.id, { onDelete: "cascade" }),

    level: logLevelEnum("level").notNull().default("info"),
    message: text("message").notNull(),

    ts: timestamp("ts", { precision: 3, mode: "date" })
      .notNull()
      .default(sql`now()`),
    logSeq: integer("log_seq").notNull().default(0),
  },
  (t) => [
    // Also serves (job_run_id, ts) lookups and the cascade from job_runs.
    uniqueIndex("ux_job_logs_run_ts_seq").on(t.jobRunId, t.ts, t.logSeq),
    index("ix_job_logs_ts_brin").using("brin", t.ts), // cheap time-range scans
  ],
)

export const jobLogsInsertSchema = createInsertSchema(jobLogsTable)
export const jobLogsSelectSchema = createSelectSchema(jobLogsTable)

// Ingest-internal buffer for log events that arrive before the parent job run exists.
export const jobLogBufferTable = pgTable(
  "job_log_buffer",
  {
    id: uuid()
      .primaryKey()
      .notNull()
      .default(sql`uuid_generate_v7()`),
    queue: text("queue").notNull(),
    jobId: text("job_id").notNull(),
    jobTimestamp: timestamp("job_timestamp", { precision: 3, mode: "date" }).notNull(),
    logTimestamp: timestamp("log_timestamp", { precision: 3, mode: "date" }).notNull(),
    logSeq: integer("log_seq").notNull().default(0),
    level: logLevelEnum("level").notNull().default("info"),
    message: text("message").notNull(),
    createdAt: timestamp("created_at", { precision: 3, mode: "date" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (t) => [
    uniqueIndex("ux_job_log_buffer_identity").on(
      t.queue,
      t.jobId,
      t.jobTimestamp,
      t.logTimestamp,
      t.logSeq,
    ),
    index("ix_job_log_buffer_created_at").on(t.createdAt),
    index("ix_job_log_buffer_job").on(t.queue, t.jobId, t.jobTimestamp),
  ],
)

export const jobLogBufferInsertSchema = createInsertSchema(jobLogBufferTable)
export const jobLogBufferSelectSchema = createSelectSchema(jobLogBufferTable)
