import * as dotenv from 'dotenv'
dotenv.config()

import { prisma } from '../src/lib/prisma'
import { fetchAllMatches, mapStatus } from '../src/services/football-api'
import { calculatePoints } from '../src/services/scoring'

async function main() {
  const stuckMatches = await prisma.match.findMany({
    where: { status: 'LIVE' },
    select: { id: true },
  })

  if (stuckMatches.length === 0) {
    console.log('No hay partidos en estado LIVE en la base de datos.')
    return
  }

  console.log(`Encontré ${stuckMatches.length} partido(s) LIVE en la DB. Consultando API...`)
  const allMatches = await fetchAllMatches()
  const allMatchesById = new Map(allMatches.map(m => [m.id, m]))

  let finalized = 0

  for (const { id } of stuckMatches) {
    const m = allMatchesById.get(id)
    if (!m) {
      console.warn(`  Partido ${id} no encontrado en la API, saltando.`)
      continue
    }

    const status = mapStatus(m.status)
    console.log(`  Partido ${id}: API dice "${m.status}" -> "${status}" (${m.home_score}-${m.away_score})`)

    await prisma.match.update({
      where: { id },
      data: { status, homeScore: m.home_score, awayScore: m.away_score },
    })

    if (status === 'FINISHED' && m.home_score !== null && m.away_score !== null) {
      const predictions = await prisma.prediction.findMany({
        where: { matchId: id, points: null },
      })

      for (const pred of predictions) {
        const points = calculatePoints(
          { home: pred.homeScore, away: pred.awayScore },
          { home: m.home_score, away: m.away_score }
        )
        await prisma.prediction.update({
          where: { id: pred.id },
          data: { points },
        })
      }

      console.log(`  -> Finalizado. ${predictions.length} predicciones puntuadas.`)
      finalized++
    }
  }

  console.log(`\nListo. ${finalized} partido(s) finalizados.`)
}

main()
  .catch(err => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
