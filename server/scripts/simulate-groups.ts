import * as dotenv from 'dotenv'
dotenv.config()

import { prisma } from '../src/lib/prisma'
import { calculatePoints } from '../src/services/scoring'

async function main() {
  const pendingMatches = await prisma.match.findMany({
    where: { stage: 'GROUP', status: { not: 'FINISHED' } },
  })

  if (pendingMatches.length === 0) {
    console.log('Nada que simular: todos los partidos GROUP ya están FINISHED.')
    return
  }

  let predictionsScored = 0

  for (const match of pendingMatches) {
    const homeScore = Math.floor(Math.random() * 5)
    const awayScore = Math.floor(Math.random() * 5)

    await prisma.match.update({
      where: { id: match.id },
      data: { status: 'FINISHED', homeScore, awayScore },
    })

    const predictions = await prisma.prediction.findMany({
      where: { matchId: match.id, points: null },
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
      predictionsScored++
    }
  }

  console.log(
    `Simulación completa: ${pendingMatches.length} partidos actualizados, ${predictionsScored} predicciones puntuadas.`
  )
}

main()
  .catch(err => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
