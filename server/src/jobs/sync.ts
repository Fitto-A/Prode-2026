import cron from 'node-cron'
import { prisma } from '../lib/prisma'
import { fetchLiveMatches, mapStatus } from '../services/football-api'
import { calculatePoints } from '../services/scoring'

async function hasTodayMatches(): Promise<boolean> {
  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)

  const count = await prisma.match.count({
    where: { startsAt: { gte: startOfDay, lt: endOfDay }, status: { not: 'FINISHED' } },
  })
  return count > 0
}

async function finalizeMatch(matchId: number, homeScore: number, awayScore: number) {
  const predictions = await prisma.prediction.findMany({
    where: { matchId, points: null },
  })

  for (const pred of predictions) {
    const points = calculatePoints(
      { home: pred.homeScore, away: pred.awayScore },
      { home: homeScore, away: awayScore }
    )
    await prisma.prediction.update({
      where: { id: pred.id },
      data: { points },
    })
  }

  console.log(`[sync] Match ${matchId} finalized. ${predictions.length} predictions scored.`)
}

async function syncLiveMatches() {
  if (!(await hasTodayMatches())) return

  console.log('[sync] Checking live matches...')
  const liveMatches = await fetchLiveMatches()

  for (const m of liveMatches) {
    const match = await prisma.match.findUnique({ where: { id: m.id } })
    if (!match) continue

    const status = mapStatus(m.status)
    await prisma.match.update({
      where: { id: m.id },
      data: { status, homeScore: m.home_score, awayScore: m.away_score },
    })

    if (status === 'FINISHED' && m.home_score !== null && m.away_score !== null) {
      await finalizeMatch(m.id, m.home_score, m.away_score)
    }
  }
}

export function startSyncJobs() {
  cron.schedule('*/15 * * * *', () => {
    syncLiveMatches().catch(err => console.error('[sync] Error:', err))
  })

  console.log('[sync] Cron jobs started.')
}
