import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import { app } from '../src/app'
import { prisma } from '../src/lib/prisma'

function makeAuthCookie(userId: string) {
  const token = jwt.sign({ userId, email: 'lb@grupoveraz.com.ar' }, 'test-secret-key')
  return `token=${token}`
}

// Seed teams and match once — these are not wiped by global beforeEach
beforeAll(async () => {
  await prisma.match.deleteMany()
  await prisma.team.deleteMany()

  await prisma.team.createMany({
    data: [
      { id: 20, name: 'Francia', flag: '🇫🇷', group: 'C' },
      { id: 21, name: 'Portugal', flag: '🇵🇹', group: 'C' },
    ],
  })
  await prisma.match.create({
    data: {
      id: 3001,
      group: 'C',
      stage: 'GROUP',
      homeTeamId: 20,
      awayTeamId: 21,
      startsAt: new Date('2026-06-15T20:00:00Z'),
      status: 'FINISHED',
      homeScore: 1,
      awayScore: 0,
    },
  })
})

describe('GET /leaderboard', () => {
  let userId: string

  // Re-create user and prediction after each global beforeEach wipe
  beforeEach(async () => {
    const user = await prisma.user.create({ data: { email: 'lb@grupoveraz.com.ar', name: 'LB Test' } })
    userId = user.id
    await prisma.prediction.create({
      data: { userId, matchId: 3001, homeScore: 1, awayScore: 0, points: 5 },
    })
  })

  it('returns 401 without auth', async () => {
    const res = await request(app).get('/leaderboard')
    expect(res.status).toBe(401)
  })

  it('returns ranked users with total points', async () => {
    const res = await request(app)
      .get('/leaderboard')
      .set('Cookie', makeAuthCookie(userId))

    expect(res.status).toBe(200)
    expect(res.body[0].totalPoints).toBe(5)
    expect(res.body[0].name).toBe('LB Test')
    expect(res.body[0].predictedCount).toBe(1)
  })

  it('includes establecimiento in each entry', async () => {
    // userId viene del beforeEach del describe
    await prisma.user.update({
      where: { id: userId },
      data: { establecimiento: 'Rawson' },
    })

    const res = await request(app)
      .get('/leaderboard')
      .set('Cookie', makeAuthCookie(userId))

    expect(res.status).toBe(200)
    expect(res.body[0].establecimiento).toBe('Rawson')
  })
})

describe('GET /users/me', () => {
  let userId: string

  beforeEach(async () => {
    const user = await prisma.user.create({ data: { email: 'lb@grupoveraz.com.ar', name: 'LB Test' } })
    userId = user.id
  })

  it('returns 401 without auth', async () => {
    const res = await request(app).get('/users/me')
    expect(res.status).toBe(401)
  })

  it('returns current user data', async () => {
    const res = await request(app)
      .get('/users/me')
      .set('Cookie', makeAuthCookie(userId))

    expect(res.status).toBe(200)
    expect(res.body.email).toBe('lb@grupoveraz.com.ar')
    expect(res.body.name).toBe('LB Test')
  })
})
