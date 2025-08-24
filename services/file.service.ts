import { s3 } from '../utils'
import { fileHelper } from '../helpers'
import { MINIO_CONFIG } from '../config'

class FileService {
  async getExcelsData() {
    const fileDetails = await fileHelper.getExcelDetails()
    return fileDetails
  }

  async getImage(imageName: any) {
    const path = `uploads/image/${imageName}`

    const stream = s3.getObject({ Bucket: MINIO_CONFIG.BUCKET_NAME, Key: path })
    const file = (await stream.promise()).Body
    return file
  }
}
export const fileService = new FileService()
