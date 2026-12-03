// Intentionally empty by default.
// Add Drizzle tables here when the site actually needs a database.
// See examples/d1/db/schema.ts for an opt-in example.
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const fish = sqliteTable('fish', {
 id: text('id').primaryKey(), name: text('name').notNull(), author: text('author').notNull(),
 image: text('image').notNull(), created: integer('created').notNull(), client: text('client').notNull()
});
