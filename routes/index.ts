import { Router } from 'express'
import { authRouter } from './auth.routes'
import { uploadRouter } from './upload.routes'
import { fileRouter } from './file.routes'
import { academyRouter } from './academy.routes'
import { grassRootRouter } from './grassroot.routes'
import { focusRouter } from './focus.routes'
import { weeklyRouter } from './weekly.routes'
import { leaderBoardRouter } from './leaderboard.routes'
import { coachRouter } from './coach.routes'
import { athleteRouter } from './athlete.routes'
import { centreRouter } from './centre.routes'
import { leagueRouter } from './league.routes'
import { filterRouter } from './filter.routes'

const router = Router()
router.use('/auth', authRouter)
router.use('/filter', filterRouter)
router.use('/upload', uploadRouter)
router.use('/file', fileRouter)
router.use('/academy', academyRouter)
router.use('/grassroot', grassRootRouter)
router.use('/focus', focusRouter)
router.use('/weekly', weeklyRouter)
router.use('/leaderboard', leaderBoardRouter)
router.use('/coach', coachRouter)
router.use('/athlete', athleteRouter)
router.use('/centre', centreRouter)
router.use('/league', leagueRouter)
export { router }
