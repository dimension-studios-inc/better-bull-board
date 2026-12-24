import {
  dashboardQueueHourlyStatsTable,
  jobLogsTable,
  jobRunsTable,
  jobStatusEnum,
  queuesTable,
} from "@better-bull-board/db"
import { db } from "@better-bull-board/db/server"
import {
  and,
  arrayOverlaps,
  asc,
  count,
  desc,
  eq,
  exists,
  gt,
  gte,
  ilike,
  inArray,
  lt,
  lte,
  not,
  or,
  type SQL,
  sql,
} from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { z } from "zod"

import { withListJobsConcurrencyLimit } from "./list-jobs-limit"

export {
  getJobLogInputSchema,
  getJobLogOutputSchema,
  getJobByIdInputSchema,
  getJobByIdOutputSchema,
  listJobLogsInputSchema,
  listJobLogsOutputSchema,
  listJobsInputSchema,
  listJobsOutputSchema,
} from "./job-schemas"

import {
  getJobLogInputSchema,
  getJobLogOutputSchema,
  cancellableJobStatuses,
  countJobsOutputSchema,
  getJobByIdInputSchema,
  getJobByIdOutputSchema,
  jobFiltersSchema,
  listJobLogsInputSchema,
  listJobLogsOutputSchema,
  listJobsInputSchema,
  listJobsOutputSchema,
  replayableJobStatuses,
} from "./job-schemas"

type JobStatus = (typeof jobStatusEnum.enumValues)[number]
type CursorDirection = "next" | "prev"
type SortBy = "createdAt" | "durationMs"
type SortDirection = "asc" | "desc"
type JobCursor = { createdAt: Date; jobId: string; id: string; durationMs?: number | null }

const jobTableColumns = {
  id: jobRunsTable.id,
  jobId: jobRunsTable.jobId,
  queue: jobRunsTable.queue,
  name: jobRunsTable.name,
  status: jobRunsTable.status,
  attempt: jobRunsTable.attempt,
  maxAttempts: jobRunsTable.maxAttempts,
  createdAt: jobRunsTable.createdAt,
  enqueuedAt: jobRunsTable.enqueuedAt,
  startedAt: jobRunsTable.startedAt,
  finishedAt: jobRunsTable.finishedAt,
  durationMs: jobRunsTable.durationMs,
  errorMessage: jobRunsTable.errorMessage,
  tags: jobRunsTable.tags,
}

const parseCreatedBoundary = ({
  fallbackTime,
  isUpperBoundary = false,
  value,
}: {
  fallbackTime: string
  isUpperBoundary?: boolean
  value: string
}) => {
  const valueWithTime = value.includes("T") ? value : `${value}T${fallbackTime}`
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(valueWithTime)
  const date = new Date(hasTimezone ? valueWithTime : `${valueWithTime}Z`)

  if (isUpperBoundary && /T\d{2}:\d{2}$/.test(value)) {
    date.setSeconds(59, 999)
  }

  return date
}

// One condition per way to match, each served by an index
const getSearchConditions = async (search: string) => {
  const pattern = `%${search}%`
  // The dashboard totals still name the queues deleted since, whose runs are kept until retention
  const matchingQueues = await db
    .select({ name: queuesTable.name })
    .from(queuesTable)
    .where(ilike(queuesTable.name, pattern))
    .union(
      db
        .select({ name: dashboardQueueHourlyStatsTable.queue })
        .from(dashboardQueueHourlyStatsTable)
        .where(ilike(dashboardQueueHourlyStatsTable.queue, pattern)),
    )

  return [
    ...matchingQueues.map((row) => eq(jobRunsTable.queue, row.name)),
    // Same condition as ix_job_runs_own_name_created_at_job_id_id_name, or Postgres cannot use it
    and(
      sql`${jobRunsTable.name} <> ${jobRunsTable.queue} AND octet_length(${jobRunsTable.name}) <= 1000`,
      ilike(jobRunsTable.name, pattern),
    ),
    eq(jobRunsTable.jobId, search),
    eq(jobRunsTable.repeatJobKey, search),
    and(eq(jobRunsTable.status, "failed"), ilike(jobRunsTable.errorMessage, pattern)),
    ...(z.uuid().safeParse(search).success ? [eq(jobRunsTable.id, search)] : []),
  ]
}

/**
 * The next runs by creation date that match a search. Reads the first ones of each way to match: with a single
 * OR, Postgres walks the runs by date, which reads all of them when few or none match.
 */
const isAmongNextMatches = async ({
  search,
  conditions,
  direction,
  limit,
}: {
  search: string
  conditions: (SQL | undefined)[]
  direction: SortDirection
  limit: number
}) => {
  const order = direction === "desc" ? desc : asc
  const orderBy = [order(jobRunsTable.createdAt), order(jobRunsTable.jobId), order(jobRunsTable.id)]
  const matches = (await getSearchConditions(search)).map(
    (condition) =>
      sql`(${db
        .select({
          id: jobRunsTable.id,
          createdAt: jobRunsTable.createdAt,
          jobId: jobRunsTable.jobId,
        })
        .from(jobRunsTable)
        .where(and(condition, ...conditions))
        .orderBy(...orderBy)
        .limit(limit)})`,
  )

  // UNION, not UNION ALL: a run can match in several ways
  return sql`${jobRunsTable.id} IN (
    SELECT id FROM (${sql.join(matches, sql` UNION `)}) AS job_runs
    ORDER BY ${sql.join(orderBy, sql`, `)} LIMIT ${limit}
  )`
}

// Shared by the listing, the count and the bulk actions so they always target the same runs
const getJobFilterConditions = ({
  queue,
  status,
  tags,
  createdFrom,
  createdTo,
}: Omit<z.output<typeof jobFiltersSchema>, "search">) => {
  const conditions: (SQL | undefined)[] = []

  if (queue && queue !== "all") {
    conditions.push(eq(jobRunsTable.queue, queue))
  }

  if (status && status !== "all" && jobStatusEnum.enumValues.includes(status as JobStatus)) {
    conditions.push(eq(jobRunsTable.status, status as JobStatus))
  }

  if (tags && tags.length > 0) {
    conditions.push(arrayOverlaps(jobRunsTable.tags, tags))
  }

  if (createdFrom) {
    conditions.push(
      gte(
        jobRunsTable.createdAt,
        parseCreatedBoundary({ value: createdFrom, fallbackTime: "00:00" }),
      ),
    )
  }

  if (createdTo) {
    conditions.push(
      lte(
        jobRunsTable.createdAt,
        parseCreatedBoundary({
          value: createdTo,
          fallbackTime: "23:59:59.999",
          isUpperBoundary: true,
        }),
      ),
    )
  }

  return conditions
}

const toCursor = (job: JobCursor) => ({
  createdAt: job.createdAt.getTime(),
  jobId: job.jobId,
  id: job.id,
  durationMs: job.durationMs ?? null,
})

const getOrderDirection = (cursorDirection: CursorDirection, sortDirection: SortDirection) => {
  if (cursorDirection === "next") return sortDirection
  return sortDirection === "desc" ? "asc" : "desc"
}

const getSortOrder = ({
  cursorDirection,
  durationSortExpression,
  sortBy,
  sortDirection,
}: {
  cursorDirection: CursorDirection
  durationSortExpression: ReturnType<typeof sql<number>>
  sortBy: SortBy
  sortDirection: SortDirection
}) => {
  const orderDirection = getOrderDirection(cursorDirection, sortDirection)

  if (sortBy === "durationMs") {
    return orderDirection === "desc"
      ? [
          desc(durationSortExpression),
          desc(jobRunsTable.createdAt),
          desc(jobRunsTable.jobId),
          desc(jobRunsTable.id),
        ]
      : [
          asc(durationSortExpression),
          asc(jobRunsTable.createdAt),
          asc(jobRunsTable.jobId),
          asc(jobRunsTable.id),
        ]
  }

  return orderDirection === "desc"
    ? [desc(jobRunsTable.createdAt), desc(jobRunsTable.jobId), desc(jobRunsTable.id)]
    : [asc(jobRunsTable.createdAt), asc(jobRunsTable.jobId), asc(jobRunsTable.id)]
}

const getCreatedAtCursorComparison = ({
  createdAt,
  id,
  jobId,
  useLessThan,
}: {
  createdAt: Date
  id: string
  jobId: string
  useLessThan: boolean
}) =>
  useLessThan
    ? or(
        lt(jobRunsTable.createdAt, createdAt),
        and(eq(jobRunsTable.createdAt, createdAt), lt(jobRunsTable.jobId, jobId)),
        and(
          eq(jobRunsTable.createdAt, createdAt),
          eq(jobRunsTable.jobId, jobId),
          lt(jobRunsTable.id, id),
        ),
      )
    : or(
        gt(jobRunsTable.createdAt, createdAt),
        and(eq(jobRunsTable.createdAt, createdAt), gt(jobRunsTable.jobId, jobId)),
        and(
          eq(jobRunsTable.createdAt, createdAt),
          eq(jobRunsTable.jobId, jobId),
          gt(jobRunsTable.id, id),
        ),
      )

const getCursorComparison = ({
  cursor,
  cursorDirection,
  durationSortExpression,
  sortBy,
  sortDirection,
}: {
  cursor: { createdAt: number; jobId: string; id: string; durationMs?: number | null }
  cursorDirection: CursorDirection
  durationSortExpression: ReturnType<typeof sql<number>>
  sortBy: SortBy
  sortDirection: SortDirection
}) => {
  const createdAt = new Date(cursor.createdAt)
  const useLessThan =
    cursorDirection === "next" ? sortDirection === "desc" : sortDirection === "asc"
  const createdAtComparison = getCreatedAtCursorComparison({
    createdAt,
    id: cursor.id,
    jobId: cursor.jobId,
    useLessThan,
  })

  if (sortBy !== "durationMs") {
    return createdAtComparison
  }

  const durationMs = cursor.durationMs ?? 0
  return or(
    useLessThan ? lt(durationSortExpression, durationMs) : gt(durationSortExpression, durationMs),
    and(eq(durationSortExpression, durationMs), createdAtComparison),
  )
}

export const listJobs = async (input: z.input<typeof listJobsInputSchema> = {}) =>
  withListJobsConcurrencyLimit(async () => {
    const parsed = listJobsInputSchema.parse(input)
    const { cursor, cursorDirection = "next" } = parsed
    const limit = parsed.limit ?? 20
    const sortBy = parsed.sortBy ?? "createdAt"
    const sortDirection = parsed.sortDirection ?? "desc"
    const durationSortExpression = sql<number>`COALESCE(${jobRunsTable.durationMs}, 0)`

    const conditions = getJobFilterConditions(parsed)

    if (cursor) {
      conditions.push(
        getCursorComparison({
          cursor,
          cursorDirection,
          durationSortExpression,
          sortBy,
          sortDirection,
        }),
      )
    }

    if (parsed.search) {
      conditions.push(
        sortBy === "createdAt"
          ? await isAmongNextMatches({
              search: parsed.search,
              conditions: [...conditions],
              direction: getOrderDirection(cursorDirection, sortDirection),
              limit: limit + 1,
            })
          : or(...(await getSearchConditions(parsed.search))),
      )
    }

    const rows = await db
      .select(jobTableColumns)
      .from(jobRunsTable)
      .where(and(...conditions))
      .orderBy(
        ...getSortOrder({
          cursorDirection,
          durationSortExpression,
          sortBy,
          sortDirection,
        }),
      )
      .limit(limit + 1)

    const hasExtra = rows.length > limit

    if (hasExtra) {
      rows.pop()
    }

    const jobs = cursorDirection === "prev" ? rows.toReversed() : rows
    const firstJob = jobs[0]
    const lastJob = jobs.at(-1)
    const hasNewerPage = cursorDirection === "next" ? Boolean(cursor) : hasExtra
    const hasOlderPage = cursorDirection === "prev" ? Boolean(cursor) : hasExtra

    return listJobsOutputSchema.parse({
      jobs,
      nextCursor: hasOlderPage && lastJob ? toCursor(lastJob) : null,
      prevCursor: hasNewerPage && firstJob ? toCursor(firstJob) : null,
    })
  })

export const countJobs = async (input: z.input<typeof jobFiltersSchema> = {}) => {
  const filters = jobFiltersSchema.parse(input)
  const conditions = getJobFilterConditions(filters)
  if (filters.search) conditions.push(or(...(await getSearchConditions(filters.search))))

  const [row] = await db
    .select({
      total: count(),
      replayable: count(
        sql`CASE WHEN ${inArray(jobRunsTable.status, [...replayableJobStatuses])} THEN 1 END`,
      ),
      cancellable: count(
        sql`CASE WHEN ${inArray(jobRunsTable.status, [...cancellableJobStatuses])} THEN 1 END`,
      ),
    })
    .from(jobRunsTable)
    .where(and(...conditions))

  return countJobsOutputSchema.parse({
    total: row?.total ?? 0,
    replayable: row?.replayable ?? 0,
    cancellable: row?.cancellable ?? 0,
  })
}

const newerJobRunsTable = alias(jobRunsTable, "newer_job_runs")

// Newest first, so runs created while a bulk action walks the pages (like replays) are never revisited
export const listJobRunKeys = async ({
  filters,
  statuses,
  cursor,
  limit,
}: {
  filters: z.input<typeof jobFiltersSchema>
  statuses: readonly JobStatus[]
  cursor: { createdAt: Date; jobId: string; id: string } | null
  limit: number
}) => {
  const { search, ...otherFilters } = jobFiltersSchema.parse(filters)
  const conditions = [
    ...getJobFilterConditions(otherFilters),
    inArray(jobRunsTable.status, [...statuses]),
  ]

  if (cursor) {
    conditions.push(getCreatedAtCursorComparison({ ...cursor, useLessThan: true }))
  }

  if (search) {
    conditions.push(
      await isAmongNextMatches({ search, conditions: [...conditions], direction: "desc", limit }),
    )
  }

  return db
    .select({
      id: jobRunsTable.id,
      jobId: jobRunsTable.jobId,
      queue: jobRunsTable.queue,
      createdAt: jobRunsTable.createdAt,
      // A retried job gets a new run: acting on an older one would hit a job that already moved on
      isLatestRun: sql<boolean>`${not(
        exists(
          db
            .select({ id: newerJobRunsTable.id })
            .from(newerJobRunsTable)
            .where(
              and(
                eq(newerJobRunsTable.queue, jobRunsTable.queue),
                eq(newerJobRunsTable.jobId, jobRunsTable.jobId),
                gt(newerJobRunsTable.enqueuedAt, jobRunsTable.enqueuedAt),
              ),
            ),
        ),
      )}`,
    })
    .from(jobRunsTable)
    .where(and(...conditions))
    .orderBy(desc(jobRunsTable.createdAt), desc(jobRunsTable.jobId), desc(jobRunsTable.id))
    .limit(limit)
}

export const getJobById = async (input: z.input<typeof getJobByIdInputSchema>) => {
  const { id } = getJobByIdInputSchema.parse(input)
  const [jobRun] = await db.select().from(jobRunsTable).where(eq(jobRunsTable.id, id))

  if (!jobRun) {
    throw new Error("Job run not found")
  }

  return getJobByIdOutputSchema.parse({
    job: {
      ...jobRun,
      createdAt: jobRun.createdAt.getTime(),
      enqueuedAt: jobRun.enqueuedAt?.getTime() ?? null,
      startedAt: jobRun.startedAt?.getTime() ?? null,
      finishedAt: jobRun.finishedAt?.getTime() ?? null,
    },
  })
}

export const getJobLog = async (input: z.input<typeof getJobLogInputSchema>) => {
  const { runId, logId } = getJobLogInputSchema.parse(input)
  const [log] = await db
    .select()
    .from(jobLogsTable)
    .where(and(eq(jobLogsTable.id, logId), eq(jobLogsTable.jobRunId, runId)))
    .limit(1)

  return getJobLogOutputSchema.parse({ log: log ? { ...log, ts: log.ts.getTime() } : null })
}

export const listJobLogs = async (input: z.input<typeof listJobLogsInputSchema>) => {
  const {
    id,
    level,
    messageContains,
    limit = 100,
    offset = 0,
  } = listJobLogsInputSchema.parse(input)
  const conditions = [eq(jobLogsTable.jobRunId, id)]

  if (level) {
    conditions.push(eq(jobLogsTable.level, level))
  }

  if (messageContains) {
    conditions.push(ilike(jobLogsTable.message, `%${messageContains}%`))
  }

  const whereClause = and(...conditions)

  const [logs, [countRow]] = await Promise.all([
    db
      .select()
      .from(jobLogsTable)
      .where(whereClause)
      .orderBy(asc(jobLogsTable.ts), asc(jobLogsTable.logSeq))
      .limit(limit)
      .offset(offset),
    db
      // count(*) is a bigint, which node-postgres returns as a string.
      .select({ count: sql<string>`count(*)` })
      .from(jobLogsTable)
      .where(whereClause),
  ])

  return listJobLogsOutputSchema.parse({
    logs: logs.map((log) => ({
      ...log,
      ts: log.ts.getTime(),
    })),
    total: Number(countRow?.count ?? 0),
  })
}
