import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'
import { app } from '../src/app'
import { prisma } from '../src/lib/prisma'

vi.mock('../src/services/mailer', () => ({
  sendMagicLink: vi.fn().mockResolvedValue(undefined),
}))

describe('POST /auth/magic-link', () => {
  it('returns 400 if email is missing', async () => {
    const res = await request(app).post('/auth/magic-link').send({})
    expect(res.status).toBe(400)
  })

  it('returns 403 if domain is not allowed', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'user@gmail.com', name: 'Test', establecimiento: 'Rawson' })
    expect(res.status).toBe(403)
  })

  it('creates user with establecimiento and returns ok', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'ana@grupoveraz.com.ar', name: 'Ana García', establecimiento: 'Mar del Plata' })

    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)

    const user = await prisma.user.findUnique({ where: { email: 'ana@grupoveraz.com.ar' } })
    expect(user).not.toBeNull()
    expect(user!.name).toBe('Ana García')
    expect(user!.establecimiento).toBe('Mar del Plata')

    const token = await prisma.magicToken.findFirst({ where: { email: 'ana@grupoveraz.com.ar' } })
    expect(token).not.toBeNull()
    expect(token!.used).toBe(false)
  })

  it('does not duplicate user on second request', async () => {
    await request(app)
      .post('/auth/magic-link')
      .send({ email: 'ana@grupoveraz.com.ar', name: 'Ana García', establecimiento: 'Rawson' })
    await request(app)
      .post('/auth/magic-link')
      .send({ email: 'ana@grupoveraz.com.ar', name: 'Ana García', establecimiento: 'Rawson' })

    const count = await prisma.user.count({ where: { email: 'ana@grupoveraz.com.ar' } })
    expect(count).toBe(1)
  })
})

describe('POST /auth/magic-link — smart registration', () => {
  it('returns requiresName:true for unknown email without name', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'nuevo@grupoveraz.com.ar' })
    expect(res.status).toBe(200)
    expect(res.body.requiresName).toBe(true)
    expect(res.body.ok).toBe(false)
  })

  it('returns 400 if establecimiento is missing for new user', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'nuevo@grupoveraz.com.ar', name: 'Juan Pérez' })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/establecimiento/i)
  })

  it('returns 400 if establecimiento is invalid for new user', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'nuevo@grupoveraz.com.ar', name: 'Juan Pérez', establecimiento: 'Buenos Aires' })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/establecimiento/i)
  })

  it('creates user and sends link when name and establecimiento provided', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'nuevo2@grupoveraz.com.ar', name: 'Juan Pérez', establecimiento: 'Puerto Deseado' })
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
    expect(res.body.requiresName).toBeUndefined()

    const user = await prisma.user.findUnique({ where: { email: 'nuevo2@grupoveraz.com.ar' } })
    expect(user).not.toBeNull()
    expect(user!.establecimiento).toBe('Puerto Deseado')
  })

  it('sends link without name or establecimiento for existing user', async () => {
    await prisma.user.create({ data: { email: 'existente@grupoveraz.com.ar', name: 'Ana García' } })
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'existente@grupoveraz.com.ar' })
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
    expect(res.body.requiresName).toBeUndefined()
  })
})

describe('GET /auth/verify', () => {
  it('redirects to login with error=expired for unknown token', async () => {
    const res = await request(app).get('/auth/verify?token=nonexistent')
    expect(res.status).toBe(302)
    expect(res.headers.location).toContain('error=expired')
  })

  it('sets cookie and redirects to /predictions for valid token', async () => {
    await prisma.user.create({ data: { email: 'test@grupoveraz.com.ar', name: 'Test' } })
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)
    await prisma.magicToken.create({
      data: { email: 'test@grupoveraz.com.ar', token: 'valid-token-123', expiresAt },
    })

    const res = await request(app).get('/auth/verify?token=valid-token-123')
    expect(res.status).toBe(302)
    expect(res.headers.location).toContain('/predictions')
    expect(res.headers['set-cookie']).toBeDefined()

    const usedToken = await prisma.magicToken.findUnique({ where: { token: 'valid-token-123' } })
    expect(usedToken!.used).toBe(true)
  })
})
