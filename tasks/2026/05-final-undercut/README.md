# The final undercut

**CoderGames 2026 · Task 5** · search, memoisation, branch and bound, mancala, decoding · country: **Spain**

## The task

The cars are in parc fermé, so the strategy engineers pass the evening with a simulator game, the "Energy Relay". It is Kalah (mancala) in racing clothes: each team has six sectors and a battery, with 48 energy units in play. A **deploy** empties one of your sectors and drops its units one by one around your loop (your sectors, your battery, the rival's sectors; never the rival's battery). Ending in your own battery is a **slipstream** (you go again). Ending in an empty sector of yours, opposite a non-empty one, is an **overtake** (both go into your battery). When one side's sectors are all empty, the **chequered flag** falls and everyone banks what is left.

The twist: the rival's moves are known in advance. Each input line is a stint, a starting position plus the rival's list of commands. The rival plays them in order, skipping any that point at an empty sector, and we answer after each one. Find the play that ends with the **biggest lead**, and among those the one with the **fewest deploys**. Each stint then gives a number, ((lead + 48) × 5 + 11 × deploys) mod 128, which is read as an ASCII character. The example's eleven stints spell `Coder Games`. The input has 1,398 stints, and a rhyming riddle asks for the country.

## The idea

There is no opponent to outguess, since the rival only follows its list. So this isn't minimax but a one-player search: try every sector at each of our turns and keep the best result. Two things make it fast:

- **Memoisation.** Different move orders often reach the same position. The best result from a position depends only on the 14 numbers on the board and which rival command comes next, so each one is solved once. The positions are packed into two numbers and kept in a small hash table of their own, which is several times faster than string keys in a `Map`.
- **Branch and bound.** The rival's battery never shrinks, so from any position our lead can end at most at 48 − 2 × its battery. Every search call gets the best score found so far as a bar to clear and gives up as soon as that ceiling is below it. The memo notes whether a value is exact or only such an upper bound. Trying slipstream moves first finds good lines early, which keeps the bar high.

Lead and deploys go into one score, lead × 256 − deploys, so a single comparison applies both rules. With all of this, the 1,398 stints take about 25 seconds; without the bound it was more than a minute and a half.

## Three layers

The 1,398 characters are not the answer but a short **Python program**. It base85-decodes one long number and peels 123 new stints off it in mixed radix (sectors in base 11, the rival's battery in base 49, commands in base 6). Played the same way, those 123 stints spell one line of **JavaScript**: XOR 14 hex bytes with `'SECRET_KEY'.toUpperCase()`, cycling over its first five letters. With the literal `SECRET_KEY` the result is gibberish. The riddle says solving it "will be your KEY", and the five letters of `SPAIN` turn the bytes into `MAX VERSTAPPEN`.

The solution doesn't run either program; it reads the numbers out of them (the base85 text, the radices, the hex bytes) and does what they would do.

## The country

Two Formula 1 winners raised here: one with two titles in blue and yellow (Fernando Alonso with Renault), the other a winner in red, known as the "smooth operator" (Carlos Sainz with Ferrari). Add the circuits of Montmeló and Jerez and the land is **Spain**. Fittingly, Max Verstappen won his very first Grand Prix at Montmeló in 2016.

## Answer

**MAX VERSTAPPEN**, unlocked with the key **SPAIN**.
