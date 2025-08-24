import { Router } from 'express'
import { fileController } from '../controllers'
import { authMiddleware } from '../middlewares'
const fileRouter = Router()
fileRouter.get('', authMiddleware.verifyToken, fileController.getExcels)
fileRouter.get('/:imageName', fileController.streamImg)
export { fileRouter }
