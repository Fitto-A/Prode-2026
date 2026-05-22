import cron from 'node-cron'
import { prisma } from '../lib/prisma'
import { fetchLiveFixtures, mapStatus } from '../services/football-api'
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
  const liveFixtures = await fetchLiveFixtures()

  for (const f of liveFixtures) {
    const match = await prisma.match.findUnique({ where: { id: f.fixture.id } })
    if (!match) continue

    const status = mapStatus(f.fixture.status.short)
    await prisma.match.update({
      where: { id: f.fixture.id },
      data: { status, homeScore: f.goals.home, awayScore: f.goals.away },
    })

    if (status === 'FINISHED' && f.goals.home !== null && f.goals.away !== null) {
      await finalizeMatch(f.fixture.id, f.goals.home, f.goals.away)
    }
  }
}

export function startSyncJobs() {
  cron.schedule('*/15 * * * *', () => {
    syncLiveMatches().catch(err => console.error('[sync] Error:', err))
  })

  console.log('[sync] Cron jobs started.')
}
