import { db } from "@better-bull-board/db/server"
import { logger } from "@rharkor/logger"
import { sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { Client } from "pg"

import { env } from "./lib/env"

/**
 * Runs database migrations for both PostgreSQL and ClickHouse
 * Only executes when ENV is set to 'production'
 */
export async function migrateDatabases(): Promise<void> {
  // Only run migrations in production
  if (env.ENV !== "production") {
    logger.log("🚫 Skipping database migrations - not in production environment")
    return
  }

  logger.log("🌟 Starting database migrations in production environment")

  try {
    // Run PostgreSQL migrations using Drizzle
    await migratePostgreSQL()

    logger.log("✅ All database migrations completed successfully")
  } catch (error) {
    logger.error("❌ Database migration failed", error)
    throw error
  }
}

/**
 * Migrates PostgreSQL database using Drizzle
 */
async function migratePostgreSQL(): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('better-bull-board:migrations'))`)

      // Its own connection: the pool's statement timeout would cut a long migration.
      const client = new Client({
        connectionString: process.env.DATABASE_URL_NON_POOLING ?? process.env.DATABASE_URL,
      })
      await client.connect()
      try {
        await migrate(drizzle({ client }), { migrationsFolder: "packages/db/drizzle" })
      } finally {
        await client.end()
      }
    })
  } catch (error) {
    logger.error("❌ PostgreSQL migration failed", error)
    throw new Error(`PostgreSQL migration failed: ${String(error)}`, { cause: error })
  }
}
