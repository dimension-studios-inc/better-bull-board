import { z } from "zod"

import { registerApiRoute } from "~/lib/utils/client"

export const createWebSocketTicketApiRoute = registerApiRoute({
  route: "/api/websocket-ticket",
  method: "POST",
  outputSchema: z.object({ ticket: z.string() }),
})
