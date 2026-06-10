import * as dotenv from 'dotenv'
dotenv.config()
import { prisma } from '../src/lib/prisma'

async function main() {
  const preds = await prisma.prediction.findMany({
    include: { match: { include: { homeTeam: true, awayTeam: true } } },
  })
  preds.forEach(p => {
    console.log(
      `pred: ${p.match.homeTeam?.name} ${p.homeScore}-${p.awayScore} ${p.match.awayTeam?.name}` +
      `  | real: ${p.match.homeScore}-${p.match.awayScore}` +
      `  | pts: ${p.points}`
    )
  })
}
main().finally(() => prisma.$disconnect())
