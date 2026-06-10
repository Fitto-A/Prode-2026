import * as dotenv from 'dotenv'
dotenv.config()

import { prisma } from '../src/lib/prisma'

const email = process.argv[2]

if (!email) {
  console.error('Uso: npx tsx scripts/delete-user.ts <email>')
  process.exit(1)
}

async function main() {
  const user = await prisma.user.findUnique({ where: { email } })

  if (!user) {
    console.error(`No se encontró ningún usuario con email: ${email}`)
    process.exit(1)
  }

  console.log(`Eliminando usuario: ${user.name} (${user.email})`)

  const deletedPredictions = await prisma.prediction.deleteMany({
    where: { userId: user.id },
  })
  console.log(`✓ Predicciones eliminadas: ${deletedPredictions.count}`)

  await prisma.user.delete({ where: { id: user.id } })
  console.log(`✓ Usuario eliminado: ${user.email}`)
}

main()
  .catch(err => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
