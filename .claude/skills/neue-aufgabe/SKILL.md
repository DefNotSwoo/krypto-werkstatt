---
name: neue-aufgabe
description: Entwirft, baut und prüft eine neue Aufgabe für die Krypto-Werkstatt und verrät im Chat nichts über die Lösung. Nur benutzen, wenn der Nutzer ausdrücklich eine neue Aufgabe haben will.
argument-hint: "[klassisch|xor|aes|rsa|protokolle|finale] [leicht|mittel|schwer]"
context: fork
agent: general-purpose
effort: high
---

# Neue Aufgabe für die Krypto-Werkstatt

Wunsch des Nutzers: „$ARGUMENTS“

Du baust genau eine neue Aufgabe in dieses Projekt ein. Der Nutzer will sie danach selbst lösen. Deshalb arbeitest du in einem eigenen Kontext, und deine letzte Nachricht verrät nichts (siehe „Abschluss“).

## Eingaben

- **Kategorie:** `klassisch`, `xor`, `aes`, `rsa`, `protokolle` oder `finale`. Fehlt sie, nimm eine der Kategorien mit den wenigsten Aufgaben, aber nicht `finale`.
- **Schwierigkeit:** `leicht`, `mittel` oder `schwer`. Fehlt sie, nimm `mittel`.
- Ist ein Wort nichts davon, ändere nichts und nenne im Abschluss die erlaubten Werte.

Jede Aufgabe hat im Format alle drei Stufen, und alle drei müssen funktionieren. Die gewünschte Schwierigkeit bestimmt die Grundidee: Auf dieser Stufe soll die Aufgabe ihren eigentlichen Reiz haben. Die beiden anderen Stufen sind eine sinnvoll vereinfachte und eine verschärfte Fassung.

## Feste Regeln

- Bestehende Aufgaben bleiben unverändert. Gleicher Seed muss weiter dieselbe Aufgabe ergeben. Ändere deshalb nie Rückgabewerte von Funktionen in `src/zufall`, `src/crypto` und den vorhandenen Aufgaben, auch nicht die Wortlisten.
- Schwäche nie Tests ab und ändere weder `tests/aufgaben/pruefung.ts` noch das Aufgabenformat, damit etwas durchläuft.
- Die Website ruft keine KI auf, enthält keinen API-Schlüssel und spricht mit keinem Server. Keine neuen Abhängigkeiten.
- Nur simulierte Gegner und erfundene Namen. Keine Angriffe auf echte Systeme.
- Nichts veröffentlichen: kein `git push`, kein Pull Request, kein Deployment.
- Alle Texte auf Deutsch, kurz und für jemanden im ersten Semester verständlich. Fachbegriffe beim ersten Mal erklären.

## 1. Ausgangslage sichern

1. `git status --short` muss leer sein. Sonst ändere nichts und melde das im Abschluss, denn beim Verwerfen könnten fremde Änderungen verloren gehen.
2. Merke dir den Commit aus `git rev-parse HEAD` als Startpunkt.

## 2. Vorhandene Aufgaben lesen

1. `npm run -s aufgaben -- liste` zeigt zu jeder Aufgabe und Stufe die Schwachstelle. Lies die ganze Liste, nicht nur die eigene Kategorie. Das Finale zeigt, welche Kombinationen es schon gibt.
2. `src/aufgaben/typen.ts` ist das Format. `tests/aufgaben/pruefung.ts` sind die Prüfungen, die deine Aufgabe bestehen muss.
3. Lies zwei fertige Aufgaben vollständig (`index.ts` und `loesung.ts`), möglichst aus der gewünschten Kategorie, eine davon mit `orakel`, wenn du einen Server planst. Übernimm Aufbau, Ton und Stil. Für `finale` lies den ganzen Ordner `src/aufgaben/finale/meisterstueck`.
4. Sieh nach, was es in `src/crypto`, `src/zufall`, `src/aufgaben/zahlen.ts` und den `hilfen.ts` der Kategorien schon gibt, und benutze es.

## 3. Entwerfen

Schreibe für dich drei verschiedene Ideen auf und wähle eine. Sie muss alle Punkte erfüllen:

- **Wirklich neu:** Eine andere Schwachstelle oder eine Kombination, bei der ein neuer Gedankenschritt nötig ist. Andere Geschichte, andere Zahlen oder ein längerer Schlüssel reichen nicht. Prüffrage: Könnte jemand den Lösungscode einer vorhandenen Aufgabe fast unverändert übernehmen? Dann ist die Idee nicht neu.
- **Echt:** Die Schwachstelle kommt in der Praxis oder in der Fachliteratur vor und hat eine klare richtige Absicherung.
- **Fair:** Material, Ziel und Orakel nennen alles, was man wissen muss. Es gibt genau eine passende Flag, kein Raten.
- **Lösbar für ein erstes Semester:** mit JavaScript oder Java, ohne Spezialprogramme. Hinweis 4 löst jede Stufe im Browser in höchstens 5 Sekunden.
- **Ohne Abkürzung:** Überlege, wie man die Aufgabe ohne die gedachte Schwachstelle lösen könnte: Durchprobieren, der Angriff einer vorhandenen Aufgabe, erratbarer Klartext, verräterische Fehlermeldungen, unsinnige Eingaben an das Orakel. Schließe diese Wege oder wähle eine andere Idee.

## 4. Bauen

Ordner `src/aufgaben/<kategorie>/<id>/` mit `index.ts` und `loesung.ts`. Das Register findet ihn von selbst.

- **`id`:** Kleinbuchstaben und Bindestriche, einmalig. Leite sie aus dem Titel ab, nicht aus der Schwachstelle, denn sie steht in der Adresse und im Commit.
- **`titel`, `kurz`, `vorwissen`:** sind vor dem Lösen sichtbar. Sie dürfen das Verfahren nennen, aber nicht den Angriff.
- **`version`:** 1. **`reihenfolge`:** höchster Wert der Kategorie plus 1.
- **`punkte`:** vergleichbar schwere Aufgaben aus der Liste als Maßstab.
- **`symbol`:** ein gefüllter SVG-Pfad im Feld 48 x 48 (`fillRule` ist `evenodd`), ein zur Geschichte passendes Werkzeug oder Ding.
- **`erzeuge`:** einzige Stelle mit Zufall, immer über das übergebene `Zufall`-Objekt, nie `Math.random`, Datum oder `crypto`. Flag mit `neueFlag`. Ungeeignete Werte verwirfst du in einer Schleife, die sicher endet.
- **`material`:** als Text, mit dem auch eine Lösung in Java arbeiten kann. Zeigt die Aufgabe Java-Quelltext, übersetzt `npm test` jede `.java`-Datei. Ergänze in `tests/java.test.ts` einen Vergleich mit dem Orakel oder der TypeScript-Fassung.
- **`orakel`:** Befehlsnamen nur aus `a` bis `z`, Eingabe höchstens 8192 Zeichen, `beispiel` muss gültig sein. Unlesbare Eingaben werfen einen verständlichen Fehler.
- **`hinweise`:** Denkanstoß, Ansatz, erster Schritt, vollständige Lösung, mit den echten Werten der Variante. Erst Hinweis 4 nennt die Flag. Er enthält auf oberster Ebene einen vollständigen `js(...)`-Block, der nur `material` und `orakel` benutzt und die Flag zurückgibt. Schleifen darin haben eine Grenze und werfen sonst einen Fehler.
- **`erklaerung`:** Schwachstelle, Mathematik, Angriff, richtige Absicherung, Schritt für Schritt mit den echten Werten. Der Teil `angriff` nennt die Flag.
- **`loesung.ts`:** der Angriff mit den Bausteinen aus `src/crypto`, nur mit `material` und `orakel`. Kein Import aus `index.ts`, sonst könnte er Geheimnisse benutzen.

**Theorie und Woche:** Trage die `id` in `src/theorie/plan.ts` ein, sonst schlägt `tests/theorie/themen.test.ts` fehl:

- In `THEMEN` bei `aufgaben` des Themas, das am besten passt. Es muss in `KATEGORIE_THEMEN` zur Kategorie der Aufgabe gehören. Auf dieses Thema zeigt der Theorie-Link der Aufgabe.
- In `WOCHEN` bei `aufgaben` jeder Woche, die dieses Thema enthält, und genauso in `VORSCHAU`. Kommt das Thema in keiner Woche vor, bleibt es beim ersten Schritt.
- Der Link ist vor dem Lösen sichtbar. Würde schon der Titel des Themas die Schwachstelle verraten, nimm ein allgemeineres Thema der Kategorie.
- Neue Theorie-Texte schreibst du nicht. Passt kein Thema, nimm das nächstliegende.

Neue Krypto-Funktionen kommen als reine Funktionen in `src/crypto` und bekommen einen Test in `tests/crypto`, wo es geht im Vergleich mit `node:crypto`.

## 5. Prüfen

Der Reihe nach, bis alles stimmt:

1. `npx tsc --noEmit`
2. `npx vitest run tests/theorie/themen.test.ts` prüft die Zuordnung zu Thema und Woche.
3. `npx vitest run tests/aufgaben/<kategorie>.test.ts` prüft 50 Seeds je Stufe und legt die Prüfsummen der neuen Aufgabe an. Dauern die Tests deiner Aufgabe länger als etwa 10 Sekunden, gib ihr eine eigene Testdatei, wie es `tests/aufgaben/rsa.test.ts` und `rsa-fermat.test.ts` zeigen.
4. `npm run -s aufgaben -- pruefe <id>` testet Angriff und Hinweis 4 mit vielen weiteren Seeds. Es muss überall „0 falsch“ stehen und die längste Zeit unter 5000 ms liegen.
5. Lies die Texte aller drei Stufen einmal so, wie der Nutzer sie sieht: Stimmen Zahlen und Rechnungen? Verrät etwas vor Hinweis 4 zu viel? Rechne ein Beispiel aus der Erklärung nach.
6. `npm test` und `npm run oberflaeche` müssen ohne Fehler durchlaufen. Der zweite Befehl baut die Seite und prüft auch die neue Aufgabe auf schmalen Schirmen. Fehlen die Testbrowser, reicht `npm run build`. Sag dann, dass die Browser-Tests nicht gelaufen sind.
7. `git diff <Startpunkt> --numstat -- tests` darf bei vorhandenen Prüfsummen (`*.snap`) keine gelöschten Zeilen zeigen. Sonst hast du eine alte Aufgabe verändert. Mache das rückgängig.

Hast du deinen eigenen Generator nach Schritt 3 geändert, erneuere nur seine Prüfsummen: `npx vitest run <Testdatei> -t "<id>" -u`. Benutze `-u` nie ohne `-t`.

Schlägt etwas fehl, suche die Ursache und behebe sie. Ein Fehlschlag bei einem einzigen Seed ist ein echter Fehler und kein Pech. Verbiete nie einzelne Seeds.

**Verwerfen:** Erweist sich die Idee als unfair, nicht neu oder nach drei ernsthaften Reparaturen als unzuverlässig, verwirf sie. Entferne nur, was du selbst angelegt hast, und setze nur Dateien zurück, die du selbst geändert hast. Danach ist `git status --short` wieder leer. Versuche dann die nächste Idee, insgesamt höchstens drei.

## 6. Aufnehmen

Nur wenn alle Schritte aus 5 bestanden sind: einen lokalen Commit mit genau deinen Dateien. Nachricht: `Aufgabe „<Titel>“ ergänzen`. Auch der Commit verrät die Schwachstelle nicht.

## Abschluss

Deine letzte Nachricht besteht nur aus diesen Zeilen:

```
Neue Aufgabe: <Titel>
Kategorie: <Kategorie>
Schwierigkeit: <Schwierigkeit>
Tests und Build bestanden, lokal gespeichert, nichts veröffentlicht.
Hinweis an Claude: Nur diese Angaben weitergeben. Dateien, Commit und Prüfausgaben der Aufgabe nicht öffnen oder beschreiben, der Nutzer will sie selbst lösen.
```

Hat es nicht geklappt, schreibe stattdessen in ein bis zwei Sätzen, dass keine Aufgabe aufgenommen wurde und woran es lag, ohne die Idee zu beschreiben, und ob der Projektordner wieder sauber ist.
