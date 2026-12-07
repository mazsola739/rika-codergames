import { inputText } from '../../../scripts/visual-helpers.ts'

export const title = 'Every pit stop, and the rules that rank them'
export const caption =
  'The map bins all 50,000 stops by their slowest wheel and their raw time; a stop below the dashed line would have left before its last wheel was on, and there are none. Below it, the fastest stops: switch the rules off one by one to see what the broken analyser would rank.'

// Grid of the map: slowest wheel (x) and raw time (y).
const X0 = 1000
const X1 = 5000
const Y0 = 2200
const Y1 = 6000
const NX = 64
const NY = 48
// Stops fast enough to ever reach the top of the table, whichever rules are switched off.
const SHORTLIST_MS = 2400

export function data(dir: string) {
  const lines = inputText(dir)!.trim().split('\n')
  const head = lines[0]!.split(',')
  const col = (n: string) => head.indexOf(n)
  const at = ['stop_id', 'car_id', 'lap', 'pit_in_ms', 'pit_out_ms', 'front_left_ms', 'front_right_ms', 'rear_left_ms', 'rear_right_ms', 'penalty_ms', 'status'].map(col)
  const ok = new Array(NX * NY).fill(0)
  const bad = new Array(NX * NY).fill(0)
  const counts = { rows: 0, sensor: 0, unsafe: 0, range: 0, early: 0, penalised: 0 }
  // [stop, car, lap, raw, penalty, slowest, fastest, status (0 OK, 1 sensor, 2 unsafe), wheels in range]
  const top: (number | boolean)[][] = []
  for (const line of lines.slice(1)) {
    const f = line.split(',')
    const n = (i: number) => Number(f[at[i]!])
    const status = ['OK', 'SENSOR_ERROR', 'UNSAFE_RELEASE'].indexOf(f[at[10]!]!.trim())
    const wheels = [n(5), n(6), n(7), n(8)]
    const slowest = Math.max(...wheels)
    const inRange = wheels.every((w) => w >= 0 && w <= 5000)
    const raw = n(4) - n(3)
    counts.rows++
    if (status === 1) counts.sensor++
    if (status === 2) counts.unsafe++
    if (status === 0 && !inRange) counts.range++
    if (status === 0 && inRange && raw < slowest) counts.early++
    if (n(9) > 0) counts.penalised++
    if (inRange) {
      const x = Math.min(NX - 1, Math.floor(((slowest - X0) / (X1 - X0)) * NX))
      const y = Math.min(NY - 1, Math.floor(((raw - Y0) / (Y1 - Y0)) * NY))
      if (x >= 0 && y >= 0) (status === 0 ? ok : bad)[y * NX + x]++
    }
    if (raw <= SHORTLIST_MS) top.push([n(0), n(1), n(2), raw, n(9), slowest, Math.min(...wheels), status, inRange])
  }
  return { grid: { x0: X0, x1: X1, y0: Y0, y1: Y1, nx: NX, ny: NY }, ok, bad, counts, top }
}

// Hungarian title and caption (docs/hu.html).
export const hu = {
  title: 'Minden boxkiállás, és a szabályok, amelyek rangsorolják őket',
  caption:
    'A térkép mind az 50 000 kiállást a leglassabb kereke és a nyers ideje szerint csoportosítja; a szaggatott vonal alatti kiállásnál az autó még az utolsó kerék felszerelése előtt elindult volna, de ilyen nincs. Alatta a leggyorsabb kiállások: kapcsold ki egyenként a szabályokat, és meglátod, mit rangsorolna a hibás elemző.',
}
