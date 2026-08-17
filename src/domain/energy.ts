export type MbtiAnswer = { dimension: 'EI' | 'SN' | 'TF' | 'JP'; side: 'first' | 'second' }

export function scoreMbti(answers: MbtiAnswer[]) {
  const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 }
  for (const answer of answers) {
    const pair = answer.dimension === 'EI' ? ['E', 'I'] : answer.dimension === 'SN' ? ['S', 'N'] : answer.dimension === 'TF' ? ['T', 'F'] : ['J', 'P']
    scores[pair[answer.side === 'first' ? 0 : 1] as keyof typeof scores]++
  }
  return `${scores.E >= scores.I ? 'E' : 'I'}${scores.S >= scores.N ? 'S' : 'N'}${scores.T >= scores.F ? 'T' : 'F'}${scores.J >= scores.P ? 'J' : 'P'}`
}

export function createMines(size = 8, mineCount = 10, safeIndex = 0, random = Math.random) {
  const total = size * size
  const mines = new Set<number>()
  let attempts = 0
  while (mines.size < Math.min(mineCount, total - 1) && attempts < total * 20) { const index = Math.floor(random() * total); if (index !== safeIndex) mines.add(index); attempts++ }
  for (let index = 0; mines.size < Math.min(mineCount, total - 1); index++) if (index !== safeIndex) mines.add(index)
  return mines
}

export type FocusState = 'idle' | 'running' | 'paused' | 'done'
export function focusStateAfter(state: FocusState, action: 'start' | 'pause' | 'reset' | 'tick', remaining: number) {
  if (action === 'reset') return { state: 'idle' as const, remaining: 25 * 60 }
  if (action === 'start' && state !== 'done') return { state: 'running' as const, remaining }
  if (action === 'pause' && state === 'running') return { state: 'paused' as const, remaining }
  if (action === 'tick' && state === 'running' && remaining <= 1) return { state: 'done' as const, remaining: 0 }
  if (action === 'tick' && state === 'running') return { state, remaining: remaining - 1 }
  return { state, remaining }
}
