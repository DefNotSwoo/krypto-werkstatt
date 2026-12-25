# Krypto-Werkstatt

Eine Lernplattform für Kryptografie im Stil eines CTF („Capture the Flag“). Jede Aufgabe enthält ein Verfahren, das falsch gebaut oder falsch benutzt wurde. Wer die Schwachstelle findet, bekommt eine Flag wie `KW{HAMMER_FUNKE_47}` und danach eine Erklärung mit den echten Zahlen der eigenen Aufgabe.

Die Seite läuft komplett im Browser, ohne Backend und ohne Anmeldung.

## Was es gibt

- **Aufgaben in sechs Kategorien:** Klassisch, XOR und Zufall, AES falsch benutzt, RSA falsch benutzt, Hashes und Protokolle, Finale. Jede gibt es in leicht, mittel und schwer.
- **Immer neue Varianten:** Jede Aufgabe ist ein Generator. Derselbe Seed ergibt immer dieselbe Aufgabe und lässt sich per Link teilen.
- **Theorie zu jeder Kategorie:** Formeln, bei denen jedes Zeichen erklärt ist, durchgerechnete Beispiele, typische Fehler und Fragen zum Selbsttest. Was einen Angriff verrät, steht zugeklappt mit Warnung.
- **„Mein Studiengang“:** derselbe Stoff nach Vorlesungswochen sortiert, mit den passenden Aufgaben und einer Vorschau auf Themen, die wahrscheinlich noch kommen.
- **Hinweise in vier Stufen,** vom Denkanstoß bis zur vollständigen Lösung. Sie kosten Punkte, der Preis steht vorher dabei.
- **Simulierte Server („Orakel“),** die man angreifen darf. Sie laufen in einem Web Worker, nie im Netz.
- **Werkbank:** Umwandeln, XOR, Häufigkeitsanalyse, Blockansicht, Rechnen modulo n und ein JavaScript-Editor mit Abbruch und Zeitlimit.
- **Fortschritt** bleibt im Browser gespeichert, mit Export, Import und Zurücksetzen.

## Starten

Voraussetzung ist Node.js, entwickelt wurde mit Version 26.

```sh
npm install
npm run dev
```

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Entwicklungsserver |
| `npm test` | Tests für Kryptografie, Aufgaben, Theorie und Java-Beispiele |
| `npm run oberflaeche` | Seite bauen und in Chromium, Firefox und WebKit prüfen |
| `npm run build` | Typprüfung und fertige Seite in `dist/` |
| `npm run preview` | fertige Seite lokal ansehen |
| `npm run orakel` | Orakel auf `127.0.0.1:4100`, für Lösungen in Java oder anderen Sprachen |
| `npm run aufgaben -- pruefe <id>` | eine Aufgabe mit vielen zusätzlichen Seeds prüfen |

Vor dem ersten `npm run oberflaeche` lädt `npx playwright install --only-shell chromium firefox webkit` die Testbrowser, rund 330 MB.

`dist/` besteht nur aus statischen Dateien mit relativen Pfaden und läuft deshalb auch in einem Unterordner, zum Beispiel bei GitHub Pages. Der Workflow `.github/workflows/seite.yml` prüft jeden Stand auf `main` mit beiden Testarten. Veröffentlicht wird nur von Hand über **Actions > Seite > Run workflow**.

Dependabot schlägt einmal im Monat neue Fassungen der Pakete und Actions als Pull Request vor (`.github/dependabot.yml`). Der Workflow prüft auch diese, zusammengeführt wird nur von Hand.

## Ehrlich gesagt

- **Die Flags sind im Browser auffindbar.** Ohne Backend muss die Seite jede Aufgabe selbst erzeugen und prüfen. Wer den Quelltext oder den Debugger benutzt, kommt ohne Angriff an die Lösung. Punkte und Fortschritt lassen sich genauso fälschen. Die Plattform ist zum Lernen da und taugt nicht für einen Wettbewerb mit Rangliste.
- **Die Kryptografie ist selbst gebaut und nur zum Lernen da.** AES, SHA-256, RSA und Diffie-Hellman sind hier verständlich geschrieben und werden, wo möglich, in den Tests mit Node verglichen. Sie sind aber nicht gegen Seitenkanäle geschützt und nie unabhängig geprüft worden. In echten Programmen gehören geprüfte Bibliotheken an diese Stelle, im Browser zum Beispiel die Web Crypto API.
- **Der Zufall der Aufgaben ist absichtlich vorhersagbar,** sonst gäbe es keine teilbaren Links.
- **Die Angriffe gelten nur den eingebauten Simulationen.** Angriffe auf fremde Systeme ohne Erlaubnis sind strafbar.

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `src/crypto` | Verfahren und Angriffe als reine Funktionen |
| `src/zufall` | Zufall mit Seed, Textbausteine, Primzahlen |
| `src/aufgaben` | ein Ordner je Aufgabe mit Generator (`index.ts`) und Lösungsangriff (`loesung.ts`), **verrät alle Lösungen** |
| `src/theorie` | Theorie-Seiten (`themen/<id>.ts`), Wochenplan (`plan.ts`) und die kleine Formelsprache (`formel.ts`) |
| `src/orakel` | simulierte Server, gemeinsam genutzt von Browser, Tests und `npm run orakel` |
| `src/werkbank` | Werkzeuge und Code-Editor |
| `src/fortschritt` | Punkte, Hinweise, Speichern |
| `src/ui` | Oberfläche in React |
| `tests` | Tests mit Vitest |
| `oberflaeche` | Browser-Tests mit Playwright |
| `werkzeuge` | Skripte für die Kommandozeile, Lizenzliste und Schriften für den Build |

### Wie die Aufgaben geprüft werden

Zu jeder Aufgabe gehört ein Angriff, der nur das öffentliche Material und das Orakel bekommt, nie die Geheimnisse. Die Tests lassen ihn und den Code aus dem letzten Hinweis je Schwierigkeit gegen 50 Seeds laufen. Außerdem prüfen sie, dass kein früher Hinweis die Flag verrät und dass alte Links dieselbe Aufgabe ergeben.

### Wie die Theorie geprüft wird

Formeln stehen als Text im Quelltext, zum Beispiel `c = (m + k) mod 26`. Daraus entsteht ein Baum, den die Seite als MathML anzeigt und mit dem die Tests rechnen. So wird jede ausgeschriebene Zahlengleichung nachgerechnet, und Umformungen wie `2^{n+1} = 2 · 2^n` werden mit eingesetzten Zahlen geprüft. Weitere Tests vergleichen Beispiele und Tabellen mit den Funktionen aus `src/crypto`. Ob ein Text gut erklärt, kann kein Test prüfen.

### Wie die Java-Beispiele geprüft werden

`npm test` übersetzt allen Java-Code der Seite mit `javac` und ruft ihn mit denselben Eingaben auf wie die Fassung in TypeScript. Beide müssen dieselben Bytes liefern. Das Beispielprogramm für die Orakel spricht dabei wirklich mit dem Server aus `npm run orakel`. Dafür braucht es ein JDK ab Version 17 in `JAVA_HOME`, im `PATH` oder unter `~/.jdks`. Ohne JDK werden diese Tests lokal übersprungen, bei GitHub sind sie Pflicht.

### Wie die Oberfläche geprüft wird

Playwright bedient die gebaute Seite in Chromium, Firefox und WebKit: Aufgabe lösen, Fortschritt sichern und laden, Orakel und Editor benutzen, durch die Theorie blättern. Dazu öffnet es jede Seite bei 390 und 300 px Breite und sucht nach Teilen, die über den Rand ragen. Jeder Test scheitert auch an Fehlern in der Konsole und an Anfragen nach außen. WebKit ist die Grundlage von Safari, ersetzt aber kein echtes iPhone.

### Wie die Barrierefreiheit geprüft wird

Die Browser-Tests prüfen jede Art von Seite mit axe gegen WCAG 2.2 AA, dazu Seitentitel, Fokus, Tabulatortaste und die Breite bei 400 % Zoom. Formeln bekommen aus demselben Baum einen deutschen Vorlesetext (`src/theorie/vorlesen.ts`), aus `x^2` wird „x hoch 2“. Solche Prüfungen finden nur einen Teil der möglichen Probleme. Ein Test mit Menschen, die Vorleseprogramme benutzen, fehlt.

### Eigener Code im Editor

Code aus dem Editor läuft in einem Web Worker, getrennt von der Oberfläche und den Orakeln. In der gebauten Seite sperrt eine Content Security Policy (`connect-src 'none'`) außerdem alle Netzwerkverbindungen.

### Was wann geladen wird

Editor, Orakel und die Texte der Theorie laden erst beim Öffnen. Nach einer Veröffentlichung gibt es diese Dateien für einen noch offenen Tab nicht mehr. Die Seite zeigt dann eine Meldung mit einem Knopf zum Neuladen, Fortschritt und Code bleiben erhalten. Von den Schriften kommen nur die Teile in den Build, deren Zeichen in den Texten stehen (`werkzeuge/schriften.ts`).

## Neue Aufgaben mit Claude Code

Im Projekt liegt ein Skill, der eine neue Aufgabe entwirft, baut und prüft:

```
/neue-aufgabe [Kategorie] [Schwierigkeit]
/neue-aufgabe rsa mittel
```

Kategorien sind `klassisch`, `xor`, `aes`, `rsa`, `protokolle` und `finale`. Ohne Angaben wählt der Skill selbst. Er ordnet die Aufgabe auch dem passenden Theorie-Thema und der Vorlesungswoche zu. Er nimmt sie nur auf, wenn alle Tests und der Build durchlaufen, speichert sie als lokalen Commit und nennt im Chat nur Titel, Kategorie und Schwierigkeit. Vorher müssen alle eigenen Änderungen committet sein.

Die KI hilft nur beim Entwickeln. Die Website selbst ruft keine KI auf und enthält keinen API-Schlüssel.

## Technik

Vite, React, TypeScript (strict), Vitest, Playwright und CodeMirror für den Editor. Weitere Bibliotheken zur Laufzeit gibt es nicht, auch keine für Kryptografie.

## Lizenz

Der eigene Code steht unter der [MIT-Lizenz](LICENSE). Pakete und Schriften behalten ihre eigenen Lizenzen. Der Build sammelt deren Texte in `dist/lizenzen.txt` und bricht ab, wenn einer fehlt.
