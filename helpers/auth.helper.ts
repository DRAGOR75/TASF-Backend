import {
  role,
  role as roleTable,
  userAuth,
  userRoleMapping,
} from '../database/postgres/models'
import { SERVER_CONFIG } from '../config'
import * as jwt from 'jsonwebtoken'
import { db, pgClient } from '../database'
import { and, eq, relations, sql } from 'drizzle-orm'
import { mergeAuthData } from '../utils'
/**
 * Provide auth related helper functions
 * @export
 * @class AuthHelper
 */
class AuthHelper {
  /**
   * Generate jwt token
   * @param {any} payload
   * @param {string} privateKey
   * @param {number} expiry
   * @returns {string}
   */
  async genToken(payload: any, privateKey: string, expiry: number | string) {
    // Generate tokens
    return jwt.sign(payload, privateKey, { expiresIn: expiry })
  }

  /**
   * Verify jwt token
   * @param {string} token
   * @param {string} privateKey
   */
  async verifyToken(token: string, privateKey: string) {
    // Verify  tokens
    return jwt.verify(token, privateKey)
  }

  /**
   * Generate tokens
   * @param {number} userId
   * @returns object
   */
  async generateTokens(payload: any) {
    // Generate tokens
    const accessToken = await this.genToken(
      payload,
      SERVER_CONFIG.ACCESS_TOKEN_SECRET,
      SERVER_CONFIG.ACCESS_TOKEN_EXPIRY,
    )
    return accessToken
  }

  async getUserByUserName(userName) {
    try {
      const authDetails = await db
        .select({
          userName: userAuth.username,
          id: userAuth.id,
          profileId: userAuth.profileId,
          role: role.role,
          password: userAuth.password,
        })
        .from(userAuth)
        .innerJoin(userRoleMapping, eq(userAuth.id, userRoleMapping.userId))
        .innerJoin(role, eq(userRoleMapping.roleId, role.id))
        .where(
          and(eq(userAuth.username, userName), eq(userAuth.isDeleted, false)),
        )
      const mergedDetails = mergeAuthData(authDetails)
      if (authDetails?.length > 0) {
        return {
          ...mergedDetails[0],
          role:
            typeof mergedDetails[0]?.role === 'string'
              ? [mergedDetails[0]?.role]
              : mergedDetails[0]?.role,
        }
      } else throw { message: 'Incorrect Username or Password' }
    } catch (error) {
      throw error
    }
  }

  async getUserRoles(userId: string) {
    try {
      const userRoles = await db
        .select()
        .from(userRoleMapping)
        .leftJoin(roleTable, eq(userRoleMapping.roleId, roleTable.id))
        .where(eq(userRoleMapping.userId, userId))
      return userRoles
    } catch (error) {
      throw error
    }
  }

  async getAllUserAuth() {
    return db.select().from(userAuth)
  }

  async getRolesTypes() {
    return db.select().from(roleTable)
  }

  async insertUserProfile(userProfiles: any) {
    // return userProfiles
    if (userProfiles.filter(val => val?.username).length > 0) {
      const authValueString = userProfiles
        .filter(val => val?.username)
        .map(
          val => `('${val?.username}','${val?.profileId}','${val?.password}')`,
        )
        .join(',')

      const authQuery = `INSERT INTO user_auth (username, profile_id, password) VALUES ${authValueString} ON CONFLICT (username,profile_id) DO UPDATE SET password = EXCLUDED.password, updated_at = NOW(), is_first_login = EXCLUDED.is_first_login;`
      await pgClient.query(authQuery)
      const userProfileDetails = db.select().from(userAuth)
      const roleDetails = await this.getRolesTypes()

      const roles: any = await Promise.all(
        userProfiles.map(async user => {
          const userId = (await userProfileDetails).find(val => {
            return val?.profileId === user?.profileId
          })?.id

          const roleId = roleDetails.find(val => val?.role == user?.role)?.id
          return {
            userId,
            roleId,
          }
        }),
      )
      const valueString = roles
        .map(val => `('${val?.userId}',${val?.roleId})`)
        .join(',')
      const insertQuery = `INSERT INTO user_role_mapping (user_id, role_id) VALUES ${valueString} ON CONFLICT (user_id,role_id) DO UPDATE SET  user_id = EXCLUDED.user_id, role_id = EXCLUDED.role_id`

      await pgClient.query(insertQuery)
    }
  }

  async isExistUserName(userName: any = '') {
    const query = `
    SELECT EXISTS (
  SELECT 1
  FROM user_auth
  WHERE user_auth.id = '${userName}'
)`
    const isExist = await pgClient.query(query)

    return isExist?.rows[0]?.exists
  }

  async resetPassword(password, id) {
    return db
      .update(userAuth)
      .set({ password: password })
      .where(eq(userAuth.id, id))
      .returning()
  }
}
export const authHelper = new AuthHelper()
