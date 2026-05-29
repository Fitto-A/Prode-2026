# Design: simulate-groups script

**Date:** 2026-05-29  
**Status:** Approved

## Goal

Provide a developer script that marks all incomplete GROUP stage matches as FINISHED with random scores, simulating the state of the DB just before the knockout stage begins. Useful for manual testing of the elimination bracket UI and scoring logic against the Docker DB.

## Script location

`server/scripts/simulate-groups.ts`

Run with:
```bash
cd server
npx tsx scripts/simulate-groups.ts
```

## Architecture

Standalone TypeScript script — no HTTP server, no cron. Uses the Prisma client directly (same `.env` as the server, pointing to the Docker DB). Imports `calculatePoints` from `src/services/scoring.ts` for prediction scoring.

## Logic

1. Query all matches where `stage = "GROUP"` AND `status != "FINISHED"`.
2. If none found, log "Nada que simular" and exit.
3. For each match, generate `homeScore` and `awayScore` as random integers in [0, 4].
4. Update each match: set `status = "FINISHED"`, `homeScore`, `awayScore`.
5. For each updated match, query `Prediction` rows where `matchId = match.id` AND `points = null`.
6. For each such prediction, call `calculatePoints({ homeScore, awayScore }, { homeScore: prediction.homeScore, awayScore: prediction.awayScore })` and update the prediction with the result.
7. Log a final summary: N matches updated, M predictions scored.

## Idempotence

- If all GROUP matches are already FINISHED, the initial query returns 0 rows and the script exits cleanly.
- Matches already FINISHED are never touched.
- Predictions already scored (`points != null`) are skipped.

## Constraints

- Does not create teams or matches.
- Does not touch knockout stage matches.
- Does not reset previously FINISHED matches.
- Score range: 0–4 inclusive per team (realistic for football).

## Out of scope

- Controlling specific group outcomes (winner/runner-up selection).
- Seeding knockout bracket teams (those come from the external API sync).
- Test DB usage (this targets the Docker dev DB via `.env`).
