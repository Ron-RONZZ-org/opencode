import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core"

/** One row per live server process sharing this database; rows expire by heartbeat. */
export const ServerInstanceTable = sqliteTable("server_instance", {
  id: text().primaryKey(),
  pid: integer().notNull(),
  hostname: text().notNull(),
  started_at: integer().notNull(),
  heartbeat_at: integer().notNull(),
})
