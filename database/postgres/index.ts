import { PG_CONFIG } from '../../config'
import { Client, ClientConfig } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'

export const dbConfig: string | ClientConfig = {
  user: PG_CONFIG.USER_NAME,
  host: PG_CONFIG.HOST,
  database: PG_CONFIG.DB_NAME,
  password: PG_CONFIG.PASSWORD,
  port: PG_CONFIG.PORT,
  ssl: false,
}
const pgClient = new Client(dbConfig)

pgClient
  .connect()
  .then(() => console.log('Connected to the PostgreSQL database'))
  .catch(err => console.error('DB Connection error', err.stack))

const db = drizzle(pgClient, { logger: PG_CONFIG.LOGGER })
export { db, pgClient }
