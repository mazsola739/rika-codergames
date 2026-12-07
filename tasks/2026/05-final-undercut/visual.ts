import { inputText } from '../../../scripts/visual-helpers.ts'

export const title = 'Replaying the best line of a stint'
export const caption =
  "The rival's six sectors along the top, ours along the bottom, a battery at each end. Pick a stint, by its letter in the message, and step through the best way to play it: the rival's commands, our deploys, slipstreams and overtakes, until the lead that gives the letter."

// The example stints from the task (they spell "Coder Games") and the start of the real input.
const EXAMPLE = [
  '5.3.2.3.3.2/9 2.2.1.1.2.4/9 451342',
  '1.1.3.4.3.4/17 2.3.3.2.2.0/3 413204',
  '1.2.2.3.2.0/0 2.2.2.1.0.2/29 130545',
  '2.2.3.2.1.2/13 2.6.0.1.5.4/5 402313',
  '2.3.0.1.2.3/16 1.1.3.5.4.5/2 152401',
  '4.4.1.3.3.0/21 0.4.0.0.1.1/6 120135',
  '3.6.0.2.4.5/14 0.2.0.2.1.2/7 125043',
  '2.0.2.1.2.1/13 1.1.1.2.3.1/18 354205',
  '2.2.4.3.4.1/12 1.0.0.1.2.1/15 451250',
  '2.1.2.1.1.0/18 2.1.4.0.3.0/13 041012',
  '3.2.3.2.2.4/20 2.3.0.0.2.4/1 135012',
]
const INPUT_STINTS = 20

// The same rules and search as solution.ts, kept simple, but returning the moves of the best
// line: [who (0 rival, 1 us), sector, skipped rival commands before it].
const LOOP = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  [7, 8, 9, 10, 11, 12, 13, 0, 1, 2, 3, 4, 5],
]
function deploy(p: number[], team: number, s: number): { q: number[]; how: 'next' | 'again' | 'over' } {
  const q = p.slice()
  const own = team * 7
  const opp = 7 - own
  let units = q[own + s]!
  q[own + s] = 0
  let at = s
  while (units-- > 0) {
    at = (at + 1) % 13
    q[LOOP[team]![at]!]!++
  }
  if (at < 6 && q[own + at] === 1 && q[opp + 5 - at]! > 0) {
    q[own + 6]! += q[opp + 5 - at]! + 1
    q[opp + 5 - at] = 0
    q[own + at] = 0
  }
  const left = (side: number) => q.slice(side, side + 6).reduce((a, b) => a + b, 0)
  const r = left(0)
  const y = left(7)
  if (r === 0 || y === 0) {
    q[6]! += r
    q[13]! += y
    for (let i = 0; i < 6; i++) q[i] = q[7 + i] = 0
    return { q, how: 'over' }
  }
  return { q, how: at === 6 ? 'again' : 'next' }
}

function bestLine(line: string) {
  const [rival, you, commands] = line.trim().split(/\s+/) as [string, string, string]
  const start = `${rival}.${you}`.split(/[./]/).map(Number)
  const cmds = [...commands].map(Number)
  const memo = new Map<string, number>()
  const end = (q: number[]) => (q[13]! - q[6]!) * 256
  const rivalTurn = (p: number[], next: number): number => {
    while (next < cmds.length && p[cmds[next]!] === 0) next++
    if (next === cmds.length) return end(p)
    const { q, how } = deploy(p, 0, cmds[next]!)
    return how === 'over' ? end(q) : how === 'again' ? rivalTurn(q, next + 1) : ourTurn(q, next + 1)
  }
  const child = (p: number[], next: number, s: number) => {
    const { q, how } = deploy(p, 1, s)
    return how === 'over' ? end(q) : how === 'again' ? ourTurn(q, next) : rivalTurn(q, next)
  }
  const ourTurn = (p: number[], next: number): number => {
    const key = `${p.join('.')}|${next}`
    const known = memo.get(key)
    if (known !== undefined) return known
    let best = -Infinity
    for (let s = 0; s < 6; s++) if (p[7 + s]) best = Math.max(best, child(p, next, s) - 1)
    memo.set(key, best)
    return best
  }
  const score = rivalTurn(start, 0)
  // Walk the best line again, choosing at each of our turns a sector that keeps the best score.
  const moves: [number, number][] = []
  let p = start
  let next = 0
  let turn = 0
  for (;;) {
    if (turn === 0) {
      while (next < cmds.length && p[cmds[next]!] === 0) moves.push([0, -1 - cmds[next++]!])
      if (next === cmds.length) break
      const s = cmds[next++]!
      const { q, how } = deploy(p, 0, s)
      moves.push([0, s])
      p = q
      if (how === 'over') break
      turn = how === 'again' ? 0 : 1
    } else {
      const target = ourTurn(p, next)
      const s = [0, 1, 2, 3, 4, 5].find((s) => p[7 + s] && child(p, next, s) - 1 === target)!
      const { q, how } = deploy(p, 1, s)
      moves.push([1, s])
      p = q
      if (how === 'over') break
      turn = how === 'again' ? 1 : 0
    }
  }
  const lead = Math.ceil(score / 256)
  const deploys = lead * 256 - score
  return { start, moves, lead, deploys, code: ((((lead + 48) * 5 + 11 * deploys) % 128) + 128) % 128 }
}

export function data(dir: string) {
  const input = inputText(dir)!.trim().split('\n').slice(0, INPUT_STINTS)
  return { example: EXAMPLE.map(bestLine), input: input.map(bestLine) }
}

// Hungarian title and caption (docs/hu.html).
export const hu = {
  title: 'Egy szakasz legjobb játszmája, lépésről lépésre',
  caption:
    'Fent az ellenfél hat szektora, lent a mieink, a két végén egy-egy akkumulátor. Válassz egy szakaszt az üzenetbeli betűje alapján, és lépkedj végig a legjobb játékmódon: az ellenfél parancsai, a mi bevetéseink, a szélárnyékok és az előzések, egészen addig az előnyig, amelyből a betű kijön.',
}
