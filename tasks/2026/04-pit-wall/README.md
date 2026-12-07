# The double-cross pit wall

**CoderGames 2026 · Task 4** · parsing, validation, tie-breaks, debugging · country: **Slovakia**

## The task

A night shift on a temporary circuit below rounded mountain peaks, with a white double cross on the pit board. The timing system logged 50,000 pit stops as CSV: stop, car, lap, pit-in and pit-out timestamps, the four wheel-service times, a penalty and a status (`OK`, `SENSOR_ERROR` or `UNSAFE_RELEASE`). Find the best valid stop:

- only `OK` rows count, and every wheel time must be a whole number from 0 to 5,000 ms;
- the raw time is pit-out minus pit-in, and a stop is impossible if the car left before its slowest wheel was done;
- the smallest raw time + penalty wins, then the smaller slowest wheel, then the smaller car number, then the smaller stop id.

The output is five `KEY=value` lines: the country, the stop, the car, the lap and the adjusted time. The task comes with a short Python analyser that has "several independent defects"; you can fix it or write your own.

## The idea

One pass over the rows, keeping the best candidate so far. Everything is in the details, and that is exactly where the supplied program slips:

- it never converts the CSV fields to numbers, so the wheel range check compares strings and the subtraction fails outright;
- it checks the release against the **fastest** wheel instead of the slowest;
- it adds the penalty only when the penalty is **zero**;
- its ranking skips the slowest-wheel tie-break and compares car and stop ids as text;
- it prints a tuple instead of the five required lines (no lap, no country).

The solution finds the columns by their header names, filters, and ranks candidates with one chain of `a − b || …` comparisons, one per rule.

In this input the rules barely touch the winner. 4,005 rows are not `OK`, and 86 of the `OK` ones have a wheel time of −1 or 7,000 ms, but no in-range stop leaves early, and the fastest stop in the whole file is a clean one without a penalty. Further down the list the rules do matter: if the penalty were ignored, stop 4260 (2,263 ms raw, plus 500 ms) would be second.

## The country

A double cross on three hills is the Slovak coat of arms, and the rounded peaks are the **Tatras**: **Slovakia**, the organisers' home.

## Answer

```
COUNTRY=SLOVAKIA
BEST_STOP=49935
CAR=63
LAP=68
ADJUSTED_TIME_MS=2259
```
