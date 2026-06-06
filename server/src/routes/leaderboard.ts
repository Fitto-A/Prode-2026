import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

export const leaderboardRouter = Router()

leaderboardRouter.get('/', requireAuth, async (_req, res, next) => {
  try {
    const grouped = await prisma.prediction.groupBy({
      by: ['userId'],
      _sum: { points: true },
      _count: { id: true },
    })

    const userIds = grouped.map(r => r.userId)
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true, establecimiento: true },
    })

    const userMap = Object.fromEntries(users.map(u => [u.id, u]))

    const leaderboard = grouped
      .map(r => ({
        userId: r.userId,
        name: userMap[r.userId]?.name ?? '',
        email: userMap[r.userId]?.email ?? '',
        establecimiento: userMap[r.userId]?.establecimiento ?? null,
        totalPoints: r._sum.points ?? 0,
        predictedCount: r._count.id,
      }))
      .sort((a, b) => b.totalPoints - a.totalPoints)

    res.json(leaderboard)
  } catch (err) {
    next(err)
  }
})
