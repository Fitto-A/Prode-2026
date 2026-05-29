# Simulate Groups Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a dev script that marks all pending GROUP stage matches as FINISHED with random scores and scores existing predictions, simulating the DB state just before the knockout stage.

**Architecture:** Standalone TypeScript script in `server/scripts/simulate-groups.ts`. Uses Prisma directly with `ts-node --transpile-only` (no emit, no rootDir constraint). Imports `calculatePoints` from `src/services/scoring.ts` and the shared Prisma client from `src/lib/prisma.ts`. Loads `.env` via `dotenv` at the top.

**Tech Stack:** TypeScript, Prisma 7, pg, dotenv, ts-node

---

### Task 1: Create the simulate-groups script

**Files:**
- Create: `server/scripts/simulate-groups.ts`

- [ ] **Step 1: Create `server/scripts/simulate-groups.ts`** with the following content:

```typescript
import * as dotenv from 'dotenv'
dotenv.config()

import { prisma } from '../src/lib/prisma'
import { calculatePoints } from '../src/services/scoring'

async function main() {
  const pendingMatches = await prisma.match.findMany({
    where: { stage: 'GROUP', status: { not: 'FINISHED' } },
  })

  if (pendingMatches.length === 0) {
    console.log('Nada que simular: todos los partidos GROUP ya están FINISHED.')
    return
  }

  let predictionsScored = 0

  for (const match of pendingMatches) {
    const homeScore = Math.floor(Math.random() * 5)
    const awayScore = Math.floor(Math.random() * 5)

    await prisma.match.update({
      where: { id: match.id },
      data: { status: 'FINISHED', homeScore, awayScore },
    })

    const predictions = await prisma.prediction.findMany({
      where: { matchId: match.id, points: null },
    })

    for (const pred of predictions) {
      const points = calculatePoints(
        { home: pred.homeScore, away: pred.awayScore },
        { home: homeScore, away: awayScore }
      )
      await prisma.prediction.update({
        where: { id: pred.id },
        data: { points },
      })
      predictionsScored++
    }
  }

  console.log(
    `Simulación completa: ${pendingMatches.length} partidos actualizados, ${predictionsScored} predicciones puntuadas.`
  )
}

main()
  .catch(err => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
```

---

### Task 2: Add npm script to package.json

**Files:**
- Modify: `server/package.json` (scripts section)

- [ ] **Step 1: Add `simulate:groups` to the `scripts` section of `server/package.json`**

In the `"scripts"` block, add the new entry so it looks like:

```json
"scripts": {
  "dev": "ts-node src/index.ts",
  "build": "tsc",
  "test": "vitest run",
  "test:watch": "vitest",
  "simulate:groups": "ts-node --transpile-only scripts/simulate-groups.ts"
},
```

- [ ] **Step 2: Commit**

```bash
git add server/scripts/simulate-groups.ts server/package.json
git commit -m "feat: add simulate-groups script for knockout testing"
```

---

### Task 3: Verify the script runs correctly

**Files:** (none modified)

- [ ] **Step 1: Run the script from the `server` directory**

```bash
cd server
npm run simulate:groups
```

Expected output (when there are pending GROUP matches):
```
Simulación completa: 48 partidos actualizados, N predicciones puntuadas.
```

Expected output (when already all FINISHED):
```
Nada que simular: todos los partidos GROUP ya están FINISHED.
```

- [ ] **Step 2: Verify in the DB that matches are FINISHED**

Run a quick Prisma query to confirm (optional, for peace of mind):

```bash
cd server
ts-node --transpile-only -e "
import * as dotenv from 'dotenv'; dotenv.config();
import { prisma } from './src/lib/prisma';
prisma.match.count({ where: { stage: 'GROUP', status: 'FINISHED' } })
  .then(n => console.log('GROUP FINISHED:', n))
  .finally(() => prisma.\$disconnect())
"
```

Expected: prints the total number of GROUP matches (e.g., `GROUP FINISHED: 48`).
