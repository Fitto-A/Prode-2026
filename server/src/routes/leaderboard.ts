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

    const [users, exactCounts] = await Promise.all([
      prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, name: true, email: true, establecimiento: true },
      }),
      prisma.prediction.groupBy({
        by: ['userId'],
        where: { userId: { in: userIds }, points: 5 },
        _count: { id: true },
      }),
    ])

    const userMap = Object.fromEntries(users.map(u => [u.id, u]))
    const exactMap = Object.fromEntries(exactCounts.map(r => [r.userId, r._count.id]))

    const leaderboard = grouped
      .map(r => ({
        userId: r.userId,
        name: userMap[r.userId]?.name ?? '',
        email: userMap[r.userId]?.email ?? '',
        establecimiento: userMap[r.userId]?.establecimiento ?? null,
        totalPoints: r._sum.points ?? 0,
        predictedCount: r._count.id,
        exactCount: exactMap[r.userId] ?? 0,
      }))
      .sort((a, b) => b.totalPoints - a.totalPoints)

    res.json(leaderboard)
  } catch (err) {
    next(err)
  }
})
