# A kettős kereszt a boxfalon

**CoderGames 2026 · 4. feladat** · elemzés, érvényesítés, holtverseny-szabályok, hibakeresés · ország: **Szlovákia**

## A feladat

Éjszakai műszak egy ideiglenes pályán, lekerekített hegycsúcsok alatt; a boxtáblán fehér kettős kereszt. Az időmérő rendszer 50 000 boxkiállást naplózott CSV-ben: kiállás, autó, kör, a boxutcába érkezés és az onnan kihajtás időbélyege, a négy kerék szerelési ideje, egy büntetés és egy állapot (`OK`, `SENSOR_ERROR` vagy `UNSAFE_RELEASE`). Keresd meg a legjobb érvényes kiállást:

- csak az `OK` sorok számítanak, és mind a négy keréknek 0 és 5000 ms közötti egész számnak kell lennie;
- a nyers idő a kihajtás mínusz a behajtás, és lehetetlen az a kiállás, ahol az autó elindult, mielőtt a leglassabb kereke elkészült volna;
- a legkisebb nyers idő + büntetés nyer, egyenlőségnél a kisebb leglassabb kerék, aztán a kisebb autószám, végül a kisebb kiállás-azonosító.

A kimenet öt `KULCS=érték` sor: az ország, a kiállás, az autó, a kör és a korrigált idő. A feladathoz jár egy rövid Python-elemző, amelyben „több, egymástól független hiba” van; meg lehet javítani, vagy lehet sajátot írni helyette.

## Az ötlet

Egyetlen menet a sorokon, közben megjegyezzük az eddigi legjobbat. Minden a részleteken múlik, és a kapott program pont ezeken csúszik el:

- a CSV-mezőket sosem alakítja számmá, így a kerekek tartományát szövegként hasonlítja össze, a kivonás pedig el sem indul;
- az indulást a **leggyorsabb** kerékhez méri a leglassabb helyett;
- a büntetést csak akkor adja hozzá, ha az **nulla**;
- a sorrendből kimarad a leglassabb kerékre vonatkozó szabály, az autó- és kiállásszámokat pedig szövegként veti össze;
- az öt előírt sor helyett egy tuple-t ír ki (kör és ország nélkül).

A megoldás a fejléc alapján keresi meg az oszlopokat, kiszűri az érvénytelen sorokat, és egyetlen `a − b || …` láncban rangsorolja a jelölteket, szabályonként egy összehasonlítással.

Ebben a bemenetben a szabályok alig érintik a győztest. 4005 sor nem `OK`, és az `OK` sorok közül 86-ban −1 vagy 7000 ms-os kerékidő szerepel, de egyetlen tartományon belüli kiállásnál sem indul el korán az autó, a teljes fájl leggyorsabb kiállása pedig tiszta, büntetés nélküli. Lejjebb a listán viszont már számítanak: ha kimaradna a büntetés, a 4260-as kiállás (2263 ms nyers idő, plusz 500 ms) lenne a második.

## Az ország

A hármas halmon álló kettős kereszt Szlovákia címere, a lekerekített csúcsok pedig a **Tátra**: **Szlovákia**, a szervezők hazája.

## Válasz

```
COUNTRY=SLOVAKIA
BEST_STOP=49935
CAR=63
LAP=68
ADJUSTED_TIME_MS=2259
```
