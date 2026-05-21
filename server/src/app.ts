import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { errorHandler } from './middleware/error'

export const app = express()

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())

export function registerRoutes(expressApp: express.Express) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { authRouter } = require('./routes/auth')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { matchesRouter } = require('./routes/matches')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { predictionsRouter } = require('./routes/predictions')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { leaderboardRouter } = require('./routes/leaderboard')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { usersRouter } = require('./routes/users')

  expressApp.use('/auth', authRouter)
  expressApp.use('/matches', matchesRouter)
  expressApp.use('/predictions', predictionsRouter)
  expressApp.use('/leaderboard', leaderboardRouter)
  expressApp.use('/users', usersRouter)
  expressApp.use(errorHandler)
}
