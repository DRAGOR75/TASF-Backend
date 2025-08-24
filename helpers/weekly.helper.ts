import { months } from './../constants/variable-constant'
import { convertKeysToCamelCase } from '../utils'
import { db, pgClient } from '../database'
import { sql, eq } from 'drizzle-orm'
import { athleteCentre, weeklyCompetition } from '../database/postgres/models'
import { SERVER_CONFIG } from '../config'

class WeeklyHelper {
  async weeklyTrendByGroup(group, year = new Date().getFullYear()) {
    const totalPointsQuery = `
    WITH total_points_per_date AS (
  SELECT competition_date, athlete_id,
         SUM(point) AS total_points
  FROM weekly_competition
  GROUP BY competition_date, athlete_id
),
aggregated_points AS (
  SELECT tp.competition_date,
         SUM(tp.total_points) AS total_points,
         api.group
  FROM total_points_per_date tp
  JOIN athletes_personal_info api ON tp.athlete_id = api.id
  GROUP BY tp.competition_date, api.group
),
max_points AS (
  SELECT MAX(total_points) AS max_total_points
  FROM aggregated_points
),
percentages AS (
  SELECT ap.competition_date,
         ap.total_points,
		 EXTRACT(YEAR FROM ap.competition_date) AS year,
         ap.group,
         ROUND(ap.total_points::numeric / mp.max_total_points * 100) AS percentage_of_max
  FROM aggregated_points ap
  CROSS JOIN max_points mp
)
SELECT p.competition_date,
       p.total_points,
       p.group,
	   p.year,
       p.percentage_of_max
FROM percentages p
WHERE p.group = '${group}' AND p.year = '${year}'
ORDER BY p.competition_date DESC

  `
    const rows = await pgClient.query(totalPointsQuery)
    const filters = await this.weeklyTrendFilter()
    return {
      list: rows?.rows,
      filter: { group: filters.map(val => val?.group) },
    }
  }

  async weeklyTrendFilter() {
    const query = sql`SELECT DISTINCT api.group
FROM athletes_personal_info api
JOIN weekly_competition wc ON wc.athlete_id = api.id`
    const rows = await db.execute(query)
    return rows?.rows
  }

  async weeklyTop3Athlete(week: any, ifsc: any, group) {
    if (group && ifsc && week) {
      const year = new Date().getFullYear()
      const query = `
  WITH cleaned_points AS (
SELECT 
    api.id, 
    api.athlete_name,
    CASE 
        WHEN api.profile_img IS NOT NULL AND api.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', api.profile_img)
        ELSE ''
    END AS profile_img,
    api.sl_no, 
    api.date_of_birth, 
    api.group AS athlete_group, 
    wc.point AS point_value, 
    wc.competition_date AS week, 
    EXTRACT(YEAR FROM api.date_of_birth) AS birth_year, 
    wc.ifsc_category,
    wc.national_category
FROM 
    athletes_personal_info api 
    JOIN weekly_competition wc ON wc.athlete_id = api.id
)
select 
  athlete_name,
  sl_no,
  athlete_group, 
  profile_img,
  AGE(date_of_birth) as real_age,
  CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM date_of_birth) AS INTEGER) AS competition_age, 
  point_value as sum_points, 
  week, 
  ifsc_category,
  national_category
from 
  cleaned_points pv
WHERE 
    pv.ifsc_category='${ifsc}' 
	AND
    pv.week = '${week}' 
    AND  pv.athlete_group = '${group}'
ORDER BY 
  point_value DESC 
LIMIT 
  3
`
      return (await pgClient.query(query)).rows
    } else throw { message: "add query like 'week' and 'group' and 'ifsc' ." }
  }

  async MonthlyTop3Athlete(month: any, ifsc: any, group, yearVal) {
    const year = yearVal ? yearVal : new Date().getFullYear()
    const query = `
  WITH cleaned_points AS (
  SELECT 
    api.id, 
    api.athlete_name,
    CASE 
        WHEN api.profile_img IS NOT NULL AND api.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', api.profile_img)
        ELSE ''
    END AS profile_img,
    api.sl_no, 
    api.date_of_birth, 
    mc.month, 
    mc.year, 
    mc.group, 
    bouldering, 
    (
      CAST(
        SPLIT_PART(bouldering, '/', 1) AS INTEGER
      ) * 1.0 / CAST(
        SPLIT_PART(bouldering, '/', 2) AS INTEGER
      )
    ) AS bouldering_value, 
    lead_hold, 
    lead_time, 
    CASE WHEN lead_time = '00.00.00' THEN NULL ELSE (
      CAST(
        SPLIT_PART(lead_time, '.', 1) AS INTEGER
      ) * 60 * 1000 + -- minutes to milliseconds
      CAST(
        SPLIT_PART(lead_time, '.', 2) AS INTEGER
      ) * 1000 + -- seconds to milliseconds
      CAST(
        SPLIT_PART(lead_time, '.', 3) AS INTEGER
      )
    ) -- milliseconds
    END AS lead_time_ms, 
    speed_time, 
    CASE WHEN speed_time = '00.00.00' THEN NULL ELSE (
      CAST(
        SPLIT_PART(speed_time, '.', 1) AS INTEGER
      ) * 60 * 1000 + -- minutes to milliseconds
      CAST(
        SPLIT_PART(speed_time, '.', 2) AS INTEGER
      ) * 1000 + -- seconds to milliseconds
      CAST(
        SPLIT_PART(speed_time, '.', 3) AS INTEGER
      )
    ) -- milliseconds
    END AS speed_time_ms, 
    mc.national_category, 
    mc.ifsc_category 
  FROM 
    athletes_personal_info api 
    JOIN monthly_competition mc ON mc.athlete_id = api.id 
  WHERE 
    bouldering LIKE '%/%'
) 
SELECT 
  cp.id,
  cp.sl_no,
  cp.athlete_name, 
  cp.profile_img,
  cp.date_of_birth, 
  cp.month, 
  cp.year, 
  cp.bouldering, 
  cp.lead_hold, 
  cp.lead_time, 
  cp.lead_time, 
  cp.ifsc_category, 
  cp.group 
FROM 
  cleaned_points cp 
WHERE 
  cp.group = '${group}' 
  AND cp.ifsc_category = '${ifsc}' 
  AND cp.month = '${month}' 
  AND cp.year = '${year}' 
order by 
  lead_hold DESC, 
  lead_time_ms ASC, 
  speed_time_ms ASC, 
  bouldering_value DESC
LIMIT  3
`
    return convertKeysToCamelCase((await pgClient.query(query)).rows)
  }

  async weeklyAthleteRankList(
    date: any = '',
    limit: any,
    offset: any,
    search: any = '',
    ifsc: any = 'all',
    national: string = 'all',
    gender: string = 'all',
  ) {
    const query = `
 WITH cleaned_points AS (
    SELECT
        api.id,
        api.sl_no,
        api.athlete_name,
        CASE 
        WHEN api.profile_img IS NOT NULL AND api.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', api.profile_img)
        ELSE ''
    END AS profile_img,
        api.gender,
        api.date_of_birth,
        wc.competition_date AS date,
        api.group AS athlete_group,
        wc.point AS point_value,
        wc.national_category,
        wc.ifsc_category
    FROM
        athletes_personal_info api
    JOIN
        weekly_competition wc ON wc.athlete_id = api.id
),
PointsByDate AS (
    SELECT
        id,
        athlete_name,
        profile_img,
        sl_no,
        gender,
        date_of_birth,
        athlete_group,
        date,
        point_value
    FROM
        cleaned_points
    GROUP BY
        id, athlete_name, date_of_birth, athlete_group, date, point_value, gender,sl_no,profile_img
)
SELECT
    id,
    athlete_name,
    profile_img,
    sl_no,
    gender,
    athlete_group,
    point_value,
    DATE_PART('year', AGE(date_of_birth)) AS real_age,
    CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM date_of_birth) AS INTEGER) AS age,
    date,
    national_category,
    ifsc_category
FROM
    cleaned_points
WHERE 
    date = '${date}'::date 
    AND athlete_name ILIKE '%${search || ''}%'
    ${ifsc !== 'all' ? `AND ifsc_category = '${ifsc}'` : ''} 
    ${gender !== 'all' ? `AND gender = '${gender}'` : ''} 
    ${national !== 'all' ? `AND national_category = '${national}'` : ''} 
ORDER BY
    point_value DESC
LIMIT '${limit}'
OFFSET '${offset}';
`
    const totalNumberOfAthletes: number =
      await this.weeklyTotalCountAthleteRankList(
        date,
        search,
        ifsc,
        national,
        gender,
      )
    const currentPage = Math.floor(Number(offset) / Number(limit)) + 1
    const rows = convertKeysToCamelCase((await pgClient.query(query)).rows)
    const listDetails = {
      totalItems: totalNumberOfAthletes,
      currentPage: currentPage,
      list: rows,
    }
    return listDetails
  }

  async weeklyTotalCountAthleteRankList(
    date: any = '',
    search: any = '',
    ifsc: any = 'all',
    national: any = 'all',
    gender: any = 'all',
  ) {
    const query = ` WITH cleaned_points AS (
    SELECT
        api.id,
        api.sl_no,
        api.gender,
        api.athlete_name,
        CASE 
        WHEN api.profile_img IS NOT NULL AND api.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', api.profile_img)
        ELSE ''
    END AS profile_img,
        api.date_of_birth,
        wc.competition_date as date,
        api.group AS athlete_group,
        wc.point AS point_value,
         wc.national_category,
        wc.ifsc_category
    FROM
        athletes_personal_info api
    JOIN
        weekly_competition wc
    ON
        wc.athlete_id = api.id
),
PointsByDate AS (
    SELECT
        id,
        sl_no, 
        athlete_name,
        gender,
        date_of_birth,
        athlete_group,
        profile_img,
        date,
        point_value
    FROM
        cleaned_points
    GROUP BY
        id, athlete_name, date_of_birth, athlete_group, date, point_value,gender,sl_no,profile_img
)
SELECT
    id,
    athlete_name,
    sl_no,
    athlete_group,
    profile_img,
    point_value,
    DATE_PART('year', AGE(date_of_birth)) AS real_age,
    CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM date_of_birth) AS INTEGER) AS age,
    date,
    national_category,
    ifsc_category
FROM
    cleaned_points
WHERE 
    date = '${date}'::date 
    AND athlete_name ILIKE '%${search}%'
    ${ifsc !== 'all' ? `AND ifsc_category = '${ifsc}'` : ''} 
     ${gender !== 'all' ? `AND gender = '${gender}'` : ''} 
    ${national !== 'all' ? `AND national_category = '${national}'` : ''} 
ORDER BY
    point_value DESC
`
    const rows = await pgClient.query(query)
    return rows.rows.length
  }

  async getMonthFilter() {
    const query = `
  SELECT DISTINCT EXTRACT(MONTH FROM competition_date)::INT AS month
FROM weekly_competition wc;
    `
    return (await pgClient.query(query)).rows.map(val => Number(val.month) - 1)
  }
  async getYearFilter() {
    const query = `
  SELECT DISTINCT EXTRACT(YEAR FROM competition_date)::INT AS year
FROM weekly_competition wc;
    `
    return (await pgClient.query(query)).rows.map(val => val.year)
  }

  async getWeekFilter() {
    const result = await db
      .select({ date: sql`DISTINCT ${weeklyCompetition.competitionDate}` })
      .from(weeklyCompetition)
    const dateFilters = result.map(val => val?.date)
    return dateFilters
  }

  async weeklyTrendByCentre(centre) {
    const query = sql`
    SELECT SUM(sc.point) AS total_point,
       ac.centre,sc.competition_date
FROM   athletes_personal_info api
       INNER JOIN athlete_centre ac
               ON api.centre = ac.id
       INNER JOIN weekly_competition sc
               ON sc.athlete_id = api.id
               WHERE ac.centre = ${centre}
GROUP  BY ac.centre,sc.competition_date;
`
    const details = convertKeysToCamelCase((await db.execute(query)).rows)
    const filter = await this.WeeklyTrendCentreFilters()
    return { filter, list: details }
  }

  async weekCentre() {
    const result = await db
      .select({ centre: sql`DISTINCT ${athleteCentre.centre}` })
      .from(weeklyCompetition)
      .leftJoin(athleteCentre, eq(weeklyCompetition.centre, athleteCentre.id))

    return result.map(result => result.centre).filter(value => value)
  }

  async WeeklyRadarByWeek(centres: string[], year: number, month: number) {
    const res = Promise.all(
      centres.map(async centre => {
        const query = `
   SELECT 
  SUM(sc.point) AS total_point, 
  ac.centre, 
  sc.competition_date 
FROM 
  athletes_personal_info api 
  INNER JOIN athlete_centre ac ON api.centre = ac.id 
  INNER JOIN weekly_competition sc ON sc.athlete_id = api.id 
WHERE 
  ac.centre = '${centre}' 
  AND EXTRACT(
    YEAR 
    FROM 
      sc.competition_date
  ) = '${year}' 
  and EXTRACT(
    MONTH 
    FROM 
      sc.competition_date
  ) = '${month}' 
GROUP BY 
  ac.centre, 
  sc.competition_date
    `
        const result = convertKeysToCamelCase(
          (await pgClient.query(query)).rows,
        )
        return {
          [centre]: result.map(val => ({
            competitionDate: val.competitionDate,
            totalPoint: Number(val.totalPoint),
          })),
        }
      }),
    )

    return res
  }

  async WeeklyRadarByMonth(centres: string[], year: number) {
    const res = Promise.all(
      centres.map(async centre => {
        const query = `
    SELECT 
        SUM(sc.point) AS total_point,
        ac.centre,
        EXTRACT(MONTH FROM sc.competition_date) AS month
    FROM 
        athletes_personal_info api
        INNER JOIN athlete_centre ac ON api.centre = ac.id
        INNER JOIN weekly_competition sc ON sc.athlete_id = api.id
    WHERE 
        ac.centre = '${centre}'AND EXTRACT(YEAR FROM sc.competition_date) = '${year}'
    GROUP BY 
        ac.centre,
        EXTRACT(MONTH FROM sc.competition_date)
    `
        const result = convertKeysToCamelCase(
          (await pgClient.query(query)).rows,
        )
        return {
          [centre]: result.map(val => ({
            month: Number(val.month) - 1,
            totalPoint: Number(val.totalPoint),
          })),
        }
      }),
    )

    return res
  }

  async WeeklyTrendCentreFilters() {
    const query = sql`
    SELECT DISTINCT(ac.centre) as centre
FROM   athletes_personal_info api
       INNER JOIN athlete_centre ac
               ON api.centre = ac.id
       INNER JOIN weekly_competition sc
               ON sc.athlete_id = api.id
GROUP  BY ac.centre,sc.competition_date
`
    const filters = (await db.execute(query)).rows.map(val => val?.centre)
    return filters
  }

  async weeklyGrowthPerMonthOfAthlete(id, year = new Date().getFullYear()) {
    const query = `
   SELECT 
    EXTRACT(MONTH FROM competition_date) AS month,
    EXTRACT(YEAR FROM competition_date) AS year,
    SUM(wc.point) AS total_points
FROM 
    weekly_competition wc
WHERE 
    athlete_id = '${id}' AND EXTRACT(YEAR FROM competition_date) = '${year}'
GROUP BY 
    EXTRACT(MONTH FROM competition_date), EXTRACT(YEAR FROM competition_date)
ORDER BY 
    month, year`
    const details = convertKeysToCamelCase(
      (await pgClient.query(query)).rows.map(val => ({
        ...val,
        month: Number(val.month) - 1,
      })),
    )
    return details
  }

  async weeklyGrowthPerYearOfAthlete(id) {
    const query = `
   SELECT 
    EXTRACT(YEAR FROM competition_date) AS year,
    SUM(wc.point) AS total_points
FROM 
    weekly_competition wc
WHERE 
    athlete_id = '${id}' 
GROUP BY 
     EXTRACT(YEAR FROM competition_date)
ORDER BY 
     EXTRACT(YEAR FROM competition_date)`
    const details = convertKeysToCamelCase((await pgClient.query(query)).rows)
    return details
  }

  async weeklyAthleteList(id, year) {
    const yearVal = year ? String(year) : new Date().getFullYear().toString()
    const query = `SELECT 
  api.athlete_name, 
    api.sl_no, 
 ARRAY_AGG(DISTINCT jsonb_build_object(
            'coach', c.coach_name
        )) AS coaches,
  api.gender, 
  wc.group,
  ac.centre, 
  api.date_of_birth, 
   DATE_PART('year', AGE(date_of_birth)) AS real_age,
    CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM date_of_birth) AS INTEGER) AS competition_age, 
  wc.point AS points, 
  wc.competition_date AS date, 
  wc.national_category,
   wc.ifsc_category
FROM 
  athletes_personal_info api 
  INNER JOIN weekly_competition wc ON wc.athlete_id = api.id 
  INNER JOIN athlete_centre ac ON ac.id = wc.centre 
  INNER JOIN coach c ON c.id = ANY(ARRAY(SELECT CAST(jsonb_array_elements_text(wc.coach) AS uuid)))
WHERE api.id = '${id}' AND EXTRACT(YEAR FROM wc.competition_date) = '${yearVal}'
GROUP BY 
  api.athlete_name, 
  api.gender, 
    api.sl_no, 
  api.date_of_birth, 
  ac.centre,
  wc.point,
  wc.competition_date,
  wc.national_category,
  wc.ifsc_category,
  wc.group;
`
    const rows = (await pgClient.query(query)).rows
    return convertKeysToCamelCase(
      rows.map((val: any) => ({
        ...val,
        coaches: val.coaches.map(v => v.coach),
      })),
    )
  }

  async monthlyAthleteList(id, yearVal = '') {
    const year = yearVal ? yearVal : new Date().getFullYear()
    const query = `SELECT 
  api.athlete_name,
    api.sl_no, 
 ARRAY_AGG(DISTINCT jsonb_build_object(
            'coach', c.coach_name
        )) AS coaches,
  api.gender, 
  mc.group,
  ac.centre, 
  api.date_of_birth, 
   DATE_PART('year', AGE(date_of_birth)) AS real_age,
    CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM date_of_birth) AS INTEGER) AS competition_age, 
  mc.lead_hold, 
  mc.year,
  mc.month,
  mc.lead_time, 
  mc.speed_time, 
  mc.bouldering, 
  mc.national_category,
  mc.ifsc_category
FROM 
  athletes_personal_info api 
  LEFT JOIN monthly_competition mc ON mc.athlete_id = api.id 
  LEFT JOIN athlete_centre ac ON ac.id = mc.centre 
  LEFT JOIN coach c ON c.id = ANY(ARRAY(SELECT CAST(jsonb_array_elements_text(mc.coach) AS uuid)))
WHERE api.id = '${id}' AND mc.year = '${year}'
GROUP BY 
  api.athlete_name, 
  api.gender, 
    api.sl_no, 
  api.date_of_birth, 
  ac.centre,
  mc.group,
  mc.lead_hold,
  mc.lead_time,
  mc.speed_time,
  mc.bouldering,
  mc.year,
  mc.national_category,
  mc.ifsc_category,
  mc.month;
`
    const rows = (await pgClient.query(query)).rows
    return convertKeysToCamelCase(
      rows.map((val: any) => ({
        ...val,
        coaches: val.coaches.map(v => v.coach),
      })),
    )
  }
}

export const weeklyHelper = new WeeklyHelper()
