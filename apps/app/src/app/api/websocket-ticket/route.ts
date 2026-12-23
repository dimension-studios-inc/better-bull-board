import { randomBytes } from "node:crypto"

import { redis } from "~/lib/redis"
import { createAuthenticatedApiRoute } from "~/lib/utils/server"

import { createWebSocketTicketApiRoute } from "./schemas"

const TICKET_TTL_SECONDS = 30

// The ingest serves the WebSocket on another host, which never receives the session cookie
export const POST = createAuthenticatedApiRoute({
  apiRoute: createWebSocketTicketApiRoute,
  async handler() {
    const ticket = randomBytes(32).toString("base64url")
    await redis.set(`bbb:websocket-ticket:${ticket}`, "1", "EX", TICKET_TTL_SECONDS)
    return { ticket }
  },
})
