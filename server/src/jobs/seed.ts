import 'dotenv/config'
import { prisma } from '../lib/prisma'
import { fetchAllMatches, mapStatus, mapStage } from '../services/football-api'
import { getFlagUrl } from '../lib/teamFlags'

export async function seedInitialData() {
  const matchCount = await prisma.match.count()
  if (matchCount > 0) {
    console.log('[seed] Database already seeded, skipping.')
    return
  }

  console.log('[seed] Fetching matches from WC2026 API...')
  const allMatches = await fetchAllMatches()
  console.log(`[seed] Got ${allMatches.length} total matches.`)

  // Build teamIdMap using API-provided team IDs
  const teamIdMap = new Map<string, number>()
  for (const m of allMatches) {
    if (m.home_team && m.home_team_id) teamIdMap.set(m.home_team, m.home_team_id)
    if (m.away_team && m.away_team_id) teamIdMap.set(m.away_team, m.away_team_id)
  }
  const teamNames = [...teamIdMap.keys()].sort()

  console.log(`[seed] Creating ${teamNames.length} teams...`)
  for (const name of teamNames) {
    const id = teamIdMap.get(name)!
    const match = allMatches.find(m =>
      (m.home_team === name || m.away_team === name) && m.group_name
    )
    const flag = getFlagUrl(name)
    if (!flag) console.warn(`[seed] No flag found for team: "${name}"`)
    await prisma.team.upsert({
      where: { id },
      update: { name, flag, group: match?.group_name ?? '' },
      create: { id, name, flag, group: match?.group_name ?? '' },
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
        homeTeamId: m.home_team_id ?? null,
        awayTeamId: m.away_team_id ?? null,
        stadium: m.stadium ?? '',
      },
      create: {
        id: m.id,
        group: m.group_name ?? null,
        stage,
        homeTeamId: m.home_team_id ?? null,
        awayTeamId: m.away_team_id ?? null,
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
