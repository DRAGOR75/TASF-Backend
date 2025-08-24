import { Request } from 'express'

/**
 * Interface for extended request object
 * @export
 * @interface ExtendedRequest
 * @extends {IncomingMessage}
 * @template Body
 */
export interface ExtendedRequest<Body = any> extends Request {
  body: Body
  params: { [key: string]: any }
  fileNames: string[]
  user?: any
  kauth?: any
}
/**
 * Interface for next function of middlewares
 * @export
 * @interface NextFunctionInterface
 */
export interface NextFunctionInterface {
  (err?: any): void

  (deferToNext: 'router'): void
}
