import { Router } from 'express'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma'
import { sendMagicLink } from '../services/mailer'

export const authRouter = Router()

const getAllowedDomains = () =>
  (process.env.ALLOWED_DOMAINS ?? 'grupoveraz.com.ar').split(',').map(d => d.trim())

const ESTABLECIMIENTOS = ['Mar del Plata', 'Rawson', 'Puerto Deseado']

authRouter.post('/magic-link', async (req, res, next) => {
  try {
    const { email, name, establecimiento } = req.body

    if (!email || typeof email !== 'string') {
      res.status(400).json({ error: 'Email requerido' })
      return
    }

    const domain = email.split('@')[1]
    if (!getAllowedDomains().includes(domain)) {
      res.status(403).json({ error: 'Dominio no permitido' })
      return
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })

    if (!existingUser) {
      const trimmedName = name?.trim()
      if (!trimmedName) {
        res.json({ ok: false, requiresName: true })
        return
      }
      if (!establecimiento || typeof establecimiento !== 'string' || !ESTABLECIMIENTOS.includes(establecimiento)) {
        res.status(400).json({ error: 'Establecimiento inválido' })
        return
      }
      await prisma.user.create({ data: { email, name: trimmedName, establecimiento } })
    }

    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)
    await prisma.magicToken.create({ data: { email, token, expiresAt } })

    await sendMagicLink(email, token)

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

authRouter.get('/verify', async (req, res, next) => {
  try {
    const { token } = req.query

    if (!token || typeof token !== 'string') {
      res.redirect(`${process.env.FRONTEND_URL}/login?error=invalid`)
      return
    }

    const magicToken = await prisma.magicToken.findUnique({ where: { token } })

    if (!magicToken || magicToken.used || magicToken.expiresAt < new Date()) {
      res.redirect(`${process.env.FRONTEND_URL}/login?error=expired`)
      return
    }

    await prisma.magicToken.update({ where: { token }, data: { used: true } })

    const user = await prisma.user.findUnique({ where: { email: magicToken.email } })
    if (!user) {
      res.redirect(`${process.env.FRONTEND_URL}/login?error=invalid`)
      return
    }

    const jwtToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    )

    res.cookie('token', jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    })

    res.redirect(`${process.env.FRONTEND_URL}/predictions`)
  } catch (err) {
    next(err)
  }
})

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('token')
  res.json({ ok: true })
})
