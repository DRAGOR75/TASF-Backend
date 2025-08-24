import { authHelper } from '../helpers'
import {
  generateStaticPassword,
  hashPassword,
  validatePassword,
} from '../utils/auth.utils'
class AuthService {
  async userLoginService(req) {
    try {
      const { userName, password } = req.body
      const userDetails = await authHelper.getUserByUserName(userName)
      const staticPassword = generateStaticPassword(userName?.firstName)
      const isFirstLogin = await validatePassword(
        staticPassword,
        userDetails.password,
      )
      const isLoginPasswordMatched = await validatePassword(
        password,
        userDetails?.password,
      )
      if (isFirstLogin && isLoginPasswordMatched) {
        const accessToken = await authHelper.generateTokens({
          userName: userDetails.userName,
          role: userDetails?.role,
          authId: userDetails?.id,
          profileId: userDetails?.profileId,
        })
        return {
          userName: userDetails?.userName,
          role: userDetails?.role,
          profileId: userDetails?.profileId,
          accessToken,
          isFirstLogin,
          message: 'you need to reset password',
        }
      } else if (!isFirstLogin && isLoginPasswordMatched) {
        const accessToken = await authHelper.generateTokens({
          userName: userDetails.userName,
          role: userDetails?.role,
          authId: userDetails?.id,
          profileId: userDetails?.profileId,
        })
        delete userDetails.password
        return {
          ...userDetails,
          accessToken,
        }
      } else {
        throw { message: 'Incorrect Username or Password' }
      }
    } catch (error) {
      throw error
    }
  }

  async resetUserAndPassword(req: any) {
    const { newPassword, authId } = req
    const userNameAndPasswordIsExists = await authHelper.isExistUserName(authId)
    if (userNameAndPasswordIsExists) {
      const hashedPassword = await hashPassword(newPassword)
      await authHelper.resetPassword(hashedPassword, authId)
      const updatedAuthDetails = await authHelper.getUserByUserName(
        req.userName,
      )
      const { userName, role, id } = await updatedAuthDetails
      const accessToken = await authHelper.generateTokens({
        userName: userName,
        role: role,
        authId: id,
        profileId: updatedAuthDetails?.profileId,
      })
      delete updatedAuthDetails.password
      return {
        ...updatedAuthDetails,
        accessToken,
      }
    } else throw { message: 'user not found' }
  }
}
export const authService = new AuthService()
