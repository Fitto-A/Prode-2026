import * as dotenv from 'dotenv'
dotenv.config()

import { prisma } from '../src/lib/prisma'

async function main() {
  console.log('Iniciando limpieza de datos...')

  const deletedPredictions = await prisma.prediction.deleteMany({})
  console.log(`✓ Predicciones eliminadas: ${deletedPredictions.count}`)

  const resetMatches = await prisma.match.updateMany({
    where: {
      OR: [
        { status: { not: 'SCHEDULED' } },
        { homeScore: { not: null } },
        { awayScore: { not: null } },
      ],
    },
    data: { status: 'SCHEDULED', homeScore: null, awayScore: null },
  })
  console.log(`✓ Partidos reseteados: ${resetMatches.count}`)

  const userCount = await prisma.user.count()
  console.log(`✓ Usuarios conservados: ${userCount}`)

  console.log('\nBase de datos limpia. Lista para nueva ronda.')
}

main()
  .catch(err => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
