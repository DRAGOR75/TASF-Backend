import { sql } from 'drizzle-orm/sql'
import {
  pgTable,
  uuid,
  varchar,
  integer,
  serial,
  unique,
  jsonb,
  timestamp,
  pgEnum,
  text,
  date,
  decimal,
} from 'drizzle-orm/pg-core'

export const athleteCentre = pgTable('athlete_centre', {
  id: serial('id').primaryKey(),
  centre: varchar('centre', { length: 255 }).unique(),
})
const genderEnum = pgEnum('gender', ['male', 'female', 'other'])
export const coach = pgTable(
  'coach',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    profileImg: text('profile_img').default(''),
    coach: varchar('coach_name', { length: 255 }),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(table.coach),
    }
  },
)

export const centreSchedule = pgTable('centre_schedule', {
  id: serial('id').primaryKey(),
  centreId: integer('centre_id').default(0),
  time: varchar('duration', { length: 150 }),
  day: varchar('day', { length: 100 }),
  schedule: varchar('duration_schedule', { length: 100 }),
})

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  category: varchar('category', { length: 255 }),
  type: varchar('type', { length: 255 }),
  age: integer('age'),
  group: varchar('group', { length: 255 }),
})

export const athletesPersonalInfo = pgTable(
  'athletes_personal_info',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slNo: varchar('sl_no'),
    athleteName: varchar('athlete_name'),
    profileImg: text('profile_img').default(''),
    gender: genderEnum('gender').default('other'),
    dateOfBirth: date('date_of_birth'),
    centre: integer('centre'),
    group: varchar('group'),
    coach: jsonb('coach'),
    fatherName: varchar('father_name', { length: 200 }),
    motherName: varchar('mother_name', { length: 200 }),
    bloodGroup: varchar('blood_group', { length: 200 }),
    mrNos: varchar('mr_nos', { length: 200 }),
    schoolName: varchar('school_name', { length: 255 }),
    class: varchar('class', { length: 200 }),
    hostelRoomNo: varchar('hostel_room_no', { length: 200 }),
    aadharCardNo: varchar('aadhar_no'),
    dobCertificate: varchar('date_of_birth_certificate', {
      length: 200,
    }),
    passportNo: varchar('passport_no', { length: 200 }),
    dateOfIssue: varchar('date_of_issue'),
    validTill: varchar('valid_till'),
    contactNo: jsonb('emergency_contact_no'),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(table.slNo),
    }
  },
)

export const medalTally = pgTable(
  'league_details',
  {
    id: serial('id').primaryKey(),
    athleteId: uuid('athlete_id'),
    ifscCategory: varchar('ifsc_category'),
    nationalCategory: varchar('national_category'),
    leagueName: varchar('league_name'),
    year: integer('league_year'),
    gold: integer('gold'),
    silver: integer('silver'),
    bronze: integer('bronze'),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.athleteId,
        table.year,
        table?.leagueName,
      ),
    }
  },
)

export const athleteAttendance = pgTable(
  'athlete_attendance',
  {
    id: serial('id').primaryKey(),
    athleteId: uuid('athlete_id'),
    attendance: integer('attendance'),
    ifscCategory: varchar('ifsc_category'),
    nationalCategory: varchar('national_category'),
    month: integer('month'),
    year: integer('year'),
    group: varchar('group'),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.athleteId,
        table.year,
        table?.month,
        table.group,
      ),
    }
  },
)
export const academyClimbingAttendance = pgTable(
  'academy_climbing_attendance',
  {
    id: serial('id').primaryKey(),
    athleteId: uuid('athlete_id'),
    attendedSession: integer('attended_sessions'),
    month: integer('month'),
    year: integer('year'),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.athleteId,
        table.year,
        table?.month,
      ),
    }
  },
)

export const physioAttendance = pgTable(
  'physio_attendance',
  {
    id: serial('id').primaryKey(),
    athleteId: uuid('athlete_id'),
    attendedSession: integer('attended_sessions'),
    totalSession: integer('total_sessions'),
    month: integer('month'),
    year: integer('year'),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.athleteId,
        table.year,
        table?.month,
      ),
    }
  },
)

export const massageAttendance = pgTable(
  'massage_attendance',
  {
    id: serial('id').primaryKey(),
    athleteId: uuid('athlete_id'),
    attendedSession: integer('attended_sessions'),
    totalSession: integer('total_sessions'),
    month: integer('month'),
    year: integer('year'),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.athleteId,
        table.year,
        table?.month,
      ),
    }
  },
)

export const sAndCAttendance = pgTable(
  's_and_c_attendance',
  {
    id: serial('id').primaryKey(),
    athleteId: uuid('athlete_id'),
    attendedSession: integer('attended_sessions'),
    totalSession: integer('total_sessions'),
    month: integer('month'),
    year: integer('year'),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.athleteId,
        table.year,
        table?.month,
      ),
    }
  },
)

export const bodyComposition = pgTable('body_composition', {
  id: serial('id').primaryKey(),
  athleteId: uuid('athlete_id'),
  bmi: decimal('bmi', { precision: 4, scale: 2 }),
  supplementation: varchar('supplementation'),
})
export const bloodReport = pgTable('blood_report', {
  id: serial('id').primaryKey(),
  athleteId: uuid('athlete_id'),
  comments: varchar('comments'),
})

export const injuryReport = pgTable('injury_report', {
  id: serial('id').primaryKey(),
  athleteId: uuid('athlete_id'),
  lastUpdate: varchar('last_update'),
})

export const monthlyCompetition = pgTable(
  'monthly_competition',
  {
    id: serial('id').primaryKey(),
    athleteId: uuid('athlete_id'),
    group: varchar('group'),
    centre: integer('centre'),
    ifscCategory: varchar('ifsc_category'),
    nationalCategory: varchar('national_category'),
    coach: jsonb('coach'),
    month: integer('month'),
    year: integer('year'),
    bouldering: varchar('bouldering'),
    leadTime: varchar('lead_time'),
    leadHold: decimal('lead_hold', { precision: 4, scale: 2 }),
    speedTime: varchar('speed_time'),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.athleteId,
        table.year,
        table?.month,
        table?.group,
      ),
    }
  },
)
export const weeklyCompetition = pgTable(
  'weekly_competition',
  {
    id: serial('id').primaryKey(),
    athleteId: uuid('athlete_id'),
    ifscCategory: varchar('ifsc_category'),
    nationalCategory: varchar('national_category'),
    group: varchar('group'),
    centre: integer('centre'),
    coach: jsonb('coach'),
    competitionDate: date('competition_date'),
    point: decimal('point', { precision: 10, scale: 2 }),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.athleteId,
        table?.competitionDate,
        table?.group,
      ),
    }
  },
)

export const uploadExcel = pgTable('upload_excel', {
  id: serial('id').primaryKey(),
  filePath: varchar('file_url').default(''),
  fileName: varchar('file_name').default(''),
  createdAt: timestamp('created_at').defaultNow(),
})
export const food = pgTable(
  'food_schedule',
  {
    id: serial('id').primaryKey(),
    day: varchar('day').default(''),
    duration: varchar('duration').default(''),
    diet: varchar('diet').default(''),
  },
  table => {
    return {
      uniqueCategoryTypeGroup: unique().on(
        table.day,
        table.duration,
        table?.diet,
      ),
    }
  },
)
