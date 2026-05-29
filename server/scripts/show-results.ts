import 'dotenv/config'
import { prisma } from '../src/lib/prisma'

async function main() {
const data = await prisma.prediction.findMany({
  where: { points: { not: null } },
  include: {
    user: { select: { name: true, email: true } },
    match: { include: { homeTeam: true, awayTeam: true } },
  },
  orderBy: { match: { startsAt: 'asc' } },
})

console.log('--- Predicciones vs Resultados ---\n')
data.forEach(p => {
  const m = p.match
  const actual = `${m.homeScore}-${m.awayScore}`
  const pred = `${p.homeScore}-${p.awayScore}`
  const user = p.user.name ?? p.user.email
  console.log(`${m.startsAt.toISOString().slice(0, 10)} | ${m.homeTeam?.name} vs ${m.awayTeam?.name}`)
  console.log(`  Usuario: ${user}`)
  console.log(`  Resultado real: ${actual}  |  Pronóstico: ${pred}  |  Puntos: ${p.points}\n`)
})

const total = data.reduce((sum, p) => sum + (p.points ?? 0), 0)
console.log(`Total puntos acumulados: ${total}`)

await prisma.$disconnect()
}

main()
