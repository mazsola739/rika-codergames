// CoderGames 2026, task 4: the double-cross pit wall. Find the best valid pit stop in a CSV of
// 50,000 stops. A stop counts when its status is OK, all four wheel times are integers in
// 0..5000, and the car wasn't released before its slowest wheel was done (raw time >= slowest
// wheel). Rank by raw time + penalty, then slowest wheel, then car, then stop id. One pass.
// The supplied Python program got five of these wrong: it compared strings, used the fastest
// wheel instead of the slowest, added the penalty only when it was zero, and broke ties on the
// car id without the slowest-wheel rule first.
import { readFileSync } from 'node:fs'

const lines = readFileSync(process.argv[2] ?? 'input.txt', 'utf8').trim().split(/\r?\n/)
const header = lines[0]!.split(',').map((h) => h.trim().toLowerCase())
const col = (name: string) => header.indexOf(name)
const [ID, CAR, LAP, IN, OUT, PEN, STATUS] = ['stop_id', 'car_id', 'lap', 'pit_in_ms', 'pit_out_ms', 'penalty_ms', 'status'].map(col) as number[]
const WHEELS = ['front_left_ms', 'front_right_ms', 'rear_left_ms', 'rear_right_ms'].map(col)

type Stop = { id: number; car: number; lap: number; adjusted: number; slowest: number }
// Compares two candidates by the rules: adjusted time, slowest wheel, car, stop.
const better = (a: Stop, b: Stop) =>
  a.adjusted - b.adjusted || a.slowest - b.slowest || a.car - b.car || a.id - b.id

let best: Stop | null = null
for (let i = 1; i < lines.length; i++) {
  const f = lines[i]!.split(',').map((x) => x.trim())
  if (f[STATUS!] !== 'OK') continue
  const wheels = WHEELS.map((w) => Number(f[w]))
  if (!wheels.every((w) => Number.isInteger(w) && w >= 0 && w <= 5000)) continue
  const slowest = Math.max(...wheels)
  const raw = Number(f[OUT!]) - Number(f[IN!])
  if (raw < slowest) continue
  const stop = { id: Number(f[ID!]), car: Number(f[CAR!]), lap: Number(f[LAP!]), adjusted: raw + Number(f[PEN!]), slowest }
  if (!best || better(stop, best) < 0) best = stop
}

console.log('COUNTRY=SLOVAKIA')
console.log(`BEST_STOP=${best!.id}`)
console.log(`CAR=${best!.car}`)
console.log(`LAP=${best!.lap}`)
console.log(`ADJUSTED_TIME_MS=${best!.adjusted}`)
