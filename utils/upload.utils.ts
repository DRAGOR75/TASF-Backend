import * as AWS from 'aws-sdk'
import { MINIO_CONFIG } from '../config'
import multer from 'multer'
import sharp from 'sharp'
import { uuid } from 'uuidv4'
export const s3 = new AWS.S3({
  endpoint: new AWS.Endpoint(`http://${MINIO_CONFIG.HOST_NAME}`), // MinIO server URL
  accessKeyId: MINIO_CONFIG.ACCESS_KEY, // MinIO access key
  secretAccessKey: MINIO_CONFIG.SECRET_KEY, // MinIO secret key
  s3ForcePathStyle: true, // Required for MinIO
  signatureVersion: 'v4',
})
export const storage = multer.memoryStorage() // Store files in memory as Buffer
export const upload = multer({ storage: storage })
// Set up Multer storage using multer-s3

export function uploadFile(file) {
  const fileBuffer = file.buffer
  const uploadParams = {
    Bucket: MINIO_CONFIG.BUCKET_NAME,
    Key: `uploads/excel/${Date.now()}_${file.originalname}`,
    Body: fileBuffer,
  }
  return s3.upload(uploadParams).promise()
}

export async function uploadImage(file) {
  const fileBuffer = file.buffer

  // Calculate file size in KB
  const fileSizeInMB = fileBuffer.length / (1024 * 1024)

  if (fileSizeInMB > 5) {
    throw new Error('File size must be at less then 5 MB.')
  }

  const resizedFile = await sharp(fileBuffer)
    .resize({ width: 250, height: 1000, fit: 'inside' })
    .toFormat('jpeg')
    .toBuffer()

  console.log(`File size: ${fileSizeInMB.toFixed(2)} KB`)

  const uploadParams = {
    Bucket: MINIO_CONFIG.BUCKET_NAME,
    ACL: 'public-read',
    Key: `uploads/image/${uuid()}_${Date.now()}_${file.originalname}`,
    Body: resizedFile,
  }

  return await s3.upload(uploadParams).promise()
}
/**
 * Determines if obj1 has more information than obj2 based on given criteria.
 * @param {Object} obj1 - The first object to compare.
 * @param {Object} obj2 - The second object to compare.
 * @param {Array} criteria - Array of functions that check if a property should be considered.
 * @returns {boolean} - True if obj1 has more information than obj2, false otherwise.
 */
export function hasMoreInfo(obj1, obj2, criteria) {
  return criteria.some(({ key, isMoreInfo }) => {
    const hasValue1 = obj1[key] !== '' && obj1[key] !== undefined
    const hasValue2 = obj2[key] !== '' && obj2[key] !== undefined
    return hasValue1 && (!hasValue2 || isMoreInfo(obj1[key], obj2[key]))
  })
}

export function removeDuplicates(arr, criteria) {
  const seen = new Map()

  return arr.filter(item => {
    const key = JSON.stringify(item) // Generate a unique key based on the object
    if (seen.has(key)) {
      return !hasMoreInfo(seen.get(key), item, criteria)
    }

    seen.set(key, item)
    return true
  })
}
