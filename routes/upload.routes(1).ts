import { upload } from '../utils/upload.utils'
import { Router } from 'express'
import { uploadController } from '../controllers'
import { authMiddleware } from '../middlewares'
const uploadRouter = Router()
uploadRouter.post(
  '',
  authMiddleware.verifyToken,
  upload.single('file'),
  uploadController.uploadXlsx,
)
uploadRouter.post(
  '/img/:profileId',
  upload.single('img'),
  uploadController.uploadImage,
)
export { uploadRouter }
