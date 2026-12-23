import type { IncomingMessage } from "node:http"

import { logger } from "@rharkor/logger"
import { type WebSocket, WebSocketServer } from "ws"

import { env } from "./env"
import { redis } from "./redis"

export interface WebSocketMessage {
  type:
    | "single-job-refresh"
    | "single-queue-refresh"
    | "single-job-scheduler-refresh"
    | "job-log-refresh"
    | "job-refresh"
    | "queue-refresh"
    | "job-scheduler-refresh"
  data: {
    id?: string
    queueName?: string
    jobId?: string
    schedulerKey?: string
  }
}

// Tickets are issued to signed-in users by the app (POST /api/websocket-ticket) and used once
const checkTicket = async (
  request: IncomingMessage,
  callback: (accepted: boolean, code?: number) => void,
) => {
  try {
    const ticket = new URL(request.url ?? "/", "http://localhost").searchParams.get("ticket")
    const accepted = ticket ? await redis.getdel(`bbb:websocket-ticket:${ticket}`) : null
    callback(accepted !== null, 401)
  } catch (error) {
    logger.error("Failed to check a WebSocket ticket", { error })
    callback(false, 503)
  }
}

class BullBoardWebSocketServer {
  private wss: WebSocketServer
  private clients: Set<WebSocket> = new Set()
  private subscriber = redis.duplicate()

  // Events sent in the last window, with the update to send when it ends. Entries leave with their window:
  // most keys hold a job run id, so keeping them would grow with every run.
  private throttled = new Map<string, WebSocketMessage | undefined>()
  private throttleMs = 1000 // 1s window

  constructor() {
    this.wss = new WebSocketServer({
      port: env.WEBSOCKET_PORT,
      perMessageDeflate: false,
      verifyClient: ({ req }, callback) => {
        void checkTicket(req, callback)
      },
    })
    this.setupWebSocketServer()
    void this.setupRedisSubscriber()
  }

  private setupWebSocketServer() {
    this.wss.on("connection", (ws) => {
      this.clients.add(ws)

      ws.on("close", () => {
        this.clients.delete(ws)
      })

      ws.on("error", (error) => {
        logger.error("WebSocket client error", { error })
        this.clients.delete(ws)
      })
    })

    this.wss.on("listening", () => {
      logger.log(`🚀 WebSocket server listening on port ${env.WEBSOCKET_PORT}`)
    })

    this.wss.on("error", (error) => {
      logger.error("WebSocket server error", { error })
    })
  }

  private async setupRedisSubscriber() {
    try {
      await this.subscriber.connect().catch(() => {})
      await this.subscriber.psubscribe("bbb:ingest:events:*")

      logger.log(`📡 Subscribed to Redis channels: bbb:ingest:events:*`)

      this.subscriber.on("pmessage", (_subscription, channel, message) => {
        this.handleRedisMessage(channel, message)
      })
    } catch (error) {
      logger.error("Failed to setup Redis subscriber for WebSocket", { error })
    }
  }

  private handleRedisMessage(channel: string, message: string) {
    try {
      let wsMessage: WebSocketMessage

      switch (channel) {
        case "bbb:ingest:events:single-job-refresh":
          wsMessage = {
            type: "single-job-refresh",
            data: { jobId: message },
          }
          break
        case "bbb:ingest:events:single-queue-refresh":
          wsMessage = {
            type: "single-queue-refresh",
            data: { queueName: message },
          }
          break
        case "bbb:ingest:events:single-job-scheduler-refresh":
          wsMessage = {
            type: "single-job-scheduler-refresh",
            data: { schedulerKey: message },
          }
          break
        case "bbb:ingest:events:job-log-refresh":
          wsMessage = {
            type: "job-log-refresh",
            data: { jobId: message },
          }
          break
        case "bbb:ingest:events:job-refresh":
          wsMessage = {
            type: "job-refresh",
            data: { id: message },
          }
          break
        case "bbb:ingest:events:queue-refresh":
          wsMessage = {
            type: "queue-refresh",
            data: { queueName: message },
          }
          break
        case "bbb:ingest:events:job-scheduler-refresh":
          wsMessage = {
            type: "job-scheduler-refresh",
            data: { schedulerKey: message },
          }
          break
        default:
          logger.warn("Unknown Redis channel", { channel })
          return
      }

      this.broadcast(wsMessage)
    } catch (error) {
      logger.error("Error handling Redis message", { error, channel, message })
    }
  }

  private broadcast(message: WebSocketMessage) {
    const key = `${message.type}:${JSON.stringify(message.data)}`
    if (this.throttled.has(key)) {
      this.throttled.set(key, message)
      return
    }

    this.sendToAll(message)
    this.throttled.set(key, undefined)
    setTimeout(() => {
      const pending = this.throttled.get(key)
      this.throttled.delete(key)
      if (pending) this.broadcast(pending)
    }, this.throttleMs)
  }

  private sendToAll(message: WebSocketMessage) {
    const messageStr = JSON.stringify(message)

    this.clients.forEach((client) => {
      if (client.readyState === client.OPEN) {
        try {
          client.send(messageStr)
        } catch (error) {
          logger.error("Error sending message to WebSocket client", { error })
          this.clients.delete(client)
        }
      } else {
        this.clients.delete(client)
      }
    })
  }

  public getConnectionCount(): number {
    return this.clients.size
  }

  public async close() {
    logger.log("Closing WebSocket server...")
    // Close all client connections
    this.clients.forEach((client) => {
      client.close()
    })
    this.clients.clear()
    this.wss.close()
    await this.subscriber.quit()
  }
}

let websocketServer: BullBoardWebSocketServer | null = null

export const startWebSocketServer = () => {
  websocketServer ??= new BullBoardWebSocketServer()
  return websocketServer
}

export const stopWebSocketServer = async () => {
  if (websocketServer) {
    await websocketServer.close()
    websocketServer = null
  }
}
