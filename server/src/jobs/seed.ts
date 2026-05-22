import 'dotenv/config'
import { prisma } from '../lib/prisma'
import { fetchTeams, fetchFixtures, mapStatus, mapStage } from '../services/football-api'

export async function seedInitialData() {
  const matchCount = await prisma.match.count()
  if (matchCount > 0) {
    console.log('[seed] Database already seeded, skipping.')
    return
  }

  console.log('[seed] Seeding teams...')
  const teamsResponse = await fetchTeams()

  for (const { team } of teamsResponse) {
    await prisma.team.upsert({
      where: { id: team.id },
      update: { name: team.name },
      create: { id: team.id, name: team.name, flag: '', group: '' },
    })
  }
  console.log(`[seed] ${teamsResponse.length} teams saved.`)

  console.log('[seed] Seeding fixtures...')
  const fixtures = await fetchFixtures()

  let count = 0
  for (const f of fixtures) {
    const stage = mapStage(f.league.round)
    if (stage !== 'GROUP') continue

    const group = f.league.round.replace(/group stage\s*-\s*/i, '').trim()

    await prisma.team.updateMany({
      where: { id: f.teams.home.id },
      data: { group },
    })

    await prisma.match.upsert({
      where: { id: f.fixture.id },
      update: {
        status: mapStatus(f.fixture.status.short),
        homeScore: f.goals.home,
        awayScore: f.goals.away,
      },
      create: {
        id: f.fixture.id,
        group,
        stage: 'GROUP',
        homeTeamId: f.teams.home.id,
        awayTeamId: f.teams.away.id,
        startsAt: new Date(f.fixture.date),
        status: mapStatus(f.fixture.status.short),
        homeScore: f.goals.home,
        awayScore: f.goals.away,
      },
    })
    count++
  }

  console.log(`[seed] ${count} group stage matches saved.`)
  console.log('[seed] Seed complete.')
}
