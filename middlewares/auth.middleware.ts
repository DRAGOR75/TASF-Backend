import { jwtDecode } from 'jwt-decode'
class AuthMiddleware {
  verifyToken = async (req: any, res: any, next: any) => {
    try {
      const token: string = req.headers.access_token
      if (!token) {
        return res.status(403).send('A token is required for authentication')
      }
      const decoded = jwtDecode(token)
      req.user = decoded
    } catch (err) {
      return res.status(401).send('Invalid Token')
    }

    return next()
  }
}

export const authMiddleware = new AuthMiddleware()
