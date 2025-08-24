import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  boolean,
  date,
  integer,
  serial,
  PgArray,
  unique,
} from 'drizzle-orm/pg-core'

// Define the user_auth table schema
export const userAuth = pgTable(
  'user_auth',
  {
    id: uuid('id').primaryKey().defaultRandom().unique().notNull(),
    username: varchar('username', { length: 55 }).notNull(),
    profileId: uuid('profile_id'),
    password: varchar('password', { length: 255 }).notNull(),
    updatedAt: timestamp('updated_at').defaultNow(),
    isDeleted: boolean('is_deleted').default(false),
    isFirstLogin: boolean('is_first_login').default(true),
    createdAt: timestamp('created_at').defaultNow(),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(table.profileId, table.username),
    }
  },
)

// Define the role table schema
export const role = pgTable('user_roles', {
  id: integer('id').primaryKey().unique(),
  role: varchar('role', { length: 55 }),
})

// Define the user_role_mapping table schema with foreign keys
export const userRoleMapping = pgTable(
  'user_role_mapping',
  {
    id: uuid('id').primaryKey().defaultRandom().unique().notNull(),
    userId: uuid('user_id').references(() => userAuth.id),
    roleId: integer('role_id').references(() => role.id),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(table.userId, table.roleId),
    }
  },
)
