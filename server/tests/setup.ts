import { beforeEach, afterAll } from 'vitest'
import { config } from 'dotenv'
import { prisma } from '../src/lib/prisma'
import { app, registerRoutes } from '../src/app'

config({ path: '.env.test' })

registerRoutes(app)

beforeEach(async () => {
  await prisma.prediction.deleteMany()
  await prisma.magicToken.deleteMany()
  await prisma.user.deleteMany()
})

afterAll(async () => {
  await prisma.$disconnect()
})
