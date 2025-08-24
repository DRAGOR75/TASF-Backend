export interface SERVER_CONFIG {
  HOST: string
  PORT: number
  ENV: string
  ACCESS_TOKEN_EXPIRY: number
  ACCESS_TOKEN_SECRET: string
  BACKEND_URL: string
}

export interface MINIO_CONFIG {
  HOST_NAME: string
  ACCESS_KEY: string
  SECRET_KEY: string
  PORT: number
  BUCKET_NAME: string
}

export interface PG_CONFIG {
  USER_NAME: string
  HOST: string
  DB_NAME: string
  PASSWORD: string
  PORT: number
  LOGGER: boolean
}
