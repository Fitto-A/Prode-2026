import 'dotenv/config'
import { app, registerRoutes } from './app'

registerRoutes(app)

// Seed and cron jobs will be added in Tasks 9-10

const PORT = process.env.PORT ?? 3001

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`)
})
