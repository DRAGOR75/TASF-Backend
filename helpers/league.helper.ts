import { db } from '../database'
import { medalTally } from '../database/postgres/models'
import { and, eq, or, sql } from 'drizzle-orm'

class LeagueHelper {
  async getLeagueNames(year, athleteId = '') {
    const athleteFilter = (athleteId && [
      eq(medalTally.athleteId, athleteId),
      or(
        sql`${medalTally.gold}!='0'`,
        sql`${medalTally.silver}!='0'`,
        sql`${medalTally.bronze}!='0'`,
      ),
    ]) || [sql`true`]
    const result = await db
      .select({
        league: sql`DISTINCT(${medalTally.leagueName})`,
      })
      .from(medalTally)
      .where(and(eq(medalTally.year, year), ...athleteFilter))

    return result.map(val => val?.league)
  }

  async getLeagueYear(athleteId = '') {
    const athleteFilter = (athleteId && [
      eq(medalTally.athleteId, athleteId),
      or(
        sql`${medalTally.gold}!='0'`,
        sql`${medalTally.silver}!='0'`,
        sql`${medalTally.bronze}!='0'`,
      ),
    ]) || [sql`true`]
    const result = await db
      .select({
        year: sql`DISTINCT(${medalTally.year})`,
      })
      .from(medalTally)
      .where(and(...athleteFilter))
    return result.map(val => val?.year)
  }
}

export const leagueHelper = new LeagueHelper()
