import { Router } from 'express'
import { zodValidationHandler, authMiddleware } from '../middlewares'
import { leagueController } from '../controllers'
export const leagueRouter = Router()
leagueRouter.get('/list', leagueController.getAwardList)
leagueRouter.get('/year', leagueController.getLeagueYears)
