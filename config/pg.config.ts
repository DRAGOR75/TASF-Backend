import { PG_CONFIG } from 'interfaces'

const PG_CONFIG: PG_CONFIG = {
  USER_NAME: process.env.PG_USER_NAME,
  HOST: process.env.PG_HOST,
  DB_NAME: process.env.PG_DB_NAME,
  PASSWORD: process.env.PG_PASSWORD,
  PORT: Number(process.env.PG_PORT),
  LOGGER: process.env.DB_LOGGER === 'true' ? true : false,
}
export { PG_CONFIG }
