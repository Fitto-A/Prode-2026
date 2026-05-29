import 'dotenv/config'
import { prisma } from '../src/lib/prisma'
import { calculatePoints } from '../src/services/scoring'

async function main() {
  // 1. Find first 3 days of group stage matches
  const firstMatch = await prisma.match.findFirst({
    where: { stage: 'GROUP' },
    orderBy: { startsAt: 'asc' },
  })

  if (!firstMatch) {
    console.log('No group stage matches found.')
    return
  }

  const day0 = new Date(firstMatch.startsAt)
  day0.setUTCHours(0, 0, 0, 0)
  const cutoff = new Date(day0.getTime() + 3 * 24 * 60 * 60 * 1000)

  const matches = await prisma.match.findMany({
    where: { stage: 'GROUP', startsAt: { lt: cutoff } },
    include: { homeTeam: true, awayTeam: true },
    orderBy: { startsAt: 'asc' },
  })

  console.log(`\nFirst 3 days: ${day0.toISOString().slice(0, 10)} → ${cutoff.toISOString().slice(0, 10)}`)
  console.log(`Found ${matches.length} matches:\n`)
  matches.forEach(m => {
    const day = m.startsAt.toISOString().slice(0, 10)
    console.log(`  [${m.id}] ${day} G${m.group} ${m.homeTeam?.name} vs ${m.awayTeam?.name}  (${m.homeScore ?? '?'}-${m.awayScore ?? '?'}) [${m.status}]`)
  })

  // 2. Realistic test scores (varied results to test scoring edge cases)
  const testScores: Record<number, [number, number]> = {}
  const fixtures: [number, number][] = [
    [1, 0], [2, 1], [0, 0], [3, 1], [1, 2],
    [0, 1], [2, 0], [1, 1], [2, 2], [1, 0],
    [0, 2], [3, 0], [1, 1], [2, 1], [0, 0],
    [1, 3], [2, 0], [1, 0], [0, 1], [1, 2],
  ]

  matches.forEach((m, i) => {
    testScores[m.id] = fixtures[i % fixtures.length]
  })

  // 3. Update matches and calculate points
  console.log('\nSetting results and calculating points...\n')
  let totalPredictions = 0

  for (const m of matches) {
    const [home, away] = testScores[m.id]

    await prisma.match.update({
      where: { id: m.id },
      data: { status: 'FINISHED', homeScore: home, awayScore: away },
    })

    const predictions = await prisma.prediction.findMany({ where: { matchId: m.id } })

    for (const pred of predictions) {
      const points = calculatePoints(
        { home: pred.homeScore, away: pred.awayScore },
        { home, away }
      )
      await prisma.prediction.update({
        where: { id: pred.id },
        data: { points },
      })
    }

    totalPredictions += predictions.length
    console.log(`  [${m.id}] ${m.homeTeam?.name} ${home}-${away} ${m.awayTeam?.name}  → ${predictions.length} predictions scored`)
  }

  console.log(`\nDone. ${matches.length} matches finalized, ${totalPredictions} predictions scored.`)

  // 4. Print leaderboard snapshot
  const leaderboard = await prisma.prediction.groupBy({
    by: ['userId'],
    where: { points: { not: null } },
    _sum: { points: true },
    _count: { id: true },
    orderBy: { _sum: { points: 'desc' } },
  })

  const userIds = leaderboard.map(r => r.userId)
  const users = await prisma.user.findMany({ where: { id: { in: userIds } } })
  const userMap = new Map(users.map(u => [u.id, u.name ?? u.email]))

  console.log('\n--- Leaderboard snapshot ---')
  leaderboard.forEach((r, i) => {
    const name = userMap.get(r.userId) ?? r.userId
    console.log(`  ${i + 1}. ${name}  ${r._sum.points ?? 0} pts  (${r._count.id} preds)`)
  })
}

main().finally(() => prisma.$disconnect())
