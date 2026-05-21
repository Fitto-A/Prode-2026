import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import { app } from '../src/app'
import { prisma } from '../src/lib/prisma'

async function setupFixtures() {
  await prisma.team.createMany({
    data: [
      { id: 10, name: 'España', flag: '🇪🇸', group: 'B' },
      { id: 11, name: 'Alemania', flag: '🇩🇪', group: 'B' },
    ],
    skipDuplicates: true,
  })
  const openMatch = await prisma.match.create({
    data: {
      id: 2001,
      group: 'B',
      stage: 'GROUP',
      homeTeamId: 10,
      awayTeamId: 11,
      startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      status: 'SCHEDULED',
    },
  })
  const lockedMatch = await prisma.match.create({
    data: {
      id: 2002,
      group: 'B',
      stage: 'GROUP',
      homeTeamId: 10,
      awayTeamId: 11,
      startsAt: new Date(Date.now() - 60 * 60 * 1000),
      status: 'LIVE',
    },
  })
  return { openMatch, lockedMatch }
}

function makeAuthCookie(userId: string) {
  const token = jwt.sign({ userId, email: 'pred@grupoveraz.com.ar' }, 'test-secret-key')
  return `token=${token}`
}

describe('Predictions', () => {
  let userId: string

  beforeAll(async () => {
    // Seed teams and matches once (matches/teams not wiped by global beforeEach)
    await prisma.match.deleteMany()
    await prisma.team.deleteMany()
    await setupFixtures()
  })

  // The global beforeEach in setup.ts wipes users before each test.
  // Re-create the test user after global cleanup.
  beforeEach(async () => {
    const user = await prisma.user.create({
      data: { email: 'pred@grupoveraz.com.ar', name: 'Pred Test' },
    })
    userId = user.id
  })

  it('GET /predictions/me returns 401 without auth', async () => {
    const res = await request(app).get('/predictions/me')
    expect(res.status).toBe(401)
  })

  it('GET /predictions/me returns empty array initially', async () => {
    const res = await request(app)
      .get('/predictions/me')
      .set('Cookie', makeAuthCookie(userId))
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('POST /predictions/:matchId saves prediction', async () => {
    const res = await request(app)
      .post('/predictions/2001')
      .set('Cookie', makeAuthCookie(userId))
      .send({ homeScore: 2, awayScore: 1 })

    expect(res.status).toBe(200)
    expect(res.body.homeScore).toBe(2)
    expect(res.body.awayScore).toBe(1)
  })

  it('POST /predictions/:matchId updates existing prediction', async () => {
    // First create a prediction
    await request(app)
      .post('/predictions/2001')
      .set('Cookie', makeAuthCookie(userId))
      .send({ homeScore: 2, awayScore: 1 })

    // Then update it
    await request(app)
      .post('/predictions/2001')
      .set('Cookie', makeAuthCookie(userId))
      .send({ homeScore: 3, awayScore: 0 })

    const preds = await prisma.prediction.findMany({ where: { userId, matchId: 2001 } })
    expect(preds).toHaveLength(1)
    expect(preds[0].homeScore).toBe(3)
  })

  it('POST /predictions/:matchId returns 403 when match is locked', async () => {
    const res = await request(app)
      .post('/predictions/2002')
      .set('Cookie', makeAuthCookie(userId))
      .send({ homeScore: 1, awayScore: 1 })
    expect(res.status).toBe(403)
  })

  it('POST /predictions/:matchId returns 400 for invalid body', async () => {
    const res = await request(app)
      .post('/predictions/2001')
      .set('Cookie', makeAuthCookie(userId))
      .send({ homeScore: 'abc' })
    expect(res.status).toBe(400)
  })
})
