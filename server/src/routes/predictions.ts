import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'

export const predictionsRouter = Router()

const LOCK_MS = () => parseInt(process.env.LOCK_HOURS_BEFORE ?? '1') * 60 * 60 * 1000

predictionsRouter.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const predictions = await prisma.prediction.findMany({
      where: { userId: req.userId! },
    })
    res.json(predictions)
  } catch (err) {
    next(err)
  }
})

predictionsRouter.post('/:matchId', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const matchId = parseInt(req.params.matchId as string)
    const { homeScore, awayScore } = req.body

    if (typeof homeScore !== 'number' || typeof awayScore !== 'number') {
      res.status(400).json({ error: 'homeScore y awayScore deben ser números' })
      return
    }

    const match = await prisma.match.findUnique({ where: { id: matchId } })
    if (!match) {
      res.status(404).json({ error: 'Partido no encontrado' })
      return
    }

    const lockTime = new Date(match.startsAt.getTime() - LOCK_MS())
    if (new Date() > lockTime) {
      res.status(403).json({ error: 'Pronóstico cerrado para este partido' })
      return
    }

    const prediction = await prisma.prediction.upsert({
      where: { userId_matchId: { userId: req.userId!, matchId } },
      update: { homeScore, awayScore, points: null },
      create: { userId: req.userId!, matchId, homeScore, awayScore },
    })

    res.json(prediction)
  } catch (err) {
    next(err)
  }
})
