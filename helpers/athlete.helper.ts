import {
  academyClimbingAttendance,
  athleteAttendance,
  athleteCentre,
  athletesPersonalInfo,
  coach,
  food,
  massageAttendance,
  medalTally,
  monthlyCompetition,
  physioAttendance,
  sAndCAttendance,
  weeklyCompetition,
} from '../database/postgres/models'
import { db, pgClient } from '../database'
import { sql, eq, and, inArray, or } from 'drizzle-orm'
import {
  convertKeysToCamelCase,
  dbFilters,
  getFilePreviewUrl,
  rawFilters,
} from '../utils'
import { SERVER_CONFIG } from '../config'
class AthleteHelper {
  async getTotalCountAthletesOfMonthlyComp(filter: any, group: any, body: any) {
    const filters = dbFilters(body)

    const sortingDetails =
      typeof filter?.sort === 'string'
        ? [filter?.sort]
        : filter?.sort
          ? filter?.sort
          : []
    const orderByClauses = []
    if (sortingDetails.includes('leadTime')) {
      orderByClauses.push(
        sql`NULLIF(REGEXP_REPLACE(${monthlyCompetition.leadTime}, '[^0-9]', '', 'g'), '')::INTEGER DESC NULLS LAST`,
      )
    } else {
      sql`TRUE`
    }
    if (sortingDetails.includes('speedTime')) {
      orderByClauses.push(
        sql`NULLIF(REGEXP_REPLACE(${monthlyCompetition.speedTime}, '[^0-9]', '', 'g'), '')::INTEGER DESC NULLS LAST`,
      )
    } else {
      sql`TRUE`
    }
    if (sortingDetails.includes('leadHold')) {
      orderByClauses.push(sql`${monthlyCompetition.leadHold} DESC`)
    } else {
      sql`TRUE`
    }
    if (sortingDetails.includes('bouldering')) {
      orderByClauses.push(
        sql`CAST(
    CASE 
      WHEN ${monthlyCompetition.bouldering} = '0' THEN 0
      ELSE 
        CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 1)), '') AS FLOAT) /
        CASE 
          WHEN TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)) = '' THEN 1
          ELSE CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)), '') AS FLOAT)
        END
    END 
  AS INTEGER) DESC`,
      )
    } else {
      sql`TRUE`
    }
    const items = await db
      .select({
        id: athletesPersonalInfo.id,
        coaches: sql`ARRAY_AGG(DISTINCT coach.coach_name)`,
        slNo: athletesPersonalInfo.slNo,
        centre: athleteCentre.centre,
        group: monthlyCompetition.group,
        profileImg: sql`CASE 
                  WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
                  THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
                  ELSE '' 
                END`,
        athleteName: athletesPersonalInfo.athleteName,
        leadHold: monthlyCompetition.leadHold,
        bouldering: monthlyCompetition.bouldering,
        leadTime: monthlyCompetition.leadTime,
        speedTime: monthlyCompetition.speedTime,
        month: monthlyCompetition.month,
        year: monthlyCompetition.year,
        nationalCategory: monthlyCompetition.nationalCategory,
        ifscCategory: monthlyCompetition.ifscCategory,
      })
      .from(monthlyCompetition)
      .innerJoin(athleteCentre, eq(athleteCentre.id, monthlyCompetition.centre))
      .innerJoin(
        sql`jsonb_array_elements_text(${monthlyCompetition.coach}) AS coach_id`,
        sql`true`,
      )
      .innerJoin(coach, eq(coach.id, sql`coach_id::UUID`))
      .innerJoin(
        athletesPersonalInfo,
        eq(monthlyCompetition.athleteId, athletesPersonalInfo.id),
      )
      .where(
        and(
          group ? eq(monthlyCompetition.group, group) : sql`TRUE`,
          filter?.speedTime
            ? inArray(
                monthlyCompetition.speedTime,
                Array.isArray(filter.speedTime)
                  ? filter.speedTime.map(Number)
                  : [Number(filter.speedTime)],
              )
            : sql`TRUE`,
          filter?.gender
            ? eq(athletesPersonalInfo.gender, filter.gender)
            : sql`TRUE`,
          filter?.centre ? eq(athleteCentre.centre, filter.centre) : sql`TRUE`,
          filter?.month
            ? eq(monthlyCompetition.month, Number(filter.month))
            : sql`TRUE`,
          filter?.year ? eq(monthlyCompetition.year, filter.year) : sql`TRUE`,
          filter?.search
            ? or(
                sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.search + '%'} `,
                sql`${athleteCentre.centre} ILIKE ${'%' + filter.search + '%'} `,
                sql` ${coach.coach} ILIKE ${'%' + filter.search + '%'}`,
              )
            : sql`TRUE`,
          filter?.athleteName
            ? sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.athleteName + '%'}`
            : sql`TRUE`,
          filter?.coach
            ? sql`${coach.coach} ILIKE ${'%' + filter.coach + '%'}`
            : sql`TRUE`,
          filter?.centre
            ? sql`${athleteCentre.centre} ILIKE ${'%' + filter.centre + '%'}`
            : sql`TRUE`,
          ...filters,
        ),
      )
      .groupBy(
        athletesPersonalInfo.id,
        athleteCentre.centre,
        athletesPersonalInfo.profileImg,
        athletesPersonalInfo.athleteName,
        monthlyCompetition.leadHold,
        monthlyCompetition.bouldering,
        monthlyCompetition.leadTime,
        monthlyCompetition.speedTime,
        monthlyCompetition.month,
        monthlyCompetition.year,
        monthlyCompetition.group,
        monthlyCompetition.nationalCategory,
        monthlyCompetition.ifscCategory,
        monthlyCompetition.coach,
      )
      .orderBy(...orderByClauses)

    const totalCount: any = items.length
    return Number(totalCount)
  }

  async getAthletePersonalDetails(id) {
    const items = await db
      .select({
        id: athletesPersonalInfo.id,
        slNo: athletesPersonalInfo.slNo,
        realAge: sql`DATE_PART('year', AGE(${athletesPersonalInfo.dateOfBirth}))`,
        competitionAge: sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`,
        coaches: sql`ARRAY_AGG(DISTINCT coach.coach_name)`,
        centre: athleteCentre.centre,
        gender: athletesPersonalInfo.gender,
        dob: athletesPersonalInfo.dateOfBirth,
        group: athletesPersonalInfo.group,
        profileImg: sql`CASE 
                  WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
                  THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
                  ELSE '' 
                END`,
        bloodGroup: athletesPersonalInfo.bloodGroup,
        athleteName: athletesPersonalInfo.athleteName,
        nationalCategory: sql`
            COALESCE(
              (
                SELECT category
                FROM categories
                WHERE categories.type = 'national'
                  AND categories.group = ${athletesPersonalInfo.group}
                  AND (
                    -- Check if competitionAge matches exactly
                    age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    OR
                    -- If competitionAge is greater than the maximum age, pick the highest category
                    age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'national'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                    OR
                    -- If competitionAge is less than the minimum age, pick the lowest category
                    age = (
                      SELECT MIN(age)
                      FROM categories
                      WHERE categories.type = 'national'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                  )
                ORDER BY
                  CASE
                    -- Prefer exact match first
                    WHEN age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    THEN 1
                    -- Then prefer maximum age category if competitionAge exceeds maximum
                    WHEN age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'national'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                    THEN 2
                    -- Finally prefer minimum age category if competitionAge is below minimum
                    ELSE 3
                  END
                LIMIT 1
              ),
              'Default National Category'
            )`.as('national_category'),
        ifscCategory: sql`
            COALESCE(
              (
                SELECT category
                FROM categories
                WHERE categories.type = 'ifsc'
                  AND categories.group = ${athletesPersonalInfo.group}
                  AND (
                    -- Check if competitionAge matches exactly
                    age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    OR
                    -- If competitionAge is greater than the maximum age, pick the highest category
                    age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'ifsc'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                    OR
                    -- If competitionAge is less than the minimum age, pick the lowest category
                    age = (
                      SELECT MIN(age)
                      FROM categories
                      WHERE categories.type = 'ifsc'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                    OR
                    -- Check for the next lower age category
                    age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'ifsc'
                        AND categories.group = ${athletesPersonalInfo.group}
                        AND age < ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    )
                  )
                ORDER BY
                  CASE
                    -- Prefer exact match first
                    WHEN age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    THEN 1
                    -- Then prefer maximum age category if competitionAge exceeds maximum
                    WHEN age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'ifsc'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                    THEN 2
                    -- Then prefer minimum age category if competitionAge is below minimum
                    WHEN age = (
                      SELECT MIN(age)
                      FROM categories
                      WHERE categories.type = 'ifsc'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                    THEN 3
                    -- Finally prefer the next lower age category
                    ELSE 4
                  END
                LIMIT 1
              ),
              'Default IFSC Category'
            )`.as('ifsc_category'),
      })
      .from(athletesPersonalInfo)
      .leftJoin(
        athleteCentre,
        eq(athleteCentre.id, athletesPersonalInfo.centre),
      )
      .leftJoin(
        sql`jsonb_array_elements_text(${athletesPersonalInfo.coach}) AS coach_id`,
        sql`true`,
      )
      .leftJoin(coach, eq(coach.id, sql`coach_id::UUID`))
      .where(eq(athletesPersonalInfo.id, id))
      .groupBy(
        athletesPersonalInfo.id,
        athletesPersonalInfo.slNo,
        athleteCentre.centre,
        athletesPersonalInfo.gender,
        athletesPersonalInfo.dateOfBirth,
        athletesPersonalInfo.group,
        athletesPersonalInfo.bloodGroup,
        athletesPersonalInfo.athleteName,
      )

    return convertKeysToCamelCase(items)
  }

  async getAthletePersonalList(filter, limit, group, offset, body: any = []) {
    const filters = dbFilters(body)

    const sortingDetails =
      typeof filter?.sort === 'string'
        ? [filter?.sort]
        : filter?.sort
          ? filter?.sort
          : []
    const orderByClauses = []

    if (sortingDetails.includes('real-age')) {
      orderByClauses.push(
        sql`DATE_PART('year', AGE(${athletesPersonalInfo.dateOfBirth}))::INTEGER DESC NULLS LAST`,
      )
    } else {
      sql`TRUE`
    }

    if (sortingDetails.includes('competition-age')) {
      orderByClauses.push(
        sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER) DESC NULLS LAST`,
      )
    } else {
      sql`TRUE`
    }

    const items = await db
      .select({
        id: athletesPersonalInfo.id,
        slNo: athletesPersonalInfo.slNo,
        realAge: sql`DATE_PART('year', AGE(${athletesPersonalInfo.dateOfBirth}))`,
        competitionAge: sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`,
        coaches: sql`ARRAY_AGG(DISTINCT coach.coach_name)`,
        gender: athletesPersonalInfo.gender,
        centre: athleteCentre.centre,
        dob: athletesPersonalInfo.dateOfBirth,
        group: athletesPersonalInfo.group,
        profileImg: sql`CASE 
                  WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
                  THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
                  ELSE '' 
                END`,
        bloodGroup: athletesPersonalInfo.bloodGroup,
        athleteName: athletesPersonalInfo.athleteName,
        nationalCategory: sql`
            COALESCE(
              (
                SELECT category
                FROM categories
                WHERE categories.type = 'national'
                  AND categories.group = ${athletesPersonalInfo.group}
                  AND (
                    -- Check if competitionAge matches exactly
                    age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    OR
                    -- If competitionAge is greater than the maximum age, pick the highest category
                    age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'national'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                    OR
                    -- If competitionAge is less than the minimum age, pick the lowest category
                    age = (
                      SELECT MIN(age)
                      FROM categories
                      WHERE categories.type = 'national'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                  )
                ORDER BY
                  CASE
                    -- Prefer exact match first
                    WHEN age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    THEN 1
                    -- Then prefer maximum age category if competitionAge exceeds maximum
                    WHEN age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'national'
                        AND categories.group = ${athletesPersonalInfo.group}
                    )
                    THEN 2
                    -- Finally prefer minimum age category if competitionAge is below minimum
                    ELSE 3
                  END
                LIMIT 1
              ),
              'Default National Category'
            )`.as('national_category'),
        ifscCategory: sql`
            COALESCE(
              (
                SELECT category
                FROM categories
                WHERE categories.type = 'ifsc'
                  AND categories.group =${athletesPersonalInfo.group}
                  AND (
                    -- Check if competitionAge matches exactly
                    age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    OR
                    -- If competitionAge is greater than the maximum age, pick the highest category
                    age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'ifsc'
                        AND categories.group =${athletesPersonalInfo.group}
                    )
                    OR
                    -- If competitionAge is less than the minimum age, pick the lowest category
                    age = (
                      SELECT MIN(age)
                      FROM categories
                      WHERE categories.type = 'ifsc'
                        AND categories.group =${athletesPersonalInfo.group}
                    )
                  )
                ORDER BY
                  CASE
                    -- Prefer exact match first
                    WHEN age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
                    THEN 1
                    -- Then prefer maximum age category if competitionAge exceeds maximum
                    WHEN age = (
                      SELECT MAX(age)
                      FROM categories
                      WHERE categories.type = 'ifsc'
                        AND categories.group =${athletesPersonalInfo.group}
                    )
                    THEN 2
                    -- Finally prefer minimum age category if competitionAge is below minimum
                    ELSE 3
                  END
                LIMIT 1
              ),
              'Default IFSC Category'
            )`.as('ifsc_category'),
      })
      .from(athletesPersonalInfo)
      .innerJoin(
        athleteCentre,
        eq(athleteCentre.id, athletesPersonalInfo.centre),
      )
      .innerJoin(
        sql`jsonb_array_elements_text(${athletesPersonalInfo.coach}) AS coach_id`,
        sql`true`,
      )
      .innerJoin(coach, eq(coach.id, sql`coach_id::UUID`))
      .where(
        and(
          group ? eq(athletesPersonalInfo.group, group) : sql`TRUE`,
          filter?.gender
            ? eq(athletesPersonalInfo.gender, filter.gender)
            : sql`TRUE`,
          filter?.centre ? eq(athleteCentre.centre, filter.centre) : sql`TRUE`,
          filter?.search
            ? or(
                sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.search + '%'} `,
                sql`${athleteCentre.centre} ILIKE ${'%' + filter.search + '%'} `,
                sql` ${coach.coach} ILIKE ${'%' + filter.search + '%'}`,
              )
            : sql`TRUE`,
          filter?.athleteName
            ? sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.athleteName + '%'}`
            : sql`TRUE`,
          filter?.coach
            ? sql`${coach.coach} ILIKE ${'%' + filter.coach + '%'}`
            : sql`TRUE`,
          filter?.centre
            ? sql`${athleteCentre.centre} ILIKE ${'%' + filter.centre + '%'}`
            : sql`TRUE`,
          ...filters,
        ),
      )
      .groupBy(
        athletesPersonalInfo.id,
        athletesPersonalInfo.profileImg,
        athletesPersonalInfo.athleteName,
        athletesPersonalInfo.gender,
        athleteCentre.centre,
        athletesPersonalInfo.dateOfBirth,
        athletesPersonalInfo.group,
        athletesPersonalInfo.bloodGroup,
        athletesPersonalInfo.athleteName,
      )
      .orderBy(...orderByClauses, sql`${athletesPersonalInfo.slNo}`)
      .limit(Number(limit))
      .offset(Number(offset))
    const totalNumberOfAthletes: number =
      await this.getTotalAthletePersonalLength(filter, group, body)
    const currentPage = Math.floor(Number(offset) / Number(limit)) + 1
    const listDetails = {
      totalItems: totalNumberOfAthletes,
      currentPage: currentPage,
      list: items,
    }

    return listDetails
  }

  async getTotalAthletePersonalLength(filter, group, body: any) {
    const filters = dbFilters(body)
    const hasCoachFilter = body.some(val => val?.field === 'coach')
    const hasCenterFilter = body.some(val => val?.field === 'centre')
    const sortingDetails =
      typeof filter?.sort === 'string'
        ? [filter?.sort]
        : filter?.sort
          ? filter?.sort
          : []
    const orderByClauses = []

    if (sortingDetails.includes('real-age')) {
      orderByClauses.push(
        sql`DATE_PART('year', AGE(${athletesPersonalInfo.dateOfBirth}))::INTEGER DESC NULLS LAST`,
      )
    }

    if (sortingDetails.includes('competition-age')) {
      orderByClauses.push(
        sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER) DESC NULLS LAST`,
      )
    }

    // Base query (before joins)
    let query: any = db
      .select({
        id: athletesPersonalInfo.id,
        slNo: athletesPersonalInfo.slNo,
        realAge: sql`DATE_PART('year', AGE(${athletesPersonalInfo.dateOfBirth}))`,
        competitionAge: sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`,
        gender: athletesPersonalInfo.gender,
        centre: athletesPersonalInfo.centre,
        dob: athletesPersonalInfo.dateOfBirth,
        group: athletesPersonalInfo.group,
        profileImg: sql`
    CASE 
      WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
      THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
      ELSE '' 
    END`,
        bloodGroup: athletesPersonalInfo.bloodGroup,
        athleteName: athletesPersonalInfo.athleteName,
        nationalCategory: sql`
    COALESCE(
      (
        SELECT category
        FROM categories
        WHERE categories.type = 'national'
          AND categories.group = ${athletesPersonalInfo.group}
          AND (
            age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
            OR age = (SELECT MAX(age) FROM categories WHERE categories.type = 'national' AND categories.group = ${athletesPersonalInfo.group})
            OR age = (SELECT MIN(age) FROM categories WHERE categories.type = 'national' AND categories.group = ${athletesPersonalInfo.group})
          )
        ORDER BY
          CASE
            WHEN age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
            THEN 1
            WHEN age = (SELECT MAX(age) FROM categories WHERE categories.type = 'national' AND categories.group = ${athletesPersonalInfo.group})
            THEN 2
            ELSE 3
          END
        LIMIT 1
      ),
      'Default National Category'
    )`.as('national_category'),
        ifscCategory: sql`
    COALESCE(
      (
        SELECT category
        FROM categories
        WHERE categories.type = 'ifsc'
          AND categories.group = ${athletesPersonalInfo.group}
          AND (
            age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
            OR age = (SELECT MAX(age) FROM categories WHERE categories.type = 'ifsc' AND categories.group = ${athletesPersonalInfo.group})
            OR age = (SELECT MIN(age) FROM categories WHERE categories.type = 'ifsc' AND categories.group = ${athletesPersonalInfo.group})
          )
        ORDER BY
          CASE
            WHEN age = ${sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER)`}
            THEN 1
            WHEN age = (SELECT MAX(age) FROM categories WHERE categories.type = 'ifsc' AND categories.group = ${athletesPersonalInfo.group})
            THEN 2
            ELSE 3
          END
        LIMIT 1
      ),
      'Default IFSC Category'
    )`.as('ifsc_category'),
      })
      .from(athletesPersonalInfo)

    // **Dynamically add necessary joins**
    const joins = []

    if (hasCenterFilter || filter.search) {
      joins.push({
        name: 'centreJoin',
        apply: () =>
          query.innerJoin(
            athleteCentre,
            eq(athleteCentre.id, athletesPersonalInfo.centre),
          ),
      })
    }

    if (hasCoachFilter || filter?.search) {
      joins.push({
        name: 'coachJoin',
        apply: () =>
          query
            .innerJoin(
              sql`jsonb_array_elements_text(${athletesPersonalInfo.coach}) AS coach_id`,
              sql`true`,
            )
            .innerJoin(coach, eq(coach.id, sql`coach_id::UUID`)),
      })
    }

    // **Apply joins dynamically**
    joins.forEach(join => join.apply())

    // **Apply filtering conditions**
    query = query.where(
      and(
        group ? eq(athletesPersonalInfo.group, group) : sql`TRUE`,
        filter?.gender
          ? eq(athletesPersonalInfo.gender, filter.gender)
          : sql`TRUE`,
        filter?.centre ? eq(athleteCentre.centre, filter.centre) : sql`TRUE`,
        filter?.search
          ? or(
              sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.search + '%'}`,
              sql`${athleteCentre.centre} ILIKE ${'%' + filter.search + '%'}`,
              joins.some(join => join.name === 'coachJoin') // Only filter if coach join exists
                ? sql`${coach.coach} ILIKE ${'%' + filter.search + '%'}`
                : sql`TRUE`,
            )
          : sql`TRUE`,
        filter?.athleteName
          ? sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.athleteName + '%'}`
          : sql`TRUE`,
        filter?.coach
          ? joins.some(join => join.name === 'coachJoin') // Only filter if coach join exists
            ? sql`${coach.coach} ILIKE ${'%' + filter.coach + '%'}`
            : sql`TRUE`
          : sql`TRUE`,
        ...filters,
      ),
    )

    // **Group & order the results**
    query = query
      .groupBy(
        athletesPersonalInfo.id,
        athletesPersonalInfo.profileImg,
        athletesPersonalInfo.athleteName,
        athletesPersonalInfo.gender,
        athletesPersonalInfo.centre,
        athletesPersonalInfo.dateOfBirth,
        athletesPersonalInfo.group,
        athletesPersonalInfo.bloodGroup,
      )
      .orderBy(...orderByClauses, sql`${athletesPersonalInfo.slNo}`)

    // **Execute the query**
    const items = await query

    return items.length
  }

  async getAthletesWithMonthlyCompetitionList(
    limit: number,
    offset: number,
    filter: any,
    group: string,
    body: any = [],
  ) {
    const sortingDetails =
      typeof filter?.sort === 'string'
        ? [filter?.sort]
        : filter?.sort
          ? filter?.sort
          : []
    const orderByClauses = []
    if (sortingDetails.includes('leadTime')) {
      orderByClauses.push(
        sql`(
        (CAST(SPLIT_PART(${monthlyCompetition.leadTime}, '.', 1) AS INTEGER) * 60000) +  -- minutes to milliseconds
        (CAST(SPLIT_PART(${monthlyCompetition.leadTime}, '.', 2) AS INTEGER) * 1000) +   -- seconds to milliseconds
        (CAST(SPLIT_PART(${monthlyCompetition.leadTime}, '.', 3) AS INTEGER))            -- milliseconds
      ) ASC`,
      )
    } else {
      sql`TRUE`
    }

    if (sortingDetails.includes('speedTime')) {
      orderByClauses.push(
        sql`(
        (CAST(SPLIT_PART(${monthlyCompetition.speedTime}, '.', 1) AS INTEGER) * 60000) +  -- minutes to milliseconds
        (CAST(SPLIT_PART(${monthlyCompetition.speedTime}, '.', 2) AS INTEGER) * 1000) +   -- seconds to milliseconds
        (CAST(SPLIT_PART(${monthlyCompetition.speedTime}, '.', 3) AS INTEGER))            -- milliseconds
      ) ASC`,
      )
    } else {
      sql`TRUE`
    }

    if (sortingDetails.includes('leadHold')) {
      orderByClauses.push(sql`${monthlyCompetition.leadHold} DESC`)
    } else {
      sql`TRUE`
    }

    if (sortingDetails.includes('bouldering')) {
      orderByClauses.push(
        sql`CAST(
    CASE 
      WHEN ${monthlyCompetition.bouldering} = '0' THEN 0
      ELSE 
        CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 1)), '') AS FLOAT) /
        CASE 
          WHEN TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)) = '' THEN 1
          ELSE CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)), '') AS FLOAT)
        END
    END 
  AS INTEGER) DESC`,
      )
    } else {
      sql`TRUE`
    }

    if (sortingDetails.includes('real-age')) {
      orderByClauses.push(
        sql`DATE_PART('year', AGE(${athletesPersonalInfo.dateOfBirth}))::INTEGER DESC NULLS LAST`,
      )
    } else {
      sql`TRUE`
    }
    if (sortingDetails.includes('competition-age')) {
      orderByClauses.push(
        sql`CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM ${athletesPersonalInfo.dateOfBirth}) AS INTEGER) DESC NULLS LAST`,
      )
    } else {
      sql`TRUE`
    }

    const filters = dbFilters(body)
    if (
      body.some(
        item =>
          item.field === 'bouldering' ||
          item.field === 'speedTime' ||
          item.field === 'leadHold',
      )
    ) {
      const dbSelector = monthlyCompetition
      if (body.some(item => item.field === 'bouldering')) {
        const filter = body.find(item => item.field === 'bouldering')
        if (filter.operator === 'equals' && dbSelector) {
          return sql`CAST(
    CASE 
      WHEN ${monthlyCompetition.bouldering} = '0' THEN 0
      ELSE 
        CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 1)), '') AS FLOAT) /
        CASE 
          WHEN TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)) = '' THEN 1
          ELSE CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)), '') AS FLOAT)
        END
    END 
  AS INTEGER)  = ${String(filter.value).toLowerCase()}`
        } else if (filter.operator === 'notEquals' && dbSelector) {
          return sql`CAST(
    CASE 
      WHEN ${monthlyCompetition.bouldering} = '0' THEN 0
      ELSE 
        CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 1)), '') AS FLOAT) /
        CASE 
          WHEN TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)) = '' THEN 1
          ELSE CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)), '') AS FLOAT)
        END
    END 
  AS INTEGER)  != ${String(filter.value).toLowerCase()}`
        } else if (filter.operator === 'lessThan' && dbSelector) {
          return sql`CAST(
    CASE 
      WHEN ${monthlyCompetition.bouldering} = '0' THEN 0
      ELSE 
        CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 1)), '') AS FLOAT) /
        CASE 
          WHEN TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)) = '' THEN 1
          ELSE CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)), '') AS FLOAT)
        END
    END 
  AS INTEGER)  < ${String(filter.value).toLowerCase()}`
        } else if (filter.operator === 'greaterThan' && dbSelector) {
          return sql`CAST(
    CASE 
      WHEN ${monthlyCompetition.bouldering} = '0' THEN 0
      ELSE 
        CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 1)), '') AS FLOAT) /
        CASE 
          WHEN TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)) = '' THEN 1
          ELSE CAST(NULLIF(TRIM(SPLIT_PART(${monthlyCompetition.bouldering}, '/', 2)), '') AS FLOAT)
        END
    END 
  AS INTEGER)  > ${String(filter.value).toLowerCase()}`
        }
      }
      if (body.some(item => item.field === 'speedTime')) {
        filters.push(sql`${dbSelector.speedTime} IS NOT NULL`)
      }
      if (body.some(item => item.field === 'leadHold')) {
        filters.push(sql`${dbSelector.leadHold} IS NOT NULL`)
      }
    }

    const items = await db
      .select({
        id: athletesPersonalInfo.id,
        slNo: athletesPersonalInfo.slNo,
        coaches: sql`ARRAY_AGG(DISTINCT coach.coach_name)`,
        centre: athleteCentre.centre,
        group: monthlyCompetition.group,
        profileImg: sql`CASE 
                  WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
                  THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
                  ELSE '' 
                END`,
        athleteName: athletesPersonalInfo.athleteName,
        leadHold: monthlyCompetition.leadHold,
        bouldering: monthlyCompetition.bouldering,
        leadTime: monthlyCompetition.leadTime,
        speedTime: monthlyCompetition.speedTime,
        month: monthlyCompetition.month,
        year: monthlyCompetition.year,
        nationalCategory: monthlyCompetition.nationalCategory,
        ifscCategory: monthlyCompetition.ifscCategory,
      })
      .from(monthlyCompetition)
      .innerJoin(athleteCentre, eq(athleteCentre.id, monthlyCompetition.centre))
      .innerJoin(
        sql`jsonb_array_elements_text(${monthlyCompetition.coach}) AS coach_id`,
        sql`true`,
      )
      .innerJoin(coach, eq(coach.id, sql`coach_id::UUID`))
      .innerJoin(
        athletesPersonalInfo,
        eq(monthlyCompetition.athleteId, athletesPersonalInfo.id),
      )
      .where(
        and(
          group ? eq(monthlyCompetition.group, group) : sql`TRUE`,
          filter?.speedTime
            ? inArray(
                monthlyCompetition.speedTime,
                Array.isArray(filter.speedTime)
                  ? filter.speedTime.map(Number)
                  : [Number(filter.speedTime)],
              )
            : sql`TRUE`,
          filter?.gender
            ? eq(athletesPersonalInfo.gender, filter.gender)
            : sql`TRUE`,
          filter?.centre ? eq(athleteCentre.centre, filter.centre) : sql`TRUE`,
          filter?.month
            ? eq(monthlyCompetition.month, Number(filter.month))
            : sql`TRUE`,
          filter?.year ? eq(monthlyCompetition.year, filter.year) : sql`TRUE`,
          filter?.search
            ? or(
                sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.search + '%'} `,
                sql`${athleteCentre.centre} ILIKE ${'%' + filter.search + '%'} `,
                sql` ${coach.coach} ILIKE ${'%' + filter.search + '%'}`,
              )
            : sql`TRUE`,
          filter?.athleteName
            ? sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.athleteName + '%'}`
            : sql`TRUE`,
          filter?.coach
            ? sql`${coach.coach} ILIKE ${'%' + filter.coach + '%'}`
            : sql`TRUE`,
          filter?.centre
            ? sql`${athleteCentre.centre} ILIKE ${'%' + filter.centre + '%'}`
            : sql`TRUE`,
          ...filters,
        ),
      )
      .groupBy(
        athletesPersonalInfo.id,
        athleteCentre.centre,
        athletesPersonalInfo.profileImg,
        athletesPersonalInfo.athleteName,
        monthlyCompetition.leadHold,
        monthlyCompetition.bouldering,
        monthlyCompetition.leadTime,
        monthlyCompetition.speedTime,
        monthlyCompetition.month,
        monthlyCompetition.year,
        monthlyCompetition.group,
        monthlyCompetition.nationalCategory,
        monthlyCompetition.ifscCategory,
      )
      .orderBy(...orderByClauses)
      .limit(Number(limit))
      .offset(Number(offset))

    const totalNumberOfAthletes: number =
      await this.getTotalCountAthletesOfMonthlyComp(filter, group, body)
    const currentPage = Math.floor(Number(offset) / Number(limit)) + 1

    return {
      totalItems: totalNumberOfAthletes,
      currentPage: currentPage,
      list: items,
    }
  }

  async monthAndYearFilterForMonthlyCompetition() {
    const month = await db
      .select({ month: sql`DISTINCT(${monthlyCompetition.month})` })
      .from(monthlyCompetition)
    const year = await db
      .select({ year: sql`DISTINCT(${monthlyCompetition.year})` })
      .from(monthlyCompetition)
    return {
      year: year.map(val => val.year),
      month: month.map(val => val.month),
    }
  }

  async totalNumberOfCentreDetails(
    group: any,
    filter: { sort: string; coach: any; search: string },
  ) {
    const orderByClause = filter?.sort
      ? filter?.sort === 'attendance'
        ? sql`ORDER BY centreTotalAttendance DESC`
        : filter?.sort === 'athletes'
          ? sql`ORDER BY totalAthletes DESC`
          : filter?.sort === 'medals'
            ? sql`ORDER BY centreTotalMedals DESC`
            : sql``
      : sql``
    const sqlQuery = sql`
WITH AthleteTotalAttendance AS (
  SELECT
    athlete_attendance.athlete_id AS athleteId,
    SUM(attendance) AS totalAttendance
  FROM athlete_attendance
  GROUP BY athlete_id
),
AthleteTotalMedals AS (
  SELECT
    league_details.athlete_id AS athleteId,
    SUM(gold + silver + bronze) AS totalMedals
  FROM league_details
  GROUP BY league_details.athlete_id
),
CentreTotalAttendance AS (
  SELECT
    ac.id AS centre_id,
    ac.centre AS centreName,
    COUNT(DISTINCT api.id) AS totalAthletes,
    COALESCE(SUM(ata.totalAttendance), 0) AS centreTotalAttendance,
    COALESCE(SUM(atm.totalMedals), 0) AS centreTotalMedals,
    COALESCE(ARRAY_AGG(DISTINCT c.coach_name)) AS coachNames
  FROM athlete_centre ac
  LEFT JOIN athletes_personal_info api ON api.centre = ac.id
  LEFT JOIN AthleteTotalAttendance ata ON ata.athleteId = api.id
  LEFT JOIN AthleteTotalMedals atm ON atm.athleteId = api.id
  LEFT JOIN jsonb_array_elements_text(api.coach) AS coach_id ON true
  LEFT JOIN coach c ON c.id = coach_id::UUID
  WHERE api.group = ${group}
  GROUP BY ac.id, ac.centre
)
SELECT
  centreName as centre_name,
  totalAthletes as total_athletes,
  centreTotalAttendance as centre_total_attendance,
  centreTotalMedals as centre_total_medals,
  coachNames as coach_names
FROM CentreTotalAttendance
WHERE (${filter?.coach ? sql`${filter?.coach} = ANY (coachNames)` : sql`TRUE`})
  AND (${filter?.search ? sql`centreName ILIKE ${'%' + filter.search + '%'}` : sql`TRUE`})
${orderByClause}`
    const results = await db.execute(sqlQuery)
    return results.rows.length
  }

  async getAthleteCentreForMonthly(group: any) {
    const query = `
            SELECT DISTINCT ac.centre AS centre
      FROM athlete_centre ac
INNER JOIN monthly_competition api ON ac.id = api.centre
            WHERE api.group = '${group}'
          `
    return pgClient.query(query)
  }
  async getAthleteMonthAndYearForMonthly(group: any) {
    const query = `SELECT DISTINCT month,year
            FROM monthly_competition mc
            WHERE mc.group = '${group}'
          `
    return pgClient.query(query)
  }

  async getAthleteCategory(filter) {
    const query = `select distinct category from categories c where type = '${filter?.categoryType}' ${filter?.group !== 'all' ? `AND c.group = '${filter?.group}'` : ''}`
    return pgClient.query(query)
  }
  async bodyComposition(id) {
    const query = `
  select athlete_id as id , bmi,supplementation from body_composition where athlete_id = '${id}'
  `
    const details = (await pgClient.query(query)).rows
    return convertKeysToCamelCase(details)
  }

  async nutritionistComments(id) {
    const query = `
 SELECT athlete_id as id, comments
	FROM public.blood_report where athlete_id = '${id}'
  `
    const details = (await pgClient.query(query)).rows
    return convertKeysToCamelCase(details)
  }

  async getAthleteCentreForWeekly(group: any) {
    const query = `
            SELECT DISTINCT ac.centre AS centre
      FROM athlete_centre ac
INNER JOIN weekly_competition api ON ac.id = api.centre
            WHERE api.group = '${group}'
          `
    return pgClient.query(query)
  }
  async getAthleteCentreForPersonalDetails(group: any) {
    const query = `
            SELECT DISTINCT ac.centre AS centre
      FROM athlete_centre ac
INNER JOIN athletes_personal_info api ON ac.id = api.centre
            WHERE api.group = '${group}'
          `
    return pgClient.query(query)
  }

  async monthlyGrowthPerYear(id, yearVal = 0) {
    const year =
      String(yearVal).length !== 4 ? new Date().getFullYear() : yearVal

    const query = `
    SELECT 
    mc.month,
    mc.lead_hold,
	mc.lead_time as lead_time_label,
	mc.lead_hold as lead_hold_label,
	mc.speed_time as speed_time_label,
	mc.bouldering as bouldering_label,
    -- Calculate Bouldering as a percentage
    (CASE 
        WHEN bouldering LIKE '%/%' THEN (
            CAST(SPLIT_PART(mc.bouldering, '/', 1) AS INTEGER) * 1.0 / 
            CAST(SPLIT_PART(mc.bouldering, '/', 2) AS INTEGER)
        )
        ELSE 0 
    END * 100) AS bouldering_calc,
    
    -- Convert speed_time from mm.ss.ms to milliseconds
    CASE 
        WHEN speed_time != '00.00.00' THEN (
            CAST(SPLIT_PART(speed_time, '.', 1) AS INTEGER) * 60000 + 
            CAST(SPLIT_PART(speed_time, '.', 2) AS INTEGER) * 1000 + 
            CAST(SPLIT_PART(speed_time, '.', 3) AS INTEGER)
        )
        ELSE NULL 
    END AS speed_time_ms,
    
    -- Convert lead_time from mm.ss.ms to milliseconds
    CASE 
        WHEN lead_time != '00.00.00' THEN (
            CAST(SPLIT_PART(lead_time, '.', 1) AS INTEGER) * 60000 + 
            CAST(SPLIT_PART(lead_time, '.', 2) AS INTEGER) * 1000 + 
            CAST(SPLIT_PART(lead_time, '.', 3) AS INTEGER)
        )
        ELSE NULL 
    END AS lead_time_ms
    
FROM 
    monthly_competition mc
WHERE 
    year = '${year}'
	AND 
    athlete_id = '${id}'
GROUP BY 
    mc.month, 
    mc.bouldering, 
    mc.speed_time, 
    mc.lead_time, 
    mc.lead_hold, 
    mc.centre, 
    mc.athlete_id
ORDER BY 
    athlete_id, mc.month
    `

    return convertKeysToCamelCase((await pgClient.query(query)).rows)
  }

  async getAcademyAttendanceMOnthFilterList() {
    const items = await db
      .select({
        month: sql`DISTINCT ${academyClimbingAttendance.month}`,
        year: academyClimbingAttendance.year,
      })
      .from(athletesPersonalInfo)
      .innerJoin(
        academyClimbingAttendance,
        eq(academyClimbingAttendance.athleteId, athletesPersonalInfo.id),
      )
      .innerJoin(
        physioAttendance,
        eq(physioAttendance.athleteId, athletesPersonalInfo.id),
      )
      .innerJoin(
        massageAttendance,
        eq(massageAttendance.athleteId, athletesPersonalInfo.id),
      )
      .innerJoin(
        sAndCAttendance,
        eq(sAndCAttendance.athleteId, athletesPersonalInfo.id),
      )

    return {
      month: [...new Set(items.map(val => val.month))],
      year: [...new Set(items.map(val => val.year))],
    }
  }

  async getTrainingAttendanceMonthAndYearFilter() {
    const items = await db
      .select({
        month: sql`DISTINCT ${athleteAttendance.month}`,
        year: athleteAttendance.year,
      })
      .from(athletesPersonalInfo)
      .innerJoin(
        athleteAttendance,
        eq(athleteAttendance.athleteId, athletesPersonalInfo.id),
      )

    return {
      month: [...new Set(items.map(val => val.month))],
      year: [...new Set(items.map(val => val.year))],
    }
  }

  async getAthletesAttendanceList(
    limit: number,
    offset: number,
    month: number,
    year: any,
    group: string,
    filter: any,
    body: any,
  ) {
    const filters = dbFilters(body)

    const items = await db
      .select({
        month: academyClimbingAttendance.month,
        id: athletesPersonalInfo.id,
        slNo: athletesPersonalInfo.slNo,
        group: athletesPersonalInfo.group,
        athleteName: athletesPersonalInfo.athleteName,
        gender: athletesPersonalInfo.gender,
        profileImg: sql`CASE 
              WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
              THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
              ELSE '' 
            END`,
        sAndCAttendance: sAndCAttendance.attendedSession,
        physioAttendance: physioAttendance.attendedSession,
        massageAttendance: massageAttendance.attendedSession,
        academyClimbingAttendance: academyClimbingAttendance.attendedSession,
      })
      .from(athletesPersonalInfo)
      .leftJoin(
        academyClimbingAttendance,
        eq(academyClimbingAttendance.athleteId, athletesPersonalInfo.id),
      )
      .leftJoin(
        physioAttendance,
        eq(physioAttendance.athleteId, athletesPersonalInfo.id),
      )
      .leftJoin(
        massageAttendance,
        eq(massageAttendance.athleteId, athletesPersonalInfo.id),
      )
      .leftJoin(
        sAndCAttendance,
        eq(sAndCAttendance.athleteId, athletesPersonalInfo.id),
      )
      .where(
        and(
          month
            ? sql`${academyClimbingAttendance.month} = ${month} OR ${physioAttendance.month} = ${month} 
            OR ${massageAttendance.month} = ${month} OR ${sAndCAttendance.month} = ${month}`
            : sql`TRUE`,
          year
            ? sql`${academyClimbingAttendance.year} = ${year} OR ${physioAttendance.year} = ${year} 
            OR ${massageAttendance.year} = ${year} OR ${sAndCAttendance.year} = ${year}`
            : sql`TRUE`,
          filter?.gender
            ? eq(athletesPersonalInfo.gender, filter.gender)
            : sql`TRUE`,
          filter?.athleteName
            ? sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.athleteName + '%'}`
            : sql`TRUE`,
          filter?.search
            ? or(
                sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.search + '%'}`,
                sql`${athleteCentre.centre} ILIKE ${'%' + filter.search + '%'}`,
                sql`${coach.coach} ILIKE ${'%' + filter.search + '%'}`,
              )
            : sql`TRUE`,
          group ? eq(athletesPersonalInfo.group, group) : sql`TRUE`,
          ...filters,
        ),
      )
      .limit(Number(limit))
      .offset(offset)
    const totalNumberOfAthletes: number = await this.totalCountOfAttendanceList(
      month,
      group,
      filter,
      year,
      body,
    )
    const currentPage = Math.floor(Number(offset) / Number(limit)) + 1
    return {
      totalItems: totalNumberOfAthletes,
      currentPage: currentPage,
      list: items,
    }
  }

  async getMonthAndYearFilterForSessionAttendance() {
    const academyResult = await db
      .select({
        month: academyClimbingAttendance.month,
        year: academyClimbingAttendance.year,
      })
      .from(academyClimbingAttendance)
    const physioResult = await db
      .select({
        month: physioAttendance.month,
        year: physioAttendance.year,
      })
      .from(physioAttendance)
    const massageResult = await db
      .select({
        month: massageAttendance.month,
        year: massageAttendance.year,
      })
      .from(massageAttendance)
    const sAndCResult = await db
      .select({
        month: massageAttendance.month,
        year: massageAttendance.year,
      })
      .from(massageAttendance)
    const month = [
      ...new Set(
        [
          academyResult.map(val => val?.month),
          massageResult.map(val => val?.month),
          physioResult.map(val => val?.month),
          sAndCResult.map(val => val?.month),
        ].flat(),
      ),
    ]
    const year = [
      ...new Set(
        [
          academyResult.map(val => val?.year),
          massageResult.map(val => val?.year),
          physioResult.map(val => val?.year),
          sAndCResult.map(val => val?.year),
        ].flat(),
      ),
    ]

    return { month, year }
  }

  async getFocusAthletesAttendanceList(
    limit: number,
    offset: number,
    month: number,
    year: any,
    group: string,
    filter: any,
    body: any = [],
  ) {
    const items = await db
      .select({
        id: athletesPersonalInfo?.id,
        group: athletesPersonalInfo.group,
        slNo: athletesPersonalInfo.slNo,
        athleteName: athletesPersonalInfo.athleteName,
        gender: athletesPersonalInfo.gender,
        profileImg: sql`CASE 
                  WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
                  THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
                  ELSE '' 
                END`,
        attendance: athleteAttendance.attendance,
        month: athleteAttendance.month,
        year: athleteAttendance.year,
      })
      .from(athletesPersonalInfo)
      .innerJoin(
        athleteAttendance,
        eq(athleteAttendance.athleteId, athletesPersonalInfo.id),
      )
      .where(
        and(
          month ? eq(athleteAttendance.month, month) : sql`TRUE`,
          group ? eq(athletesPersonalInfo.group, group) : sql`true`,
          filter?.search
            ? sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.search + '%'}`
            : sql`TRUE`,
        ),
      )
      .limit(Number(limit))
      .offset(offset)
    const totalNumberOfAthletes: number =
      await this.totalCountOfFocusAttendanceList(month, group, filter)
    const currentPage = Math.floor(Number(offset) / Number(limit)) + 1

    const listDetails = {
      totalItems: totalNumberOfAthletes,
      currentPage: currentPage,
      list: items,
    }

    return listDetails
  }

  async getMOnthAndYearFilterFocusAthletesAttendanceList() {
    const items = await db
      .select({
        month: sql`DISTINCT  ${athleteAttendance.month}`,
        year: athleteAttendance.year,
      })
      .from(athletesPersonalInfo)
      .innerJoin(
        athleteAttendance,
        eq(athleteAttendance.athleteId, athletesPersonalInfo.id),
      )

    return {
      month: [...new Set(items.map(val => val.month))],
      year: [...new Set(items.map(val => val.year))],
    }
  }

  async totalCountOfAttendanceList(
    month: number,
    group: string,
    filter: any,
    year: any,
    body: any,
  ) {
    const filters = dbFilters(body)

    let query: any = db
      .select({
        month: academyClimbingAttendance.month,
        id: athletesPersonalInfo.id,
        group: athletesPersonalInfo.group,
        athleteName: athletesPersonalInfo.athleteName,
        slNo: athletesPersonalInfo.slNo,
        gender: athletesPersonalInfo.gender,
        profileImg: sql`
      CASE 
        WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
        THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
        ELSE '' 
      END`,
        sAndCAttendance: sAndCAttendance.attendedSession,
        physioAttendance: physioAttendance.attendedSession,
        massageAttendance: massageAttendance.attendedSession,
        academyClimbingAttendance: academyClimbingAttendance.attendedSession,
      })
      .from(athletesPersonalInfo)

    // **Dynamically add necessary joins**
    const joins = []

    joins.push(() =>
      query.innerJoin(
        academyClimbingAttendance,
        eq(academyClimbingAttendance.athleteId, athletesPersonalInfo.id),
      ),
    )
    joins.push(() =>
      query.innerJoin(
        physioAttendance,
        eq(physioAttendance.athleteId, athletesPersonalInfo.id),
      ),
    )
    joins.push(() =>
      query.innerJoin(
        massageAttendance,
        eq(massageAttendance.athleteId, athletesPersonalInfo.id),
      ),
    )
    joins.push(() =>
      query.innerJoin(
        sAndCAttendance,
        eq(sAndCAttendance.athleteId, athletesPersonalInfo.id),
      ),
    )

    // **Apply joins dynamically**
    joins.forEach(join => join())

    // **Apply filtering conditions**
    query = query.where(
      and(
        month ? eq(academyClimbingAttendance.month, month) : sql`TRUE`,
        filter?.gender
          ? eq(athletesPersonalInfo.gender, filter.gender)
          : sql`TRUE`,
        month ? eq(physioAttendance.month, month) : sql`TRUE`,
        month ? eq(massageAttendance.month, month) : sql`TRUE`,
        month ? eq(sAndCAttendance.month, month) : sql`TRUE`,
        year ? eq(academyClimbingAttendance.year, year) : sql`TRUE`,
        year ? eq(physioAttendance.year, year) : sql`TRUE`,
        year ? eq(massageAttendance.year, year) : sql`TRUE`,
        year ? eq(sAndCAttendance.year, year) : sql`TRUE`,
        group ? eq(athletesPersonalInfo.group, group) : sql`TRUE`,
        filter?.search
          ? or(
              sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.search + '%'}`,
              sql`${athleteCentre.centre} ILIKE ${'%' + filter.search + '%'}`,
              joins.some(join => join === 'coachJoin') // Only filter if coach join exists
                ? sql`${coach.coach} ILIKE ${'%' + filter.search + '%'}`
                : sql`TRUE`,
            )
          : sql`TRUE`,
        filter?.athleteName
          ? sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.athleteName + '%'}`
          : sql`TRUE`,
        filter?.coach
          ? joins.some(join => join === 'coachJoin') // Only filter if coach join exists
            ? sql`${coach.coach} ILIKE ${'%' + filter.coach + '%'}`
            : sql`TRUE`
          : sql`TRUE`,
        ...filters,
      ),
    )

    // **Execute the query**
    const items = await query

    return Number(items.length)
  }

  async totalCountOfFocusAttendanceList(
    month: number,
    group: string,
    filter: any,
  ) {
    const items = await db
      .select({
        id: athletesPersonalInfo?.id,
        group: athletesPersonalInfo.group,
        athleteName: athletesPersonalInfo.athleteName,
        slNo: athletesPersonalInfo.slNo,
        gender: athletesPersonalInfo.gender,
        profileImg: sql`CASE 
                  WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
                  THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
                  ELSE '' 
                END`,
        attendance: athleteAttendance.attendance,
        month: athleteAttendance.month,
        year: athleteAttendance.year,
      })
      .from(athletesPersonalInfo)
      .innerJoin(
        athleteAttendance,
        eq(athleteAttendance.athleteId, athletesPersonalInfo.id),
      )
      .where(
        and(
          month ? eq(athleteAttendance.month, month) : sql`TRUE`,
          group ? eq(athletesPersonalInfo.group, group) : sql`true`,
          filter?.search
            ? sql`${athletesPersonalInfo.athleteName} ILIKE ${'%' + filter.search + '%'}`
            : sql`TRUE`,
        ),
      )
    return Number(items.length)
  }

  async getAthletesWithWeeklyCompetitionList(
    limit: number,
    offset: number,
    filter: any,
    group: string,
    body: any = [],
  ) {
    const rowFilter = rawFilters(body)

    const query = `
SELECT 
    comp.athlete_id,
    api.athlete_name,
    api.sl_no,
   CASE 
        WHEN api.profile_img IS NOT NULL AND api.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', api.profile_img)
        ELSE ''
    END AS profile_img,
    api.gender,
	comp.competition_date,
	ac.centre,
	comp.point,
    ARRAY_AGG(DISTINCT c.coach_name) AS coach_names        -- Cast coaches JSON to text
FROM
    weekly_competition comp
LEFT JOIN athletes_personal_info api on api.id = comp.athlete_id
LEFT JOIN athlete_centre ac on ac.id = comp.centre
LEFT JOIN jsonb_array_elements_text(comp.coach) AS coach_id ON true
LEFT JOIN coach c ON c.id = coach_id::UUID
WHERE
    ${filter?.month && `EXTRACT(MONTH FROM competition_date)::INT = '${Number(filter?.month) + 1}'`}
    ${filter?.year && `AND EXTRACT(YEAR FROM competition_date)::INT = '${filter?.year}' `}
    ${(filter?.search && `AND (api.athlete_name ILIKE '%${filter?.search || ''}%' or c.coach_name ILIKE '%${filter?.search || ''}%' or ac.centre ILIKE '%${filter?.search || ''}%' )`) || ''}
    ${(filter?.gender && `AND api.gender = '${filter?.gender}'`) || ''}
    ${(filter?.athleteName && `AND api.athlete_name ILIKE '%${filter?.athleteName || ''}%'`) || ''}
    ${(filter?.centre && `AND ac.centre ILIKE '%${filter?.centre || ''}%'`) || ''}
    ${(filter?.coach && `AND c.coach_name ILIKE '%${filter?.coach || ''}%'`) || ''}
    ${rowFilter.join(' AND ')}
GROUP BY
 comp.athlete_id,
    api.athlete_name,
    api.sl_no,
    api.profile_img,
    api.gender,
	comp.competition_date,
	ac.centre,
	comp.point
ORDER BY
    api.athlete_name ASC 
    ${filter?.sort === 'point' ? `, comp.point DESC` : ''}
LIMIT ${limit} OFFSET ${offset};
`

    const result = convertKeysToCamelCase((await pgClient.query(query)).rows)
    const totalNumberOfAthletes: number =
      await this.getTotalAthletesNumberOfWeeklyCompetition(filter, group)
    const currentPage = Math.floor(Number(offset) / Number(limit)) + 1

    return {
      totalItems: totalNumberOfAthletes,
      currentPage: currentPage,
      list: result,
    }
  }

  async getTotalAthletesNumberOfWeeklyCompetition(filter: any, group: string) {
    const query = `
SELECT 
    comp.athlete_id,
    api.athlete_name,
    api.sl_no,
    CASE 
        WHEN api.profile_img IS NOT NULL AND api.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', api.profile_img)
        ELSE ''
    END AS profile_img,
    api.gender,
	comp.competition_date,
	ac.centre,
	comp.point,
    ARRAY_AGG(DISTINCT c.coach_name) AS coach_names        -- Cast coaches JSON to text
FROM
    weekly_competition comp
LEFT JOIN athletes_personal_info api on api.id = comp.athlete_id
LEFT JOIN athlete_centre ac on ac.id = comp.centre
LEFT JOIN jsonb_array_elements_text(comp.coach) AS coach_id ON true
LEFT JOIN coach c ON c.id = coach_id::UUID
WHERE
    ${filter?.month && `EXTRACT(MONTH FROM competition_date)::INT = '${Number(filter?.month) + 1}'`}
    ${filter?.year && `AND EXTRACT(YEAR FROM competition_date)::INT = '${filter?.year}' `}
    ${(filter?.search && `AND (api.athlete_name ILIKE '%${filter?.search || ''}%' or c.coach_name ILIKE '%${filter?.search || ''}%' or ac.centre ILIKE '%${filter?.search || ''}%' )`) || ''}
    ${(filter?.gender && `AND api.gender = '${filter?.gender}'`) || ''}
    ${(filter?.athleteName && `AND api.athlete_name ILIKE '%${filter?.athleteName || ''}%'`) || ''}
    ${(filter?.centre && `AND ac.centre ILIKE '%${filter?.centre || ''}%'`) || ''}
    ${(filter?.coach && `AND c.coach_name ILIKE '%${filter?.coach || ''}%'`) || ''}
GROUP BY
 comp.athlete_id,
 api.sl_no,
    api.athlete_name,
    api.profile_img,
    api.gender,
	comp.competition_date,
	ac.centre,
	comp.point
ORDER BY
    api.athlete_name ASC 
`
    const result = convertKeysToCamelCase((await pgClient.query(query)).rows)
    return Number(result.length)
  }

  async getCentreDetails(
    limit: number,
    offset: number,
    group: string,
    filter: any,
  ) {
    const orderByClause = filter?.sort
      ? filter?.sort === 'attendance'
        ? sql`ORDER BY centreTotalAttendance DESC`
        : filter?.sort === 'athletes'
          ? sql`ORDER BY totalAthletes DESC`
          : filter?.sort === 'medals'
            ? sql`ORDER BY centreTotalMedals DESC`
            : sql``
      : sql``

    const sqlQuery = sql`
WITH AthleteTotalAttendance AS (
  SELECT
    athlete_attendance.athlete_id AS athleteId,
    SUM(attendance) AS totalAttendance
  FROM athlete_attendance
  GROUP BY athlete_id
),
AthleteTotalMedals AS (
  SELECT
    league_details.athlete_id AS athleteId,
    SUM(gold + silver + bronze) AS totalMedals
  FROM league_details
  GROUP BY league_details.athlete_id
),
CentreTotalAttendance AS (
  SELECT
    ac.id AS centre_id,
    ac.centre AS centreName,
    COUNT(DISTINCT api.id) AS totalAthletes,
    COALESCE(SUM(ata.totalAttendance), 0) AS centreTotalAttendance,
    COALESCE(SUM(atm.totalMedals), 0) AS centreTotalMedals,
    COALESCE(ARRAY_AGG(DISTINCT c.coach_name)) AS coachNames
  FROM athlete_centre ac
  LEFT JOIN athletes_personal_info api ON api.centre = ac.id
  LEFT JOIN AthleteTotalAttendance ata ON ata.athleteId = api.id
  LEFT JOIN AthleteTotalMedals atm ON atm.athleteId = api.id
  LEFT JOIN jsonb_array_elements_text(api.coach) AS coach_id ON true
  LEFT JOIN coach c ON c.id = coach_id::UUID
  WHERE api.group = ${group}
  GROUP BY ac.id, ac.centre
)
SELECT
   centreName as centre_name,
  totalAthletes as total_athletes,
  centreTotalAttendance as centre_total_attendance,
  centreTotalMedals as centre_total_medals,
  coachNames as coach_names
FROM CentreTotalAttendance
WHERE (${filter?.coach ? sql`${filter?.coach} = ANY (coachNames)` : sql`TRUE`})
  AND (${filter?.search ? sql`centreName ILIKE ${'%' + filter.search + '%'}` : sql`TRUE`})
${orderByClause}
LIMIT ${limit} OFFSET ${offset};`

    const results = await db.execute(sqlQuery)
    // return results.rows

    const totalNumberOfCentres: number = await this.totalNumberOfCentreDetails(
      group,
      filter,
    )

    const currentPage = Math.floor(Number(offset) / Number(limit)) + 1
    return {
      totalItems: totalNumberOfCentres,
      currentPage: currentPage,
      list: convertKeysToCamelCase(results.rows),
    }
  }

  async getTopFourAthleteByMaxMedal(year, group) {
    const query = `
   with CoachDetails AS (
    SELECT
        a.id AS athlete_id,
        ARRAY_AGG(c.coach_name) AS coach_names
    FROM athletes_personal_info a
    LEFT JOIN LATERAL jsonb_array_elements_text(a.coach) AS coach_id ON true
    LEFT JOIN coach c ON c.id = coach_id::uuid
    GROUP BY a.id
),
CentreDetails AS (
    SELECT
        a.id AS athlete_id,
        ac.centre AS centre_name
    FROM athletes_personal_info a
    LEFT JOIN athlete_centre ac ON ac.id = a.centre
)
SELECT 
    athletes.id AS id,
    athletes.athlete_name,
    athletes.sl_no,
    CASE 
        WHEN athletes.profile_img IS NOT NULL AND athletes.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', athletes.profile_img)
        ELSE ''
    END AS profile_img,
    athletes.date_of_birth AS dob,
    athletes.gender AS gender,
    EXTRACT(YEAR FROM AGE(date_of_birth)) AS real_age,
    CAST(EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM date_of_birth) AS INTEGER) AS competition_age,
    COALESCE(coach.coach_names, ARRAY[]::TEXT[]) AS coach_names,
    medal.national_category AS national_category,
    medal.ifsc_category AS ifsc_category,
    centre.centre_name AS centre,
    SUM(COALESCE(medal.gold, 0) + COALESCE(medal.silver, 0) + COALESCE(medal.bronze, 0)) AS total_medals
FROM athletes_personal_info athletes
LEFT JOIN CoachDetails coach ON coach.athlete_id = athletes.id
LEFT JOIN CentreDetails centre ON centre.athlete_id = athletes.id
FULL JOIN league_details AS medal ON medal.athlete_id = athletes.id
WHERE medal.league_year = '${year}' and athletes.group = '${group}'
GROUP BY 
    athletes.id, 
    athletes.sl_no,
    athletes.athlete_name, 
    athletes.date_of_birth, 
    athletes.profile_img,
    athletes.gender, 
    medal.national_category, 
    medal.ifsc_category, 
    centre.centre_name,
    coach.coach_names  -- Added this line
ORDER BY total_medals DESC
LIMIT 4;
`
    const rows = await pgClient.query(query)
    return convertKeysToCamelCase(rows.rows)
  }

  async athleteOverAllPerformance(
    group: any = '',
    year: any = 0,
    filters: any,
  ) {
    const yearForQuery = year ? year : new Date().getFullYear()
    const query = `
  WITH Months AS (
  SELECT 
    DISTINCT competition_date, 
    EXTRACT(
      MONTH 
      FROM 
        competition_date
    ) AS month, 
    EXTRACT(
      YEAR 
      FROM 
        competition_date
    ) AS year 
  FROM 
    weekly_competition wc 
  WHERE 
    wc.group = 'focus-group'
), 
MonthCount AS (
  SELECT 
    month, 
    COUNT(month) AS month_count 
  FROM 
    Months 
  GROUP BY 
    month
), 
WeeklyComp AS (
  SELECT 
    wc.group, 
    mc.month,
    wc.ifsc_category,
    wc.national_category,
    wc.competition_date, 
    EXTRACT(
      YEAR 
      FROM 
        wc.competition_date
    ) AS year, 
    mc.month_count, 
    SUM(wc.point) AS total_point, 
    COUNT(wc.athlete_id) AS athlete_count 
  FROM 
    weekly_competition wc 
    JOIN MonthCount mc ON EXTRACT(
      MONTH 
      FROM 
        wc.competition_date
    ) = mc.month 
  GROUP BY
    wc.ifsc_category,
    wc.national_category,
    wc.group, 
    mc.month, 
    EXTRACT(
      YEAR 
      FROM 
        wc.competition_date
    ), 
    mc.month_count, 
    wc.competition_date
), 
final_table as (
  SELECT 
    wcomp.group,
    wcomp.ifsc_category,
    wcomp.national_category, 
    CASE WHEN total_point = 0 
    OR month_count = 0 THEN 0 ELSE ROUND(
      CAST(
        (
          total_point / athlete_count / month_count
        ) AS NUMERIC
      )
    ) END AS percentage, 
    month, 
    year 
  FROM 
    WeeklyComp wcomp 
  WHERE 
    wcomp.ifsc_category = '${filters?.ifsc}' 
    AND
    wcomp.national_category = '${filters?.national}' 
    AND
    wcomp.group = '${group}' 
    AND
     wcomp.year = '${yearForQuery}' 
  GROUP BY 
    month, 
    month_count, 
    year, 
    wcomp.group, 
    wcomp.total_point, 
    wcomp.athlete_count,
    wcomp.ifsc_category,
    wcomp.national_category
) 
select 
  ft.group, 
  sum(ft.percentage) as percentage, 
  ft.month, 
  ft.year 
from 
  final_table ft 
group by 
  ft.month, 
  ft.year, 
  ft.group
    `
    const filter = await this.getPerformanceGrowthFilters()
    const rows = (await pgClient.query(query)).rows.map(val => ({
      ...val,
      month: Number(val.month) - 1,
    }))
    return { list: convertKeysToCamelCase(rows), filter }
  }

  async performanceGraphFilter(query) {
    const res = await db
      .select({
        year: sql` EXTRACT(
      YEAR 
      FROM 
        competition_date
    ) AS year`,
        ifsc: weeklyCompetition.ifscCategory,
        national: weeklyCompetition.nationalCategory,
        group: weeklyCompetition.group,
      })
      .from(weeklyCompetition)
      .where(
        query?.group ? eq(weeklyCompetition.group, query.group) : sql`true`,
      )
    return {
      years: [...new Set(res?.map(val => val.year))],
      group: [...new Set(res?.map(val => val.group))],
      ifsc: [...new Set(res?.map(val => val.ifsc))],
      national: [...new Set(res?.map(val => val.national))],
    }
  }

  async getPerformanceGrowthFilters() {
    const query = `
 SELECT
         EXTRACT(YEAR FROM competition_date) AS year
    FROM
        weekly_competition wc
    `
    const details = (await pgClient.query(query)).rows
    return {
      year: [...new Set(details.map(val => val?.year))],
    }
  }

  async getGrassRootTotalAttendanceByMonth(month: number, year: number) {
    const result = await db
      .select({
        centreName: athleteCentre.centre,
        totalAthletes: sql`COUNT(DISTINCT ${athleteAttendance.athleteId})`,
        month: athleteAttendance.month,
        totalAttendance: sql`SUM(CAST(${athleteAttendance.attendance} AS INTEGER))`,
        attendancePercentage: sql`SUM(CAST(${athleteAttendance.attendance} AS INTEGER)) / NULLIF(COUNT(DISTINCT ${athleteAttendance.athleteId}), 0)`,
      })
      .from(athletesPersonalInfo)
      .innerJoin(
        athleteAttendance,
        eq(athletesPersonalInfo.id, athleteAttendance.athleteId),
      )
      .innerJoin(
        athleteCentre,
        eq(athletesPersonalInfo.centre, athleteCentre.id),
      )
      .where(
        and(
          eq(athletesPersonalInfo.group, 'grassroot'),
          eq(athleteAttendance.month, month),
          eq(athleteAttendance.year, year),
        ),
      )
      .groupBy(
        athleteCentre.centre,
        athleteAttendance.month,
        athleteAttendance.year,
      )
      .limit(10)
    const filter = await this.getGrassRootTotalAttendanceMonthFilter()
    return {
      list: convertKeysToCamelCase(result),
      filter,
    }
  }

  async getGrassRootTotalAttendanceMonthFilter() {
    const result = await db
      .select({
        month: sql`DISTINCT ${athleteAttendance.month}`,
        year: athleteAttendance.year,
      })
      .from(athletesPersonalInfo)
      .innerJoin(
        athleteAttendance,
        eq(athletesPersonalInfo.id, athleteAttendance.athleteId),
      )
      .innerJoin(
        athleteCentre,
        eq(athletesPersonalInfo.centre, athleteCentre.id),
      )
      .where(and(eq(athletesPersonalInfo.group, 'grassroot')))
      .groupBy(
        athleteCentre.centre,
        athleteAttendance.month,
        athleteAttendance.year,
      )
    return {
      month: [...new Set(result.map(val => val.month))],
      year: [...new Set(result.map(val => val.year))],
    }
  }

  async getTotalMedalsByAthlete(id, year) {
    return db
      .select({
        bronze: sql`sum(${medalTally.bronze})`,
        gold: sql`sum(${medalTally.gold})`,
        silver: sql`sum(${medalTally.silver})`,
      })
      .from(athletesPersonalInfo)
      .innerJoin(medalTally, eq(athletesPersonalInfo.id, medalTally.athleteId))
      .where(and(eq(athletesPersonalInfo.id, id), eq(medalTally.year, year)))
  }

  async athleteLeaguesGoldByAthlete(id, year) {
    return db
      .select({
        leagueYear: medalTally.year,
        league: medalTally.leagueName,
      })
      .from(athletesPersonalInfo)
      .innerJoin(medalTally, eq(athletesPersonalInfo.id, medalTally.athleteId))
      .where(
        and(
          eq(athletesPersonalInfo.id, id),
          sql`${medalTally.gold} != 0`,
          eq(medalTally.year, year),
        ),
      )
  }

  async athleteLeaguesSilverByAthlete(id, year) {
    return db
      .select({
        league: medalTally.leagueName,
        leagueYear: medalTally.year,
      })
      .from(athletesPersonalInfo)
      .innerJoin(medalTally, eq(athletesPersonalInfo.id, medalTally.athleteId))
      .where(
        and(
          eq(athletesPersonalInfo.id, id),
          sql`${medalTally.silver} != 0`,
          eq(medalTally.year, year),
        ),
      )
  }

  async athleteLeaguesBronzeByAthlete(id, year) {
    return db
      .select({
        leagueYear: medalTally.year,
        league: medalTally.leagueName,
      })
      .from(athletesPersonalInfo)
      .innerJoin(medalTally, eq(athletesPersonalInfo.id, medalTally.athleteId))
      .where(
        and(
          eq(athletesPersonalInfo.id, id),
          sql`${medalTally.bronze} != 0`,
          eq(medalTally.year, year),
        ),
      )
  }

  async athleteMonthlyCompetitionDetailsByYear(id, month = 0, year = '') {
    const yearForQuery = year ? Number(year) : new Date().getFullYear()
    const result = await db
      .select({
        bouldering: monthlyCompetition.bouldering,
        leadTime: monthlyCompetition.leadTime,
        leadHold: monthlyCompetition.leadHold,
        speedTime: monthlyCompetition.speedTime,
        year: monthlyCompetition.year,
        month: monthlyCompetition.month,
        id: monthlyCompetition.athleteId,
      })
      .from(monthlyCompetition)
      .where(
        and(
          eq(monthlyCompetition.athleteId, id),
          eq(monthlyCompetition.month, month),
          eq(monthlyCompetition.year, yearForQuery),
        ),
      )
    return result
  }

  async athleteWeeklyCompetitionDetailsByYear(id, year = '') {
    const yearForQuery = year ? Number(year) : new Date().getFullYear()
    const result = await db
      .select({
        year: sql`EXTRACT(YEAR FROM competition_date)`,
        date: weeklyCompetition.competitionDate,
        points: weeklyCompetition.point,
        id: weeklyCompetition.athleteId,
      })
      .from(weeklyCompetition)
      .where(
        and(
          eq(weeklyCompetition.athleteId, id),
          eq(sql`EXTRACT(YEAR FROM competition_date)`, yearForQuery),
        ),
      )
    return result
  }

  async athleteLeagueDetails(id, year) {
    const result = await db
      .select({
        league: medalTally.leagueName,
        isWining: sql`
      CASE 
        WHEN ${medalTally.gold} != 0 OR ${medalTally.silver} != 0 OR ${medalTally.bronze} != 0 
        THEN TRUE 
        ELSE FALSE 
      END`,
        totalGold: sql`sum(${medalTally.gold})`,
        totalSilver: sql`sum(${medalTally.silver})`,
        totalBronze: sql`sum(${medalTally.bronze})`,
        year: medalTally.year,
        id: medalTally.athleteId,
      })
      .from(medalTally)
      .where(and(eq(medalTally.athleteId, id), eq(medalTally.year, year)))
      .groupBy(
        medalTally.leagueName,
        medalTally.gold,
        medalTally.silver,
        medalTally.bronze,
        medalTally.athleteId,
        medalTally.year,
      )
    return result
  }

  async athleteAwardDetails(id, league, year) {
    const result = await db
      .select({
        league: medalTally.leagueName,
        bronze: medalTally.bronze,
        gold: medalTally.gold,
        silver: medalTally.silver,
        year: medalTally.year,
        id: medalTally.athleteId,
      })
      .from(medalTally)
      .where(
        and(
          eq(medalTally.athleteId, id),
          eq(medalTally.leagueName, league),
          eq(medalTally.year, year),
        ),
      )
    return result
  }
  async getTotalAwardsByAthleteId(athleteId, year) {
    const query = `
    SELECT 
    SUM(ld.gold) AS total_gold,
    SUM(ld.silver) AS total_silver,
    SUM(ld.bronze) AS total_bronze
FROM 
    athletes_personal_info api
JOIN 
    league_details ld ON api.id = ld.athlete_id
WHERE ld.athlete_id = '${athleteId}' and ld.league_year = '${year}'
    GROUP BY 
    ld.athlete_id
    `

    const goldLeague = `
  SELECT 
    ld.league_name
FROM 
    athletes_personal_info api
JOIN 
    league_details ld ON api.id = ld.athlete_id
WHERE 
    ld.athlete_id = '${athleteId}' and ld.league_year = '${year}'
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
WHERE 
    ld.athlete_id = '${athleteId}' and ld.league_year = '${year}'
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
WHERE 
    ld.athlete_id = '${athleteId}' and ld.league_year = '${year}'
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

  async athleteRankInCentre(id) {
    const query = sql`
    WITH medal_summary AS (
  SELECT
    ld.athlete_id,
    SUM(ld.gold) AS total_gold,
    SUM(ld.silver) AS total_silver,
    SUM(ld.bronze) AS total_bronze,
    SUM(ld.gold + ld.silver + ld.bronze) AS total_medals
  FROM league_details ld
  GROUP BY ld.athlete_id
),
competition_summary AS (
  SELECT
    wc.athlete_id,
    SUM(wc.point) AS total_points
  FROM
    weekly_competition wc
  GROUP BY
    wc.athlete_id
),
athlete_rankings AS (
  SELECT
     api.id as athlete_id,
    api.athlete_name,
    ac.centre,
    api.group,
    COALESCE(ms.total_medals, 0) AS total_medals,
    COALESCE(cs.total_points, 0) AS total_points,
    RANK() OVER (
      PARTITION BY ac.centre -- Rank by each centre
      ORDER BY COALESCE(cs.total_points, 0) DESC, COALESCE(ms.total_medals, 0) DESC
    ) AS rank
  FROM athletes_personal_info api
  JOIN athlete_centre ac ON api.centre = ac.id
  LEFT JOIN medal_summary ms ON api.id = ms.athlete_id
  LEFT JOIN competition_summary cs ON api.id = cs.athlete_id
)
SELECT
  athlete_id,
  athlete_name,
  centre,
  total_medals,
  total_points,
  rank
FROM athlete_rankings
WHERE athlete_id = ${id}
ORDER BY centre, rank
;`
    const rows = convertKeysToCamelCase((await db.execute(query)).rows)
    return rows
  }

  async athleteRankInGroup(id) {
    const query = sql`
    WITH medal_summary AS (
  SELECT
    ld.athlete_id,
    SUM(ld.gold) AS total_gold,
    SUM(ld.silver) AS total_silver,
    SUM(ld.bronze) AS total_bronze,
    SUM(ld.gold + ld.silver + ld.bronze) AS total_medals
  FROM league_details ld
  GROUP BY ld.athlete_id
),
competition_summary AS (
  SELECT
    wc.athlete_id,
    SUM(wc.point) AS total_points
  FROM
    weekly_competition wc
  GROUP BY
    wc.athlete_id
),
athlete_rankings AS (
  SELECT
      api.id as athlete_id,
    api.athlete_name,
    ac.centre,
    api.group,
    COALESCE(ms.total_medals, 0) AS total_medals,
    COALESCE(cs.total_points, 0) AS total_points,
    RANK() OVER (
      PARTITION BY api.group -- Rank by each group
      ORDER BY COALESCE(cs.total_points, 0) DESC, COALESCE(ms.total_medals, 0) DESC
    ) AS rank
  FROM athletes_personal_info api
  JOIN athlete_centre ac ON api.centre = ac.id
  LEFT JOIN medal_summary ms ON api.id = ms.athlete_id
  LEFT JOIN competition_summary cs ON api.id = cs.athlete_id
)
SELECT
  athlete_name,
  centre,
  "group",
  total_medals,
  total_points,
  rank
FROM athlete_rankings
WHERE athlete_id = ${id}
ORDER BY "group", rank
;`
    const rows = convertKeysToCamelCase((await db.execute(query)).rows)
    return rows
  }

  async athleteRankInWeeklyCompetition(id) {
    const query = sql`
    WITH competition_summary AS (
  SELECT
    wc.athlete_id,
    SUM(wc.point) AS total_points
  FROM
    weekly_competition wc
  GROUP BY
    wc.athlete_id
),
athlete_rankings AS (
  SELECT
  api.id as athlete_id,
    api.athlete_name,
    ac.centre,
    api.group,
    COALESCE(cs.total_points, 0) AS total_points,
    RANK() OVER (
      ORDER BY COALESCE(cs.total_points, 0) DESC
    ) AS rank
  FROM athletes_personal_info api
  JOIN athlete_centre ac ON api.centre = ac.id
  LEFT JOIN competition_summary cs ON api.id = cs.athlete_id
)
SELECT
  athlete_name,
  centre,
  "group",
  total_points,
  rank
FROM athlete_rankings
WHERE athlete_id = ${id}
ORDER BY rank;
`
    const rows = convertKeysToCamelCase((await db.execute(query)).rows)
    return rows
  }

  async athleteList(group = '') {
    const res = await db
      .select({
        profileImg: sql`CASE 
                  WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
                  THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
                  ELSE '' 
                END`,
        id: athletesPersonalInfo.id,
        slNo: athletesPersonalInfo.slNo,
        athleteName: athletesPersonalInfo.athleteName,
      })
      .from(athletesPersonalInfo)
      .where(group ? eq(athletesPersonalInfo.group, group) : sql`TRUE`)
    return res
  }

  async getFoodSchedule() {
    const result = await db.select().from(food)
    return result
  }

  async monthlyAthleteRankList(
    month: any = '',
    year: any = new Date().getFullYear(),
    limit: any,
    offset: any,
    search: any = '',
    ifsc: any = 'all',
    national: any = 'all',
    gender: any = 'all',
  ) {
    const query = `
    WITH comp AS (
  SELECT 
    mc.athlete_id, 
    mc.coach, 
    mc.group, 
    mc.centre, 
    mc.lead_hold, 
    mc.lead_time, 
    mc.speed_time, 
    mc.bouldering,
    mc.ifsc_category,
    mc.national_category,
    mc.year, 
    mc.month, 
    CASE WHEN mc.bouldering LIKE '%/%' THEN (
      CAST(
        SPLIT_PART(mc.bouldering, '/', 1) AS INTEGER
      ) * 1.0 / CAST(
        SPLIT_PART(mc.bouldering, '/', 2) AS INTEGER
      )
    ) ELSE 0 END AS bouldering_calc, 
    -- Convert speed_time from mm.ss.ms to milliseconds
    CASE WHEN mc.speed_time != '00.00.00' THEN (
      CAST(
        SPLIT_PART(mc.speed_time, '.', 1) AS INTEGER
      ) * 60000 + CAST(
        SPLIT_PART(mc.speed_time, '.', 2) AS INTEGER
      ) * 1000 + CAST(
        SPLIT_PART(mc.speed_time, '.', 3) AS INTEGER
      )
    ) ELSE NULL END AS speed_time_ms, 
    -- Convert lead_time from mm.ss.ms to milliseconds
    CASE WHEN mc.lead_time != '00.00.00' THEN (
      CAST(
        SPLIT_PART(mc.lead_time, '.', 1) AS INTEGER
      ) * 60000 + CAST(
        SPLIT_PART(mc.lead_time, '.', 2) AS INTEGER
      ) * 1000 + CAST(
        SPLIT_PART(mc.lead_time, '.', 3) AS INTEGER
      )
    ) ELSE NULL END AS lead_time_ms 
  FROM 
    monthly_competition mc 
  GROUP BY 
    mc.bouldering, 
    mc.speed_time, 
    mc.lead_time, 
    mc.lead_hold, 
    mc.centre, 
    mc.athlete_id, 
    mc.coach, 
    mc.month, 
    mc.year, 
    mc.group,
    mc.ifsc_category,
    mc.national_category
) 
SELECT 
  c.athlete_id, 
  api.date_of_birth,
  CASE 
        WHEN api.profile_img IS NOT NULL AND api.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', api.profile_img)
        ELSE ''
    END AS profile_img,
  api.sl_no, 
  api.athlete_name, 
  c.lead_hold, 
  c.lead_time, 
  c.speed_time, 
  c.bouldering, 
  c.national_category,
  api.gender,
  c.ifsc_category 
FROM 
  comp c 
  INNER JOIN athletes_personal_info api on api.id = c.athlete_id 
WHERE 
  c.lead_hold is not null 
  AND athlete_name ILIKE '%${search}%'
  AND c.month = '${month}' 
  AND c.year = '${year}' 
  ${ifsc !== 'all' ? `AND c.ifsc_category = '${ifsc}'` : ''} 
  ${gender !== 'all' ? `AND api.gender = '${gender}'` : ''} 
  ${national !== 'all' ? `AND c.national_category = '${national}'` : ''} 
GROUP by 
  c.athlete_id, 
  api.athlete_name, 
  c.lead_hold, 
  c.lead_time, 
  c.speed_time,
  api.profile_img, 
  c.bouldering, 
  api.gender,
  api.sl_no, 
  c.year, 
  c.coach, 
  c.lead_time_ms, 
  c.speed_time, 
  c.bouldering_calc, 
  api.date_of_birth, 
  c.national_category, 
  c.ifsc_category ,
  c.group 
ORDER by 
  c.lead_hold DESC, 
  c.lead_time_ms ASC, 
  c.speed_time ASC, 
  c.bouldering_calc DESC
LIMIT '${limit}'
OFFSET '${offset}'
    `

    const totalNumberOfAthletes: number =
      await this.monthlyTotalCountAthleteRankList(
        month,
        year,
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

  async monthlyTotalCountAthleteRankList(
    month: any = '',
    year: any = '',
    search: any = '',
    ifsc: any = 'all',
    national: any = 'all',
    gender: any = 'all',
  ) {
    const query = `
   WITH comp AS (
  SELECT 
    mc.athlete_id, 
    mc.coach, 
    mc.group, 
    mc.centre, 
    mc.lead_hold, 
    mc.lead_time, 
    mc.speed_time, 
    mc.bouldering,
    mc.ifsc_category,
    mc.national_category,
    mc.year, 
    mc.month, 
    CASE WHEN mc.bouldering LIKE '%/%' THEN (
      CAST(
        SPLIT_PART(mc.bouldering, '/', 1) AS INTEGER
      ) * 1.0 / CAST(
        SPLIT_PART(mc.bouldering, '/', 2) AS INTEGER
      )
    ) ELSE 0 END AS bouldering_calc, 
    -- Convert speed_time from mm.ss.ms to milliseconds
    CASE WHEN mc.speed_time != '00.00.00' THEN (
      CAST(
        SPLIT_PART(mc.speed_time, '.', 1) AS INTEGER
      ) * 60000 + CAST(
        SPLIT_PART(mc.speed_time, '.', 2) AS INTEGER
      ) * 1000 + CAST(
        SPLIT_PART(mc.speed_time, '.', 3) AS INTEGER
      )
    ) ELSE NULL END AS speed_time_ms, 
    -- Convert lead_time from mm.ss.ms to milliseconds
    CASE WHEN mc.lead_time != '00.00.00' THEN (
      CAST(
        SPLIT_PART(mc.lead_time, '.', 1) AS INTEGER
      ) * 60000 + CAST(
        SPLIT_PART(mc.lead_time, '.', 2) AS INTEGER
      ) * 1000 + CAST(
        SPLIT_PART(mc.lead_time, '.', 3) AS INTEGER
      )
    ) ELSE NULL END AS lead_time_ms 
  FROM 
    monthly_competition mc 
  GROUP BY 
    mc.bouldering, 
    mc.speed_time, 
    mc.lead_time, 
    mc.lead_hold, 
    mc.centre, 
    mc.athlete_id, 
    mc.coach, 
    mc.month, 
    mc.year, 
    mc.group,
    mc.ifsc_category,
    mc.national_category
) 
SELECT 
  c.athlete_id, 
  api.date_of_birth, 
  api.athlete_name,
  CASE 
        WHEN api.profile_img IS NOT NULL AND api.profile_img != '' 
        THEN CONCAT('${SERVER_CONFIG.BACKEND_URL}', api.profile_img)
        ELSE ''
    END AS profile_img,
  c.lead_hold, 
  c.lead_time, 
  c.speed_time, 
  c.bouldering, 
  c.national_category,
  api.gender,
  c.ifsc_category 
FROM 
  comp c 
  INNER JOIN athletes_personal_info api on api.id = c.athlete_id 
WHERE 
  c.lead_hold is not null 
  AND athlete_name ILIKE '%${search}%'
  AND c.month = '${month}' 
  AND c.year = '${year}' 
  ${ifsc !== 'all' ? `AND c.ifsc_category = '${ifsc}'` : ''} 
  ${gender !== 'all' ? `AND api.gender = '${gender}'` : ''} 
  ${national !== 'all' ? `AND c.national_category = '${national}'` : ''} 
GROUP by 
  c.athlete_id, 
  api.athlete_name, 
  c.lead_hold, 
  c.lead_time, 
  c.speed_time, 
  c.bouldering, 
  api.profile_img,
  api.gender,
  c.year, 
  c.coach, 
  c.lead_time_ms, 
  c.speed_time, 
  c.bouldering_calc, 
  api.date_of_birth, 
  c.national_category, 
  c.ifsc_category ,
  c.group 
ORDER by 
  c.lead_hold DESC, 
  c.lead_time_ms ASC, 
  c.speed_time ASC, 
  c.bouldering_calc DESC
    `
    const rows = await pgClient.query(query)
    return rows.rows.length
  }

  async monthlyMonthAndYear() {
    const months = await db
      .select({ month: sql`distinct ${monthlyCompetition.month}` })
      .from(monthlyCompetition)

    const years = await db
      .select({ year: sql`distinct ${monthlyCompetition.year}` })
      .from(monthlyCompetition)

    return {
      years: years.map(year => year.year),
      months: months.map(month => month.month),
    }
  }

  async getLeagueYearFilter() {
    const years = await db
      .select({ year: sql`distinct ${medalTally.year}` })
      .from(medalTally)
    return {
      years: years.map(year => year.year),
    }
  }
}
export const athleteHelper = new AthleteHelper()
