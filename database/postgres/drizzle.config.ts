import { defineConfig } from 'drizzle-kit'
import { dbConfig } from '.'
export default defineConfig({
  schema: './database/postgres/models',
  out: './database/postgres/schemas',
  dialect: 'postgresql',
  dbCredentials: dbConfig as any,
})
