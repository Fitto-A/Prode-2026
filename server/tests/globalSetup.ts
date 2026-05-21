import { config } from 'dotenv'
import { resolve } from 'path'

export default function setup() {
  // Load .env.test into process.env before any test workers start.
  // This ensures DATABASE_URL is available when PrismaClient is instantiated.
  config({ path: resolve(process.cwd(), '.env.test') })
}
