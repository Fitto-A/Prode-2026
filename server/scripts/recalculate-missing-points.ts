import * as dotenv from 'dotenv'
dotenv.config()

import { prisma } from '../src/lib/prisma'
import { calculatePoints } from '../src/services/scoring'

async function main() {
  const predictions = await prisma.prediction.findMany({
    where: {
      points: null,
      match: {
        status: 'FINISHED',
        homeScore: { not: null },
        awayScore: { not: null },
      },
    },
    include: {
      match: { select: { id: true, homeScore: true, awayScore: true } },
    },
  })

  if (predictions.length === 0) {
    console.log('No hay predicciones sin puntaje para partidos finalizados.')
    return
  }

  console.log(`Encontré ${predictions.length} predicciones sin puntaje. Calculando...`)

  let updated = 0
  for (const pred of predictions) {
    const { homeScore, awayScore } = pred.match
    const points = calculatePoints(
      { home: pred.homeScore, away: pred.awayScore },
      { home: homeScore!, away: awayScore! }
    )
    await prisma.prediction.update({
      where: { id: pred.id },
      data: { points },
    })
    updated++
  }

  console.log(`Listo. ${updated} predicciones puntuadas.`)
}

main()
  .catch(err => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
