import cron from 'node-cron'
import { prisma } from '../lib/prisma'
import { fetchAllMatches, fetchLiveMatches, mapStatus } from '../services/football-api'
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
  const liveMatchIds = new Set(liveMatches.map(m => m.id))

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

  // Partidos que siguen LIVE en la DB pero ya no aparecen en el endpoint live -> terminaron
  // También incluye partidos SCHEDULED que ya deberían haber comenzado (para no perder los que se saltaron la fase LIVE)
  const now = new Date()
  const stuckMatches = await prisma.match.findMany({
    where: {
      OR: [
        { status: 'LIVE' },
        { status: 'SCHEDULED', startsAt: { lt: now } },
      ],
    },
    select: { id: true, status: true },
  })
  const missingIds = stuckMatches
    .map(m => m.id)
    .filter(id => !liveMatchIds.has(id))

  if (missingIds.length > 0) {
    console.log(`[sync] ${missingIds.length} match(es) to check (LIVE disappeared or SCHEDULED past start)...`)
    const allMatches = await fetchAllMatches()
    const allMatchesById = new Map(allMatches.map(m => [m.id, m]))

    for (const id of missingIds) {
      const m = allMatchesById.get(id)
      if (!m) continue

      let status = mapStatus(m.status)

      // Un partido que estaba LIVE y ya no aparece en el endpoint live terminó.
      // Si mapStatus devuelve SCHEDULED (status desconocido de la API), forzar FINISHED
      // para evitar regresión LIVE → SCHEDULED que impide calcular puntos.
      const currentDbStatus = stuckMatches.find(sm => sm.id === id)?.status
      if (currentDbStatus === 'LIVE' && status === 'SCHEDULED') {
        console.warn(`[sync] Match ${id}: was LIVE, API returned unrecognized status "${m.status}", forcing FINISHED`)
        status = 'FINISHED'
      }

      // SCHEDULED → LIVE transition must only happen via the live endpoint.
      // If a SCHEDULED match isn't in the live endpoint but the all-matches API
      // returns LIVE, the API hasn't updated yet. Skip it — the live endpoint
      // will pick it up next cycle, or it will appear as FINISHED later.
      if (currentDbStatus === 'SCHEDULED' && status !== 'FINISHED') {
        console.log(`[sync] Match ${id}: SCHEDULED not in live endpoint, API status "${m.status}" is not FINISHED — skipping`)
        continue
      }

      console.log(`[sync] Match ${id}: API status "${m.status}" -> "${status}" (${m.home_score}-${m.away_score})`)
      await prisma.match.update({
        where: { id },
        data: { status, homeScore: m.home_score, awayScore: m.away_score },
      })

      if (status === 'FINISHED' && m.home_score !== null && m.away_score !== null) {
        await finalizeMatch(id, m.home_score, m.away_score)
      }
    }
  }
}

export function startSyncJobs() {
  cron.schedule('*/15 * * * *', () => {
    syncLiveMatches().catch(err => console.error('[sync] Error:', err))
  })

  console.log('[sync] Cron jobs started.')
}
