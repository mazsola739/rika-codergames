// CoderGames 2026, task 5: the final undercut. Every line is a stint of Kalah (mancala with six
// pits and a store per side) against a rival whose moves are fixed in advance. The rival only
// reacts by skipping commands that point at an empty sector, so there is no opponent to outguess:
// it is a one-player search. Depth-first search over our choices, memoised on the position and
// the next rival command, finds the largest lead and, among those, the fewest deploys.
// Each stint gives ((lead + 48) * 5 + 11 * deploys) mod 128, an ASCII code.
// The message comes in three layers. The 1,398 stints of the input spell a Python program that
// unpacks 123 new stints; those spell one line of JavaScript that XORs a few bytes with a key,
// 'SECRET_KEY', which is the answer to the riddle: the country, SPAIN. Both programs are only
// read here, not run: the solution does what they would do.
import { readFileSync } from 'node:fs'

const COUNTRY = 'Spain'

// A position is 14 numbers: rival sectors 0-5, rival battery, our sectors 0-5, our battery.
const RB = 6
const YB = 13
// Each team's loop as indices into the position: own sectors, own battery, the other sectors.
const LOOP = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  [7, 8, 9, 10, 11, 12, 13, 0, 1, 2, 3, 4, 5],
]
const NEXT = 0
const AGAIN = 1
const OVER = 2

// One deploy from sector s by the rival (team 0) or us (team 1), in place. Returns AGAIN when
// the last unit lands in the mover's battery (slipstream), OVER when the chequered flag falls.
function deploy(q: Uint8Array, team: number, s: number): number {
  const loop = LOOP[team]!
  const own = team * 7
  const opp = 7 - own
  let units = q[own + s]!
  q[own + s] = 0
  let at = s
  while (units-- > 0) {
    at = at === 12 ? 0 : at + 1
    q[loop[at]!]!++
  }
  // Overtake: the last unit landed in one of the mover's empty sectors, opposite a full one.
  if (at < 6 && q[own + at] === 1 && q[opp + 5 - at]! > 0) {
    q[own + 6]! += q[opp + 5 - at]! + 1
    q[opp + 5 - at] = 0
    q[own + at] = 0
  }
  let rivalLeft = 0
  let ourLeft = 0
  for (let i = 0; i < 6; i++) {
    rivalLeft += q[i]!
    ourLeft += q[7 + i]!
  }
  if (rivalLeft === 0 || ourLeft === 0) {
    // Chequered flag: what is left in the sectors goes into its own team's battery.
    q[RB]! += rivalLeft
    q[YB]! += ourLeft
    q.fill(0, 0, 6)
    q.fill(0, 7, 13)
    return OVER
  }
  return at === 6 ? AGAIN : NEXT
}

// The memo: an open-addressing hash table keyed by two numbers that pack a position (6 bits per
// value; our battery is left out, since all values add up to 48) and the next rival command.
class Memo {
  bits = 16
  size = 0
  ka = new Float64Array(1 << this.bits)
  kb = new Float64Array(1 << this.bits)
  val = new Int32Array(1 << this.bits)
  used = new Uint8Array(1 << this.bits)
  clear() {
    if (this.size) this.used.fill(0)
    this.size = 0
  }
  slot(a: number, b: number) {
    const mask = (1 << this.bits) - 1
    const mix = Math.imul(a | 0, 0x9e3779b1) ^ Math.imul((a / 2 ** 32) | 0, 0x85ebca6b) ^ Math.imul(b | 0, 0xc2b2ae35) ^ Math.imul((b / 2 ** 32) | 0, 0x27d4eb2f)
    let h = (mix ^ (mix >>> 15)) & mask
    while (this.used[h] && (this.ka[h] !== a || this.kb[h] !== b)) h = (h + 1) & mask
    return h
  }
  get(a: number, b: number): number | null {
    const h = this.slot(a, b)
    return this.used[h] ? this.val[h]! : null
  }
  set(a: number, b: number, v: number) {
    if (2 * (this.size + 1) > 1 << this.bits) this.grow()
    const h = this.slot(a, b)
    if (!this.used[h]) this.size++
    this.used[h] = 1
    this.ka[h] = a
    this.kb[h] = b
    this.val[h] = v
  }
  grow() {
    const { ka, kb, val, used } = this
    this.bits++
    this.size = 0
    this.ka = new Float64Array(1 << this.bits)
    this.kb = new Float64Array(1 << this.bits)
    this.val = new Int32Array(1 << this.bits)
    this.used = new Uint8Array(1 << this.bits)
    for (let i = 0; i < used.length; i++) if (used[i]) this.set(ka[i]!, kb[i]!, val[i]!)
  }
}
const memo = new Memo()

// One scratch position per search depth, so no deploy allocates.
const pool: Uint8Array[] = []
const scratch = (depth: number, from: Uint8Array) => {
  const q = (pool[depth] ??= new Uint8Array(14))
  q.set(from)
  return q
}

// Results are scored as lead * 256 - deploys: one number that prefers a bigger lead, then fewer
// deploys (a stint never needs anywhere near 256 deploys).
//
// Branch and bound: each search call gets a bar to beat, the best score found so far higher up.
// The rival's battery never shrinks, so from a position the lead can't end above 48 - 2 * its
// battery. Lines that can't beat the bar stop early and report only an upper bound; the memo
// remembers which of its values are exact and which are bounds.
function solveStint(start: Uint8Array, cmds: number[]): { lead: number; deploys: number } {
  memo.clear()
  const end = (q: Uint8Array) => (q[YB]! - q[RB]!) * 256

  // The rival plays its next command that still fits; with none left, the stint is over.
  function rivalTurn(p: Uint8Array, next: number, depth: number, bar: number): number {
    while (next < cmds.length && p[cmds[next]!] === 0) next++
    if (next === cmds.length) return end(p)
    const q = scratch(depth, p)
    const how = deploy(q, 0, cmds[next]!)
    return how === OVER ? end(q) : how === AGAIN ? rivalTurn(q, next + 1, depth + 1, bar) : ourTurn(q, next + 1, depth + 1, bar)
  }

  // We try every non-empty sector, slipstreams first, and keep the best continuation. Returns the
  // exact best score when it beats the bar, otherwise an upper bound that is at most the bar.
  function ourTurn(p: Uint8Array, next: number, depth: number, bar: number): number {
    const cap = (48 - 2 * p[RB]!) * 256 - 1
    if (cap <= bar) return cap
    let a = 0
    for (let i = 0; i < 7; i++) a = a * 64 + p[i]!
    let b = next
    for (let i = 7; i < 13; i++) b = b * 64 + p[i]!
    const known = memo.get(a, b)
    if (known !== null && ((known & 1) === 1 || known >> 1 <= bar)) return known >> 1
    let best = -Infinity
    search: for (let pass = 0; pass < 2; pass++)
      for (let s = 0; s < 6; s++) {
        const units = p[7 + s]!
        if (units === 0 || (units === 6 - s) !== (pass === 0)) continue
        const q = scratch(depth, p)
        const how = deploy(q, 1, s)
        const need = Math.max(bar, best) + 1
        const rest = how === OVER ? end(q) : how === AGAIN ? ourTurn(q, next, depth + 1, need) : rivalTurn(q, next, depth + 1, need)
        if (rest - 1 > best) best = rest - 1
        if (best >= cap) break search
      }
    memo.set(a, b, best * 2 + (best > bar ? 1 : 0))
    return best
  }

  const score = rivalTurn(start, 0, 0, -Infinity)
  const lead = Math.ceil(score / 256)
  return { lead, deploys: lead * 256 - score }
}

// Plays every stint of a log and returns the telemetry message.
function telemetry(log: string[]): string {
  let message = ''
  for (const line of log) {
    const [rival, you, commands] = line.trim().split(/\s+/) as [string, string, string]
    const start = Uint8Array.from(`${rival}.${you}`.split(/[./]/).map(Number))
    const { lead, deploys } = solveStint(start, [...commands].map(Number))
    message += String.fromCharCode((((lead + 48) * 5 + 11 * deploys) % 128 + 128) % 128)
  }
  return message
}

// Python's base64.b85decode: groups of five characters are base-85 numbers of four bytes.
function b85decode(text: string): Uint8Array {
  const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;<=>?@^_`{|}~'
  const pad = (5 - (text.length % 5)) % 5
  const padded = text + '~'.repeat(pad)
  const out: number[] = []
  for (let i = 0; i < padded.length; i += 5) {
    let v = 0
    for (const c of padded.slice(i, i + 5)) v = v * 85 + ALPHABET.indexOf(c)
    out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255)
  }
  return Uint8Array.from(out.slice(0, out.length - pad))
}

// Layer 2: the Python program reads one big number and peels stints off it in mixed radix:
// twelve sectors (base 11), the rival's battery (base 49) and five commands (base 6). Our battery
// is what is left of the 48 units.
function unpackStints(python: string): string[] {
  const data = python.match(/b85decode\('([^']+)'\)/)![1]!
  const count = Number(python.match(/for _ in\[0\]\*(\d+)/)![1])
  const radices = python
    .match(/for r in([\d[\]*+]+):/)![1]!
    .split('+')
    .flatMap((term) => {
      const [, r, times] = term.match(/^\[(\d+)\](?:\*(\d+))?$/)!
      return Array(Number(times ?? 1)).fill(BigInt(r!)) as bigint[]
    })
  let n = 0n
  for (const byte of b85decode(data)) n = (n << 8n) | BigInt(byte)
  const stints: string[] = []
  for (let k = 0; k < count; k++) {
    const v = radices.map((r) => {
      const d = Number(n % r)
      n /= r
      return d
    })
    const ours = 48 - v.slice(0, 13).reduce((a, b) => a + b, 0)
    stints.push(`${v.slice(0, 6).join('.')}/${v[12]} ${v.slice(6, 12).join('.')}/${ours} ${v.slice(13).join('')}`)
  }
  return stints
}

// Layer 3: the JavaScript line XORs hex bytes with the key, cycling through its first few letters.
function unlock(js: string, key: string): string {
  const hex = js.match(/Buffer\.from\('([0-9a-f]+)','hex'\)/)![1]!
  const cycle = Number(js.match(/charCodeAt\(i%(\d+)\)/)![1])
  const k = key.toUpperCase()
  const bytes = hex.match(/../g)!.map((h, i) => parseInt(h, 16) ^ k.charCodeAt(i % cycle))
  return String.fromCharCode(...bytes)
}

const log = readFileSync(process.argv[2] ?? 'input.txt', 'utf8').trim().split(/\r?\n/)
const python = telemetry(log)
if (!python.includes('b85decode')) {
  console.log(python) // a plain message, like the example's "Coder Games"
} else {
  const js = telemetry(unpackStints(python))
  console.log(unlock(js, COUNTRY))
}
