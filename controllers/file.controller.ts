import { sendSuccessResponse } from '../exceptions'
import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from '../interfaces'
import { fileService } from '../services'
import fs from 'fs'
class FileController {
  async getExcels(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await fileService.getExcelsData()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      console.log('ERROR: ', error)
      next(error)
    }
  }

  async streamImg(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const image = await fileService.getImage(req?.params?.imageName)
      res.write(image)
      res.end()
    } catch (error) {
      console.log('ERROR: ', error)
      next(error)
    }
  }
}
export const fileController = new FileController()
