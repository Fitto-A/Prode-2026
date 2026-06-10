import * as dotenv from 'dotenv'
dotenv.config()

import { prisma } from '../src/lib/prisma'

async function main() {
  const matches = await prisma.match.findMany({
    where: { stage: 'GROUP' },
    include: { homeTeam: true, awayTeam: true },
    orderBy: { startsAt: 'asc' },
    take: 60,
  })

  const byDay: Record<string, typeof matches> = {}
  for (const m of matches) {
    const day = m.startsAt.toISOString().slice(0, 10)
    byDay[day] = [...(byDay[day] ?? []), m]
  }

  const days = Object.keys(byDay).sort()
  days.slice(0, 6).forEach((day, di) => {
    console.log(`\nDia ${di + 1} [${day}] — ${byDay[day].length} partidos:`)
    byDay[day].forEach(m => {
      console.log(`  [id:${m.id}] G${m.group} ${m.homeTeam?.name} vs ${m.awayTeam?.name}  (${m.homeScore ?? '?'}-${m.awayScore ?? '?'}) [${m.status}]`)
    })
  })
}

main().finally(() => prisma.$disconnect())
