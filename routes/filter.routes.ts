import { Router } from 'express'
import {
  athleteController,
  centreController,
  weeklyController,
} from '../controllers'
const filterRouter = Router()
filterRouter.get('/monthly-competition', athleteController.monthlyFilter)
filterRouter.get('/categories', athleteController.categoriesFilter)
filterRouter.get(
  '/top-coach/year-filter',
  athleteController.getFocusAttendanceMOnthAndYearFilter,
)
filterRouter.get(
  '/weekly/month-and-year',
  weeklyController.getWeeklyMonthAndYearFilter,
)
filterRouter.get(
  '/monthly/month-and-year',
  athleteController.getMonthlyMonthAndYearFilter,
)
filterRouter.get('/monthly/centre', centreController.getMonthlyCentre)
filterRouter.get(
  '/academy/attendance-filter',
  athleteController.getAcademyAttendanceMOnthAndYearFilter,
)
filterRouter.get(
  '/focus/attendance-filter',
  athleteController.getFocusAttendanceMOnthAndYearFilter,
)
filterRouter.get(
  '/training-attendance-filter',
  centreController.trainingAttendanceFilter,
)
filterRouter.get('/league-year', centreController.getLeagueYearFilter)

export { filterRouter }
