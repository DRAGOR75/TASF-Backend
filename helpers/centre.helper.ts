import { db, pgClient } from '../database'
import { and, eq, sql } from 'drizzle-orm'
import { convertKeysToCamelCase } from '../utils'
import {
  academyClimbingAttendance,
  athleteCentre,
  massageAttendance,
  monthlyCompetition,
  physioAttendance,
  sAndCAttendance,
} from '../database/postgres/models'
class CentreHelper {
  async getTopCentre(year) {
    const query = sql`WITH Monthly_Comp AS (
  SELECT 
    athlete_id, 
    mc.centre, 
    mc.bouldering, 
    mc.speed_time, 
    mc.lead_time, 
    lead_hold, 
    mc.month, 
    mc.year, -- Include year in selection
    CASE WHEN bouldering LIKE '%/%' THEN (
      CAST(SPLIT_PART(mc.bouldering, '/', 1) AS INTEGER) * 1.0 / 
      CAST(SPLIT_PART(mc.bouldering, '/', 2) AS INTEGER)
    ) ELSE 0 END AS bouldering_calc, 
    -- Convert speed_time from mm.ss.ms to milliseconds
    CASE WHEN speed_time != '00.00.00' THEN (
      CAST(SPLIT_PART(speed_time, '.', 1) AS INTEGER) * 60000 + 
      CAST(SPLIT_PART(speed_time, '.', 2) AS INTEGER) * 1000 + 
      CAST(SPLIT_PART(speed_time, '.', 3) AS INTEGER)
    ) ELSE NULL END AS speed_time_ms
  FROM 
    monthly_competition mc 
  WHERE year = ${year} -- Year filter applied here
  GROUP BY 
    mc.month, mc.year, mc.bouldering, mc.speed_time, 
    mc.lead_time, mc.lead_hold, mc.centre, mc.athlete_id
), 
centre_monthly_table AS (
  SELECT 
    centre, 
    MIN(speed_time_ms) AS min_speed_time, 
    MAX(bouldering_calc) AS max_bouldering, 
    MAX(lead_hold) AS max_lead_hold 
  FROM Monthly_Comp mcomp 
  GROUP BY mcomp.centre
), 
athlete_medals AS (
  SELECT 
    athlete_id, 
    COALESCE(SUM(ld.gold), 0) + 
    COALESCE(SUM(ld.silver), 0) + 
    COALESCE(SUM(ld.bronze), 0) AS total_medals 
  FROM league_details ld 
  WHERE ld.league_year = ${year} -- Year filter for medals
  GROUP BY athlete_id
), 
total_medals_table AS (
  SELECT 
    SUM(total_medals) AS total_medal, 
    centre AS centre_id 
  FROM athletes_personal_info api 
  INNER JOIN athlete_medals am ON am.athlete_id = api.id 
  GROUP BY api.centre
), 
total_athlete_table AS (
  SELECT 
    COUNT(id) AS total_athlete, 
    centre 
  FROM athletes_personal_info 
  GROUP BY centre
), 
top_centre_table AS (
  SELECT 
    cat.centre, 
    cat.total_athlete, 
    tmt.total_medal, 
    max_lead_hold, 
    cmt.min_speed_time, 
    cmt.max_bouldering, 
    (SELECT speed_time FROM Monthly_Comp WHERE speed_time_ms = cmt.min_speed_time LIMIT 1) AS speed_time, 
    (SELECT bouldering FROM Monthly_Comp WHERE bouldering_calc = cmt.max_bouldering LIMIT 1) AS bouldering,
    (SELECT api.athlete_name FROM Monthly_Comp mc JOIN athletes_personal_info api ON api.id = mc.athlete_id WHERE speed_time_ms = cmt.min_speed_time LIMIT 1) AS speed_time_athlete, 
    (SELECT api.athlete_name FROM Monthly_Comp mc JOIN athletes_personal_info api ON api.id = mc.athlete_id WHERE bouldering_calc = cmt.max_bouldering AND tmt.centre_id = api.centre LIMIT 1) AS bouldering_athlete,
    (SELECT api.athlete_name FROM Monthly_Comp mc JOIN athletes_personal_info api ON api.id = mc.athlete_id WHERE lead_hold = cmt.max_lead_hold AND tmt.centre_id = api.centre LIMIT 1) AS lead_hold_athlete  
  FROM total_medals_table tmt 
  LEFT JOIN centre_monthly_table cmt ON cmt.centre = tmt.centre_id 
  LEFT JOIN total_athlete_table cat ON cat.centre = tmt.centre_id
) 
SELECT 
  ac.centre AS centre_name, 
  tct.total_athlete AS total_athletes, 
  tct.total_medal AS total_medals, 
  tct.bouldering, 
  tct.max_lead_hold AS lead_hold, 
  tct.speed_time, 
  tct.bouldering_athlete,
  tct.speed_time_athlete,
  tct.lead_hold_athlete
FROM top_centre_table tct 
INNER JOIN athlete_centre ac ON ac.id = tct.centre 
WHERE 
  max_lead_hold IS NOT NULL 
  AND min_speed_time IS NOT NULL 
  AND max_bouldering IS NOT NULL 
ORDER BY 
  total_athlete / NULLIF(total_medal, 0) ASC, 
  max_lead_hold DESC, 
  min_speed_time ASC, 
  total_medal DESC,
  max_bouldering DESC
LIMIT 10;`

    const details = (await db.execute(query)).rows
    return convertKeysToCamelCase(details)
  }

  async getTotalAwardsByCentres(centre, year) {
    const query = `
    SELECT 
    ac.centre,
    SUM(ld.gold) AS total_gold,
    SUM(ld.silver) AS total_silver,
    SUM(ld.bronze) AS total_bronze
FROM 
    athletes_personal_info api
JOIN 
    league_details ld ON api.id = ld.athlete_id
JOIN 
    athlete_centre ac ON api.centre = ac.id
WHERE ac.centre = '${centre}' and ld.league_year = '${year}'
    GROUP BY 
    ac.centre
    `

    const goldLeague = `
  SELECT 
    ld.league_name
FROM 
    athletes_personal_info api
JOIN 
    league_details ld ON api.id = ld.athlete_id
JOIN 
    athlete_centre ac ON api.centre = ac.id
WHERE 
    ac.centre = '${centre}' and ld.league_year = '${year}'
    AND ld.gold != '0' 
GROUP BY 
   ld.league_name
    `
    const silverLeague = `
  SELECT 
    ld.league_name
FROM 
    athletes_personal_info api
JOIN 
    league_details ld ON api.id = ld.athlete_id
JOIN 
    athlete_centre ac ON api.centre = ac.id
WHERE 
    ac.centre = '${centre}' and ld.league_year = '${year}'
    AND ld.silver != '0' 
GROUP BY 
     ld.league_name
    `
    const bronzeLeague = `
  SELECT 
    ld.league_name
FROM 
    athletes_personal_info api
JOIN 
    league_details ld ON api.id = ld.athlete_id
JOIN 
    athlete_centre ac ON api.centre = ac.id
WHERE 
    ac.centre = '${centre}' and ld.league_year = '${year}'
    AND ld.bronze != '0' 
GROUP BY 
    ld.league_name
    `
    const details = (await pgClient.query(query)).rows

    const goldWinLeagues = (await pgClient.query(goldLeague)).rows.map(
      val => val.league_name,
    )
    const silverWinLeagues = (await pgClient.query(silverLeague)).rows.map(
      val => val.league_name,
    )

    const bronzeWinLeagues = (await pgClient.query(bronzeLeague)).rows.map(
      val => val.league_name,
    )
    return convertKeysToCamelCase({
      totalMedals: details[0],
      goldWinLeagues,
      silverWinLeagues,
      bronzeWinLeagues,
    })
  }

  async getAllCentre() {
    const result = await db
      .select({ centre: athleteCentre.centre })
      .from(athleteCentre)
    return result
  }

  async getTotalAttendanceByAcademyClimbingSession() {
    const query = sql`SELECT Sum(aca.attended_sessions) as total_attendance,
       ac.centre
FROM   athletes_personal_info api
       INNER JOIN athlete_centre ac
               ON api.centre = ac.id
       INNER JOIN academy_climbing_attendance aca
               ON aca.athlete_id = api.id
GROUP  BY ac.centre `
    return convertKeysToCamelCase((await db.execute(query)).rows)
  }

  async getTotalAttendanceByMassageSession() {
    const query = sql`SELECT Sum(ma.attended_sessions) as total_attendance,
       ac.centre
FROM   athletes_personal_info api
       INNER JOIN athlete_centre ac
               ON api.centre = ac.id
       INNER JOIN massage_attendance ma
               ON ma.athlete_id = api.id
GROUP  BY ac.centre `
    return convertKeysToCamelCase((await db.execute(query)).rows)
  }

  async monthlyTrends(activity, centre, yearVal, ifsc, national) {
    const year = yearVal || new Date().getFullYear()
    const commonQuery = `WITH comp AS (
  SELECT 
    athlete_id, 
    mc.centre,
    mc.month, 
    mc.year, 
    lead_hold, 
    lead_time, 
	speed_time,
	bouldering,
    CASE WHEN bouldering LIKE '%/%' THEN (
      CAST(
        SPLIT_PART(mc.bouldering, '/', 1) AS INTEGER
      ) * 1.0 / CAST(
        SPLIT_PART(mc.bouldering, '/', 2) AS INTEGER
      )
    ) ELSE 0 END AS bouldering_calc, 
    -- Convert speed_time from mm.ss.ms to milliseconds
    CASE WHEN speed_time != '00.00.00' THEN (
      CAST(
        SPLIT_PART(speed_time, '.', 1) AS INTEGER
      ) * 60000 + CAST(
        SPLIT_PART(speed_time, '.', 2) AS INTEGER
      ) * 1000 + CAST(
        SPLIT_PART(speed_time, '.', 3) AS INTEGER
      )
    ) ELSE NULL END AS speed_time_ms, 
    -- Convert lead_time from mm.ss.ms to milliseconds
    CASE WHEN lead_time != '00.00.00' THEN (
      CAST(
        SPLIT_PART(lead_time, '.', 1) AS INTEGER
      ) * 60000 + CAST(
        SPLIT_PART(lead_time, '.', 2) AS INTEGER
      ) * 1000 + CAST(
        SPLIT_PART(lead_time, '.', 3) AS INTEGER
      )
    ) ELSE NULL END AS lead_time_ms 
  FROM 
    monthly_competition mc
  WHERE mc.year = '${year}' AND mc.ifsc_category = '${ifsc}' AND mc.national_category = '${national}'
  GROUP BY 
    mc.month, 
    mc.year, 
    mc.bouldering, 
    mc.speed_time, 
    mc.lead_time, 
    mc.lead_hold, 
    mc.centre, 
    mc.athlete_id
)`
    if (activity === 'bouldering') {
      const query = `
      ${commonQuery},
   bouldering_table as (
  SELECT 
    (
      SELECT 
        athlete_id 
      FROM 
        comp 
      WHERE 
        bouldering_calc = MAX(c.bouldering_calc) 
        AND month = c.month 
        AND centre = c.centre
      LIMIT 1
    ) AS athlete_id, 
    c.month,
    c.centre, 
    (
      SELECT 
        comp.bouldering 
      FROM 
        comp 
      WHERE 
        bouldering_calc = MAX(c.bouldering_calc) 
        AND month = c.month 
        AND centre = c.centre
	  LIMIT 1
    ) AS bouldering 
  FROM 
    comp c 
  WHERE 
    c.bouldering_calc is not null 
    and c.bouldering_calc is not null 
  GROUP by 
    c.month, 
    c.centre
) 
select 
   api.athlete_name,ltt.month,ac.centre,ltt.bouldering
from 
  bouldering_table ltt
 LEFT JOIN 
  athletes_personal_info api on api.id = ltt.athlete_id
 lEFT JOIN athlete_centre ac on ac.id = ltt.centre
WHERE ac.centre =  '${centre}'
      `
      return convertKeysToCamelCase((await pgClient.query(query)).rows)
    } else if (activity === 'speedTime') {
      const query = `
      ${commonQuery},
      speed_time_table as (
  SELECT 
    (
      SELECT 
        athlete_id 
      FROM 
        comp 
      WHERE 
        speed_time_ms = MIN(c.speed_time_ms) 
        AND month = c.month 
        AND centre = c.centre
      LIMIT 1
    ) AS athlete_id, 
    c.month, 
    c.centre, 
    (
      SELECT 
        comp.speed_time 
      FROM 
        comp 
      WHERE 
        speed_time_ms = MIN(c.speed_time_ms) 
        AND month = c.month 
        AND centre = c.centre
	  LIMIT 1
    ) AS speed_time ,(
      SELECT 
        comp.speed_time_ms 
      FROM 
        comp 
      WHERE 
        speed_time_ms = MIN(c.speed_time_ms) 
        AND month = c.month 
        AND centre = c.centre
	  LIMIT 1
    ) AS speed_time_ms 
  FROM 
    comp c 
  WHERE 
    c.speed_time_ms is not null 
    and c.speed_time_ms is not null 
  GROUP by 
    c.month, 
    c.centre
) 
select 
   api.athlete_name,ltt.month,ac.centre,ltt.speed_time,ltt.speed_time_ms
from 
  speed_time_table ltt
 LEFT JOIN 
  athletes_personal_info api on api.id = ltt.athlete_id
 lEFT JOIN athlete_centre ac on ac.id = ltt.centre
WHERE ac.centre = '${centre}'
      `
      return convertKeysToCamelCase((await pgClient.query(query)).rows)
    } else if (activity === 'leadTime') {
      const query = `
      ${commonQuery},
      lead_time_table as (
  SELECT 
    (
      SELECT 
        athlete_id 
      FROM 
        comp 
      WHERE 
        lead_time_ms = MIN(c.lead_time_ms) 
        AND month = c.month 
        AND centre = c.centre
      LIMIT 1
    ) AS athlete_id, 
    c.month, 
    c.centre, 
    (
      SELECT 
        comp.lead_time 
      FROM 
        comp 
      WHERE 
        lead_time_ms = MIN(c.lead_time_ms) 
        AND month = c.month 
        AND centre = c.centre
	  LIMIT 1
    ) AS lead_time 
  FROM 
    comp c 
  WHERE 
    c.speed_time_ms is not null 
    and c.lead_time_ms is not null 
  GROUP by 
    c.month, 
    c.centre
) 
select 
   api.athlete_name,ltt.month,ac.centre,ltt.lead_time
from 
  lead_time_table ltt
 LEFT JOIN 
  athletes_personal_info api on api.id = ltt.athlete_id
 lEFT JOIN athlete_centre ac on ac.id = ltt.centre
WHERE ac.centre = '${centre}'
      `
      return convertKeysToCamelCase((await pgClient.query(query)).rows)
    } else if (activity === 'leadHold') {
      const query = `
      ${commonQuery},
  lead_hold_table as (
  SELECT 
    (
      SELECT 
        athlete_id 
      FROM 
        comp 
      WHERE 
        lead_hold = MAX(c.lead_hold) 
        AND month = c.month 
        AND centre = c.centre
      LIMIT 1
    ) AS athlete_id, 
    c.month, 
    c.centre, 
    max(lead_hold) as lead_hold,
    (
      SELECT 
      lead_time_ms 
      FROM 
        comp 
      WHERE 
        lead_hold = MAX(c.lead_hold) 
        AND month = c.month 
        AND centre = c.centre
      LIMIT 1
    ) AS lead_time_ms
  FROM 
    comp c 
  WHERE 
    c.lead_hold is not null 
    and c.lead_hold is not null 
  GROUP by 
    c.month, 
    c.centre
) 
select 
   api.athlete_name,ltt.month,ac.centre,ltt.lead_hold,lead_time_ms
from 
  lead_hold_table ltt
 LEFT JOIN 
  athletes_personal_info api on api.id = ltt.athlete_id
 lEFT JOIN athlete_centre ac on ac.id = ltt.centre
WHERE ac.centre = '${centre}'
      `
      return convertKeysToCamelCase((await pgClient.query(query)).rows)
    } else
      throw {
        message:
          "add query 'activity' like 'bouldering' or  'leadTime' or 'speedTime' or 'leadHold'",
      }
  }

  async getTotalAttendanceByPhysioSession() {
    const query = sql`SELECT Sum(pa.attended_sessions) as total_attendance,
       ac.centre
FROM   athletes_personal_info api
       INNER JOIN athlete_centre ac
               ON api.centre = ac.id
       INNER JOIN physio_attendance pa
               ON pa.athlete_id = api.id
GROUP  BY ac.centre `
    return convertKeysToCamelCase((await db.execute(query)).rows)
  }

  async getTotalAttendanceBySAndCSession() {
    const query = sql`SELECT Sum(sc.attended_sessions) as total_attendance,
       ac.centre
FROM   athletes_personal_info api
       INNER JOIN athlete_centre ac
               ON api.centre = ac.id
       INNER JOIN s_and_c_attendance sc
               ON sc.athlete_id = api.id
GROUP  BY ac.centre `
    return convertKeysToCamelCase((await db.execute(query)).rows)
  }

  async getMonthlyCentre() {
    const result = await db
      .select({ centre: sql`distinct ${athleteCentre.centre}` })
      .from(monthlyCompetition)
      .leftJoin(athleteCentre, eq(monthlyCompetition.centre, athleteCentre.id))

    return result.map(result => result.centre)
  }

  async getAcademyClimbingTotalAttendanceByAthlete(id, year = '') {
    const yearForQuery = year ? Number(year) : new Date().getFullYear()
    const result = await db
      .select({
        totalAttendance: sql`SUM(${academyClimbingAttendance.attendedSession})`,
        month: academyClimbingAttendance.month,
      })
      .from(academyClimbingAttendance)
      .where(
        and(
          eq(academyClimbingAttendance.year, yearForQuery),
          eq(academyClimbingAttendance.athleteId, id),
        ),
      )
      .groupBy(academyClimbingAttendance.month)

    return result
  }

  async getMassageTotalAttendanceByAthlete(id, year = '') {
    const yearForQuery = year ? Number(year) : new Date().getFullYear()
    const result = await db
      .select({
        totalAttendance: sql`SUM(${massageAttendance.attendedSession})`,
        month: massageAttendance.month,
        availableSessions: massageAttendance.totalSession,
      })
      .from(massageAttendance)
      .where(
        and(
          eq(massageAttendance.year, yearForQuery),
          eq(massageAttendance.athleteId, id),
        ),
      )
      .groupBy(massageAttendance.month, massageAttendance.totalSession)

    return result
  }

  async getPhysioTotalAttendanceByAthlete(id, year = '') {
    const yearForQuery = year ? Number(year) : new Date().getFullYear()
    const result = await db
      .select({
        totalAttendance: sql`SUM(${physioAttendance.attendedSession})`,
        month: physioAttendance.month,
        availableSessions: physioAttendance.totalSession,
      })
      .from(physioAttendance)
      .where(
        and(
          eq(physioAttendance.year, yearForQuery),
          eq(physioAttendance.athleteId, id),
        ),
      )
      .groupBy(physioAttendance.month, physioAttendance.totalSession)

    return result
  }

  async getSAndCTotalAttendanceByAthlete(id, year = '') {
    const yearForQuery = year ? Number(year) : new Date().getFullYear()
    const result = await db
      .select({
        totalAttendance: sql`SUM(${sAndCAttendance.attendedSession})`,
        month: sAndCAttendance.month,
        availableSessions: sAndCAttendance.totalSession,
      })
      .from(sAndCAttendance)
      .where(
        and(
          eq(sAndCAttendance.year, yearForQuery),
          eq(sAndCAttendance.athleteId, id),
        ),
      )
      .groupBy(sAndCAttendance.month, sAndCAttendance.totalSession)

    return result
  }
}

export const centreHelper = new CentreHelper()
