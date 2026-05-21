import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { errorHandler } from './middleware/error'
import { authRouter } from './routes/auth'
import { matchesRouter } from './routes/matches'
import { predictionsRouter } from './routes/predictions'
import { leaderboardRouter } from './routes/leaderboard'
import { usersRouter } from './routes/users'

export const app = express()

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())

export function registerRoutes(expressApp: express.Express) {
  expressApp.use('/auth', authRouter)
  expressApp.use('/matches', matchesRouter)
  expressApp.use('/predictions', predictionsRouter)
  expressApp.use('/leaderboard', leaderboardRouter)
  expressApp.use('/users', usersRouter)
  expressApp.use(errorHandler)
}
