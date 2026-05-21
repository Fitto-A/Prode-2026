import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

export const matchesRouter = Router()

matchesRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const { stage } = req.query
    const matches = await prisma.match.findMany({
      where: stage ? { stage: stage as string } : {},
      include: { homeTeam: true, awayTeam: true },
      orderBy: { startsAt: 'asc' },
    })
    res.json(matches)
  } catch (err) {
    next(err)
  }
})
