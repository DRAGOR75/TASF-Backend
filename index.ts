import { config } from 'dotenv'
config()
import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import { SERVER_CONFIG } from './config'
import { sendErrorResponse } from './exceptions'
import { HttpStatus } from './constants'
import { HandleHttpException } from './middlewares'
import { router } from './routes'
require('./database/postgres')

const app = express()
// Enable CORS
app.use(cors())
// Parsing json
app.use(express.json())
// Set routes after all middlewares
app.use(router)

// handle all http exceptions
app.use(HandleHttpException)

// handle errors
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  let errorBody: { data?: any; message: string } = {
    message: 'Internal Server Error',
  }
  if (SERVER_CONFIG.ENV === 'development') {
    errorBody = {
      message: err.message,
      data: err.stack,
    }
  }
  return sendErrorResponse(res, errorBody, HttpStatus.INTERNAL_SERVER_ERROR)
})

// Start server
app.listen(SERVER_CONFIG.PORT, SERVER_CONFIG.HOST, () => {
  console.log(
    `Server started at http://${SERVER_CONFIG.HOST}:${SERVER_CONFIG.PORT}`,
  )
})
