import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from '../interfaces'
import { sendSuccessResponse } from '../exceptions'
import { uploadService } from '../services'

class UploadController {
  async uploadXlsx(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await uploadService.uploadXlsx(req)
      sendSuccessResponse(res, {
        data: { fileUpload: true, response },
        message: 'Upload File successfully.',
      })
    } catch (error) {
      console.log('ERROR: ', error)
      next(error)
    }
  }

  async uploadImage(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await uploadService.addImg(req)
      sendSuccessResponse(res, {
        data: { fileUpload: true, response },
        message: 'upload Image successfully.',
      })
    } catch (error) {
      console.log('ERROR: ', error)
      next(error)
    }
  }
}

export const uploadController = new UploadController()
