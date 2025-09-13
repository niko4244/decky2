// Database schema for DeckCraft using Drizzle ORM - JavaScript version
import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, index, jsonb } from "drizzle-orm/pg-core";

// Session management table.
// (IMPORTANT) This table is mandatory for express-session with connect-pg-simple, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(), // Store session data as JSONB  
    expire: timestamp("expire").notNull(),
  },
  (table) => ({
    expire_idx: index("IDX_session_expire").on(table.expire),
  })
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});