import { redis } from "../redis"

const MAX_ATTEMPTS = 10
const WINDOW_SECONDS = 15 * 60

// The last X-Forwarded-For entry is the one our own proxy added: a client can forge the others.
// shortcut: with no proxy in front, everyone shares one counter or can forge it, add a trusted-proxy setting then
const getKey = (headers: Headers) => {
  const ip =
    headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? ""
  return `bbb:login-attempts:${ip}`
}

/** Counts this attempt first, so parallel requests cannot all pass the check. */
export const isLoginBlocked = async (headers: Headers) => {
  const key = getKey(headers)
  // One transaction, or a counter expiring between the two would come back without an expiry
  const replies = await redis.multi().set(key, 0, "EX", WINDOW_SECONDS, "NX").incr(key).exec()
  return Number(replies?.[1]?.[1]) > MAX_ATTEMPTS
}

export const clearLoginAttempts = (headers: Headers) => redis.del(getKey(headers))
