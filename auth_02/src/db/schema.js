import { uuid, pgTable, varchar, text, timestamp } from "drizzle-orm/pg-core";
//import { text } from "stream/consumers";

export const usersTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: text().notNull(),
  salt: text().notNull(),
});

export const userSession = pgTable("user_sessions", {
    id:uuid().primaryKey().defaultRandom(),
    userId: uuid()
        .references(()=>usersTable.id)
        .notNull(),
        createdAt: timestamp().defaultNow().notNull(),
});
