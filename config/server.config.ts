import { SERVER_CONFIG } from '../interfaces'

const SERVER_CONFIG: SERVER_CONFIG = {
  HOST: process.env.SERVER_HOST,
  PORT: Number(process.env.SERVER_PORT),
  ENV: process.env.SERVER_ENV,
  BACKEND_URL: process.env.BACKEND_URL,
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  ACCESS_TOKEN_EXPIRY: Number(process.env.ACCESS_TOKEN_EXPIRY),
}

export { SERVER_CONFIG }
