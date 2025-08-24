import { MINIO_CONFIG } from './../interfaces/config.interface'

const MINIO_CONFIG: MINIO_CONFIG = {
  HOST_NAME: process.env.S3_HOST_NAME,
  ACCESS_KEY: process.env.S3_ACCESS_KEY,
  SECRET_KEY: process.env.S3_SECRET_KEY,
  BUCKET_NAME: process.env.S3_BUCKET,
  PORT: Number(process.env.MINIO_PORT),
}
export { MINIO_CONFIG }
