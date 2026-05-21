import 'dotenv/config'
import { app, registerRoutes } from './app'

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET env var is required')

registerRoutes(app)

const PORT = process.env.PORT ?? 3001

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
