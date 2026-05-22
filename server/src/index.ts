import 'dotenv/config'
import { app, registerRoutes } from './app'
import { seedInitialData } from './jobs/seed'
import { startSyncJobs } from './jobs/sync'

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET env var is required')

registerRoutes(app)

const PORT = process.env.PORT ?? 3001

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`)
  await seedInitialData()
  startSyncJobs()
})
