import { Worker as BullMQWorker, type Job, Queue, QueueEvents, type WorkerOptions } from "bullmq"
import type Redis from "ioredis"

import { emitJobSyncEvent } from "./lib/job-events"
import { log } from "./lib/log"
import { onlyMaster } from "./lib/master"

const isDefinedString = (value: string | undefined): value is string => value !== undefined

export class Worker<
  // oxlint-disable-next-line typescript/no-explicit-any -- same defaults as the BullMQ Worker it extends
  DataType = any,
  // oxlint-disable-next-line typescript/no-explicit-any -- same defaults as the BullMQ Worker it extends
  ResultType = any,
  NameType extends string = string,
> extends BullMQWorker<DataType, ResultType, NameType> {
  private ioredis: Redis
  private getJobTags?: (job: Job<DataType, ResultType, NameType>) => (string | undefined)[]

  hasWaitingJobsEventsInitialized = false

  constructor(
    name: string,
    processor: string | URL | null, // Do not allow processor, we need to use sandboxed processor in order to be able to cancel the job (see: https://docs.bullmq.io/guide/workers/sandboxed-processors)
    opts: WorkerOptions & {
      ioredis: Redis
      /**
       * Should return the tags of the job
       */
      getJobTags?: (job: Job<DataType, ResultType, NameType>) => (string | undefined)[]
    },
  ) {
    super(name, processor, opts)
    this.ioredis = opts.ioredis
    this.getJobTags = opts.getJobTags
    // this.startLivenessProbe();

    // BullMQ keeps a result it could not stringify on the job it fails; the terminal event needs to stringify it.
    this.on("failed", (job) => {
      if (job) job.returnvalue = null as ResultType
    })

    void this.waitingJobsEvent()
  }

  // private startLivenessProbe() {
  //   setInterval(() => {
  //     const workerId = this.id;

  //     this.ioredis.publish(
  //       "bbb:worker:liveness",
  //       JSON.stringify({
  //         id: workerId,
  //       }),
  //     );
  //   }, 5000);
  // }

  /** Never throws: an error escaping `processJob` stops BullMQ's main loop, and its jobs wait forever. */
  private async emitJobEvent(
    event: Pick<
      Parameters<typeof emitJobSyncEvent<DataType, ResultType, NameType>>[0],
      "job" | "tags" | "phase" | "state"
    >,
  ) {
    try {
      await emitJobSyncEvent({
        redis: this.ioredis,
        workerId: this.id,
        queueName: this.name,
        ...event,
      })
    } catch (err) {
      log.error({ err, jobId: event.job.id }, `Failed to send the ${event.phase} event of a job`)
    }
  }

  private async waitingJobsEvent() {
    const queueName = this.name
    const queue = new Queue(queueName, { connection: this.ioredis })

    // Master election for this queue
    const isMaster = await onlyMaster({
      id: this.id,
      lockKey: `bbb:waiting-jobs-lock:${queueName}`,
      lockTtlMs: 5000,
      lockRenewMs: 3000,
      redis: this.ioredis,
    })

    let listener: QueueEvents | null = null
    let subscribed = false
    let messageHandler: ((args: { jobId: string; prev?: string }) => void) | null
    const channel = `bbb:queue:${queueName}:job:waiting`

    const ensureSubscription = async () => {
      if (isMaster() && !subscribed) {
        subscribed = true
        // ✅ we became master → subscribe
        listener ??= new QueueEvents(queueName, { connection: this.ioredis })

        const emitWaitingJob = async (args: { jobId: string; prev?: string }) => {
          const job = await queue.getJob(args.jobId)
          if (!job) return
          const tags = this.getJobTags?.(job as Job<DataType, ResultType, NameType>).filter(
            isDefinedString,
          )
          const isWaiting = await job.isWaiting()
          if (!isWaiting) return
          await this.emitJobEvent({
            job: job as Job<DataType, ResultType, NameType>,
            tags,
            phase: "waiting",
            state: "waiting",
          })
        }

        messageHandler = (args) => void emitWaitingJob(args)
        await listener.waitUntilReady()
        listener.on("waiting", messageHandler)
        log.info(`[${this.id}] subscribed to ${channel}`)
      } else if (!isMaster() && subscribed && listener) {
        // ❌ we lost master → unsubscribe
        if (messageHandler) listener.off("waiting", messageHandler)
        await listener.disconnect()
        listener = null
        messageHandler = null
        subscribed = false
        log.info(`[${this.id}] unsubscribed from ${channel}`)
      }
      this.hasWaitingJobsEventsInitialized = true
    }

    // run every 2s (tweak to your needs)
    setInterval(() => void ensureSubscription(), 2000)
    await ensureSubscription()
  }

  override async waitUntilReady() {
    await super.waitUntilReady()
    let attempts = 0
    while (!this.hasWaitingJobsEventsInitialized && attempts < 20) {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      attempts++
    }
    if (!this.hasWaitingJobsEventsInitialized) {
      throw new Error("Waiting jobs events failed to initialize after 20 seconds")
    }
  }

  override async processJob(
    job: Job<DataType, ResultType, NameType>,
    token: string,
    fetchNextCallback?: () => boolean,
  ): Promise<void | Job<DataType, ResultType, NameType>> {
    if (!job.id) {
      throw new Error("Job ID is required")
    }
    const tags = this.getJobTags?.(job).filter(isDefinedString)
    //* Register the job
    await this.emitJobEvent({ job, tags, phase: "active", state: "active" })
    try {
      //* Process
      return await super.processJob(job, token, fetchNextCallback)
    } finally {
      //* Complete
      // When success: finishedOn is set and returnvalue is updated
      // When fail: failedReason, finishedOn and stacktrace are set
      await this.emitJobEvent({ job, tags, phase: "terminal" })
    }
  }
}
