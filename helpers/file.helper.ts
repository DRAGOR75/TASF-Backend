import { db } from '../database'
import { uploadExcel } from '../database/postgres/models'

class FileHelper {
  async getExcelDetails() {
    const fileDetails = await db.select().from(uploadExcel)
    return fileDetails
  }
}
export const fileHelper = new FileHelper()
