import { describe, it, expect, beforeAll } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import { app } from '../src/app'
import { prisma } from '../src/lib/prisma'

async function seedTestMatch() {
  await prisma.team.createMany({
    data: [
      { id: 1, name: 'Argentina', flag: '🇦🇷', group: 'A' },
      { id: 2, name: 'Brasil', flag: '🇧🇷', group: 'A' },
    ],
    skipDuplicates: true,
  })
  return prisma.match.create({
    data: {
      id: 1001,
      group: 'A',
      stage: 'GROUP',
      homeTeamId: 1,
      awayTeamId: 2,
      startsAt: new Date('2026-06-13T18:00:00Z'),
      status: 'SCHEDULED',
    },
  })
}

function makeAuthCookie(userId: string) {
  const token = jwt.sign({ userId, email: 'test@grupoveraz.com.ar' }, 'test-secret-key')
  return `token=${token}`
}

describe('GET /matches', () => {
  let testUserId: string

  beforeAll(async () => {
    await prisma.match.deleteMany()
    await prisma.team.deleteMany()
    await seedTestMatch()
    const user = await prisma.user.create({
      data: { email: 'test@grupoveraz.com.ar', name: 'Test' },
    })
    testUserId = user.id
  })

  it('returns 401 without auth', async () => {
    const res = await request(app).get('/matches')
    expect(res.status).toBe(401)
  })

  it('returns matches with team data', async () => {
    const res = await request(app)
      .get('/matches')
      .set('Cookie', makeAuthCookie(testUserId))

    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].homeTeam.name).toBe('Argentina')
    expect(res.body[0].awayTeam.name).toBe('Brasil')
  })

  it('filters by stage', async () => {
    const res = await request(app)
      .get('/matches?stage=GROUP')
      .set('Cookie', makeAuthCookie(testUserId))

    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
  })
})
