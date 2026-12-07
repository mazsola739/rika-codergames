# Az utolsó undercut

**CoderGames 2026 · 5. feladat** · keresés, memoizáció, korlátozás és szétválasztás, mankala, dekódolás · ország: **Spanyolország**

## A feladat

Az autók parc ferméban állnak, így a stratégiai mérnökök egy szimulátoros játékkal ütik el az estét, ez az „Energy Relay”. Valójában versenyruhába bújt Kalah (mankala): mindkét csapatnak hat szektora és egy akkumulátora van, a pályán összesen 48 energiaegység. Egy **bevetés** kiüríti valamelyik saját szektorunkat, és az egységeit egyenként szétosztja a körünkön (a mi szektoraink, a mi akkunk, az ellenfél szektorai; az ellenfél akkuja soha). Ha az utolsó egység a saját akkunkba esik, az **szélárnyék**: újra mi jövünk. Ha egy üres saját szektorba esik, amellyel szemben van egység, az **előzés**: mindkettő a mi akkunkba kerül. Ha valamelyik oldal összes szektora kiürül, lehull a **kockás zászló**, és mindenki beviszi, ami nála maradt.

A csavar: az ellenfél lépéseit előre ismerjük. A bemenet minden sora egy szakasz, egy kezdőállás és az ellenfél parancsainak listája. Az ellenfél sorban játssza ezeket, kihagyja azt, amelyik üres szektorra mutat, mi pedig mindegyikre válaszolunk. Meg kell találni azt a játékot, amelyik a **legnagyobb előnnyel** zárul, ezek közül pedig a **legkevesebb bevetéssel** járót. Minden szakaszból egy szám lesz, ((előny + 48) × 5 + 11 × bevetések) mod 128, amelyet ASCII-karakterként kell olvasni. A példa tizenegy szakasza azt adja ki, hogy `Coder Games`. A bemenetben 1398 szakasz van, egy rímes rejtvény pedig az országra kérdez rá.

## Az ötlet

Nincs kit kicselezni, hiszen az ellenfél csak a listáját követi. Ez tehát nem minimax, hanem egyszemélyes keresés: minden lépésünknél kipróbáljuk az összes szektort, és a legjobb eredményt tartjuk meg. Két dolog teszi gyorssá:

- **Memoizáció.** Különböző lépéssorrendek gyakran ugyanabba az állásba futnak. Egy állásból elérhető legjobb eredmény csak a tábla 14 számától és attól függ, melyik ellenfélparancs jön, így mindegyiket csak egyszer kell kiszámolni. Az állásokat két számba csomagoljuk, és egy saját kis hasítótáblában tartjuk, ami jóval gyorsabb a szöveges kulcsú `Map`-nél.
- **Korlátozás és szétválasztás.** Az ellenfél akkuja sosem fogy, így egy állásból az előnyünk legfeljebb 48 − 2 × az ő akkuja lehet. Minden keresés megkapja az eddigi legjobb eredményt mint átugrandó lécet, és feladja, mihelyt ez a plafon a léc alá esik. A memo azt is feljegyzi, hogy egy érték pontos, vagy csak ilyen felső korlát. Ha a szélárnyékos lépéseket próbáljuk először, hamar jó játékra akadunk, és a léc magasan marad.

Az előny és a bevetések száma egyetlen pontszámba kerül (előny × 256 − bevetések), így egy összehasonlítás mindkét szabályt elintézi. Mindezzel az 1398 szakasz nagyjából 25 másodperc alatt megvan; a korlát nélkül másfél percnél is tovább tartott.

## Három réteg

Az 1398 karakter még nem a válasz, hanem egy rövid **Python-program**. Ez base85-ből visszafejt egy hosszú számot, és vegyes számrendszerben 123 új szakaszt hámoz le róla (a szektorokat 11-es, az ellenfél akkuját 49-es, a parancsokat 6-os alapban). Ugyanígy lejátszva ez a 123 szakasz egyetlen **JavaScript**-sort ad ki: 14 hexa bájtot XOR-ol a `'SECRET_KEY'.toUpperCase()` első öt betűjével, körbe-körbe. A szó szerinti `SECRET_KEY`-jel értelmetlen szöveg jön ki. A rejtvény szerint viszont a megfejtése lesz a „KULCS”, és a `SPAIN` öt betűje a bájtokat `MAX VERSTAPPEN`-né alakítja.

A megoldás egyik programot sem futtatja: kiolvassa belőlük a számokat (a base85 szöveget, a számrendszereket, a hexa bájtokat), és elvégzi azt, amit ők tennének.

## Az ország

Két Forma–1-es győztes nevelkedett itt: az egyik két világbajnoki címet szerzett kékben és sárgában (Fernando Alonso a Renault-val), a másik pirosban nyert, „smooth operator” becenévvel (Carlos Sainz a Ferrarival). Hozzá Montmeló és Jerez pályája, és meg is van: **Spanyolország**. Illik is ide, hogy Max Verstappen épp Montmelóban nyerte az első futamát, 2016-ban.

## Válasz

**MAX VERSTAPPEN**, a **SPAIN** kulccsal feloldva.
