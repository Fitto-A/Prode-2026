import * as dotenv from 'dotenv'
dotenv.config()

import { prisma } from '../src/lib/prisma'
import { calculatePoints } from '../src/services/scoring'

// Scores to use: [matchId, homeScore, awayScore]
// matchId 0 = first match in chronological order (overridden by FIRST_MATCH_SCORE)
const FIRST_MATCH_SCORE: [number, number] = [1, 1]

// Realistic random-ish pool
const SCORE_POOL: [number, number][] = [
  [1, 0], [2, 1], [0, 1], [1, 2], [2, 0],
  [0, 0], [3, 1], [1, 3], [2, 2], [0, 2],
]

function pickScore(seed: number): [number, number] {
  return SCORE_POOL[seed % SCORE_POOL.length]
}

async function main() {
  const allMatches = await prisma.match.findMany({
    where: { stage: 'GROUP', status: { not: 'FINISHED' } },
    include: { homeTeam: true, awayTeam: true },
    orderBy: { startsAt: 'asc' },
  })

  if (allMatches.length === 0) {
    console.log('No hay partidos pendientes de grupos.')
    return
  }

  // Get the first 2 distinct calendar days
  const days = [...new Set(allMatches.map(m => m.startsAt.toISOString().slice(0, 10)))].sort()
  const targetDays = new Set(days.slice(0, 2))

  const toSimulate = allMatches.filter(m => targetDays.has(m.startsAt.toISOString().slice(0, 10)))

  console.log(`\nSimulando primeras 2 fechas (${[...targetDays].join(', ')}) — ${toSimulate.length} partidos:\n`)

  let totalPredictions = 0

  for (let i = 0; i < toSimulate.length; i++) {
    const m = toSimulate[i]
    const [home, away] = i === 0 ? FIRST_MATCH_SCORE : pickScore(i * 3 + 7)

    await prisma.match.update({
      where: { id: m.id },
      data: { status: 'FINISHED', homeScore: home, awayScore: away },
    })

    const predictions = await prisma.prediction.findMany({
      where: { matchId: m.id },
    })

    for (const pred of predictions) {
      const points = calculatePoints(
        { home: pred.homeScore, away: pred.awayScore },
        { home, away },
      )
      await prisma.prediction.update({
        where: { id: pred.id },
        data: { points },
      })
    }

    totalPredictions += predictions.length
    const scoredLabel = predictions.length > 0 ? `${predictions.length} pred puntuadas` : 'sin pronósticos'
    console.log(`  [${m.id}] ${m.homeTeam?.name} ${home}-${away} ${m.awayTeam?.name}  (${scoredLabel})`)
  }

  console.log(`\n✓ ${toSimulate.length} partidos finalizados, ${totalPredictions} predicciones puntuadas.`)

  // Leaderboard snapshot
  const leaderboard = await prisma.prediction.groupBy({
    by: ['userId'],
    where: { points: { not: null } },
    _sum: { points: true },
    _count: { id: true },
    orderBy: { _sum: { points: 'desc' } },
  })

  if (leaderboard.length > 0) {
    const userIds = leaderboard.map(r => r.userId)
    const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true } })
    const userMap = new Map(users.map(u => [u.id, u.name]))

    console.log('\n--- Leaderboard snapshot ---')
    leaderboard.forEach((r, i) => {
      const name = userMap.get(r.userId) ?? r.userId
      console.log(`  ${i + 1}. ${name}  ${r._sum.points ?? 0} pts  (${r._count.id} pronósticos)`)
    })
  }
}

main()
  .catch(err => { console.error(err); process.exit(1) })
  .finally(() => prisma.$disconnect())
