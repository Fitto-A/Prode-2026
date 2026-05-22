import 'dotenv/config'
import { prisma } from '../lib/prisma'
import { fetchAllMatches, mapStatus, mapStage } from '../services/football-api'

export async function seedInitialData() {
  const matchCount = await prisma.match.count()
  if (matchCount > 0) {
    console.log('[seed] Database already seeded, skipping.')
    return
  }

  console.log('[seed] Fetching matches from WC2026 API...')
  const allMatches = await fetchAllMatches()
  console.log(`[seed] Got ${allMatches.length} total matches.`)

  // Extract unique team names — filter nulls (knockout placeholders like "TBD")
  const teamNames = [...new Set([
    ...allMatches.map(m => m.home_team),
    ...allMatches.map(m => m.away_team),
  ])].filter((name): name is string => !!name).sort()

  const teamIdMap = new Map<string, number>()
  teamNames.forEach((name, idx) => teamIdMap.set(name, idx + 1))

  console.log(`[seed] Creating ${teamNames.length} teams...`)
  for (const name of teamNames) {
    const id = teamIdMap.get(name)!
    const match = allMatches.find(m =>
      (m.home_team === name || m.away_team === name) && m.group_name
    )
    await prisma.team.upsert({
      where: { id },
      update: { name, group: match?.group_name ?? '' },
      create: { id, name, flag: '', group: match?.group_name ?? '' },
    })
  }

  console.log('[seed] Creating all matches...')
  let count = 0
  for (const m of allMatches) {
    const stage = mapStage(m.round)

    await prisma.match.upsert({
      where: { id: m.id },
      update: {
        status: mapStatus(m.status),
        homeScore: m.home_score,
        awayScore: m.away_score,
        homeTeamId: m.home_team ? teamIdMap.get(m.home_team) ?? null : null,
        awayTeamId: m.away_team ? teamIdMap.get(m.away_team) ?? null : null,
        stadium: m.stadium ?? '',
      },
      create: {
        id: m.id,
        group: m.group_name ?? null,
        stage,
        homeTeamId: m.home_team ? teamIdMap.get(m.home_team) ?? null : null,
        awayTeamId: m.away_team ? teamIdMap.get(m.away_team) ?? null : null,
        stadium: m.stadium ?? '',
        startsAt: new Date(m.kickoff_utc),
        status: mapStatus(m.status),
        homeScore: m.home_score,
        awayScore: m.away_score,
      },
    })
    count++
  }

  console.log(`[seed] ${count} matches saved.`)
  console.log('[seed] Seed complete.')
}
