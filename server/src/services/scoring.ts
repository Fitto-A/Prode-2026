type Score = { home: number; away: number }

function getResult(score: Score): 'H' | 'D' | 'A' {
  if (score.home > score.away) return 'H'
  if (score.away > score.home) return 'A'
  return 'D'
}

export function calculatePoints(prediction: Score, actual: Score): number {
  if (prediction.home === actual.home && prediction.away === actual.away) return 5

  let points = 0
  if (getResult(prediction) === getResult(actual)) points += 2
  if (prediction.home === actual.home) points += 1
  if (prediction.away === actual.away) points += 1
  return points
}
