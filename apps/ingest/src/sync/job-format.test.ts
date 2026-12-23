import { expect, test } from "bun:test"

import { MAX_DELAY_MS } from "@better-bull-board/db/schemas/job/schema"

import { formatJobRun, type JobSnapshot } from "./job-format"

const formatWithDelay = (delay?: number) =>
  formatJobRun({
    queueName: "queue",
    job: { id: "1", name: "queue", timestamp: 0, attemptsMade: 0, opts: { delay } } as JobSnapshot,
  }).delayMs

test("a delay too long for the column is capped instead of losing the run", () => {
  expect(formatWithDelay(28 * 24 * 60 * 60 * 1000)).toBe(MAX_DELAY_MS)
  expect(formatWithDelay(5000)).toBe(5000)
  expect(formatWithDelay()).toBeUndefined()
})
