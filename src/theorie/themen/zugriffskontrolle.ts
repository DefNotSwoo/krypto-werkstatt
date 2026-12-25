import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Auf einem Rechner arbeiten viele Menschen und noch mehr Programme. Nicht jeder soll alles dürfen. Zugriffskontrolle beantwortet bei jeder einzelnen Anfrage zwei Fragen: **Wer** fragt da? Und **darf** der das?',
    ),
    text(
      'An der Tür eines Clubs ist das genauso. Erst zeigst du deinen Ausweis, dann schaut jemand auf die Gästeliste. Der Ausweis allein bringt dich nicht hinein, und die Liste nützt nichts, wenn jeder sich für dich ausgeben kann.',
    ),
  ],
  begriffe: [
    { wort: 'Authentisierung', englisch: 'authentication', text: 'Nachweis der Identität: Wer bist du?' },
    { wort: 'Autorisierung', englisch: 'authorization', text: 'Prüfung der Berechtigung: Was darfst du?' },
    { wort: 'Subjekt', englisch: 'subject', text: 'Handelt: ein laufendes Programm, das im Auftrag eines Benutzers (principal) arbeitet.' },
    { wort: 'Objekt', englisch: 'object', text: 'Wird benutzt: Datei, Drucker, Datenbankeintrag.' },
    { wort: 'Referenzmonitor', englisch: 'reference monitor', text: 'Die Stelle, an der **jede** Anfrage vorbeimuss. Sie entscheidet anhand der Regeln.' },
    {
      wort: 'Benutzerbestimmte Zugriffskontrolle',
      englisch: 'discretionary access control',
      text: 'Wem ein Objekt gehört, der legt selbst fest, wer es wie benutzen darf. So arbeiten Unix und Windows.',
    },
  ],
  formeln: [
    {
      name: 'Zugriffskontrollmatrix',
      formel: 'M_{s o} ⊆ R',
      zeichen: [
        ['M', 'Matrix, ein Feld für jedes Paar aus Subjekt und Objekt'],
        ['s', 'Subjekt, eine Zeile'],
        ['o', 'Objekt, eine Spalte'],
        ['R', 'Menge aller Rechte, etwa lesen (r), schreiben (w) und ausführen (x)'],
      ],
      gilt: 'Jedes Feld enthält eine Teilmenge der Rechte. Ein leeres Feld heißt: kein Zugriff.',
    },
    {
      name: 'Entscheidung des Referenzmonitors',
      formel: 'a ∈ M_{s o}',
      zeichen: [
        ['a', 'das verlangte Recht'],
        ['M', 'Matrix'],
        ['s', 'anfragendes Subjekt'],
        ['o', 'gewünschtes Objekt'],
      ],
      gilt: 'Steht das Recht im Feld, wird die Anfrage erlaubt, sonst abgelehnt.',
    },
  ],
  beispiel: {
    titel: 'Eine Band teilt sich einen Rechner',
    bloecke: [
      tabelle(
        ['', 'texte.txt', 'demo.mp3', 'mischen.sh'],
        [
          ['lena', 'r, w', 'r', 'r, x'],
          ['omar', 'r', 'r, w', 'r, w, x'],
          ['gast', '', 'r', ''],
        ],
      ),
      text('Dieselbe Tabelle lässt sich auf zwei Arten aufbewahren. **Spaltenweise**, beim Objekt, heißt sie Zugriffskontrollliste (ACL):'),
      liste('demo.mp3: lena r, omar r und w, gast r'),
      text('**Zeilenweise**, beim Subjekt, sind es Capabilities, vergleichbar mit einem Schlüsselbund:'),
      liste('lena: texte.txt r und w, demo.mp3 r, mischen.sh r und x'),
      bild({
        beschreibung:
          'Ein Subjekt stellt eine Anfrage an den Referenzmonitor. Dieser schaut in den Regeln nach und gibt den Zugriff auf das Objekt frei oder lehnt ab.',
        breite: 360,
        hoehe: 125,
        kaesten: [
          { ort: [50, 95], breite: 80, text: 'Subjekt' },
          { ort: [180, 95], breite: 126, text: 'Referenzmonitor', betont: true },
          { ort: [310, 95], breite: 80, text: 'Objekt' },
          { ort: [180, 25], breite: 80, text: 'Regeln' },
        ],
        pfeile: [
          [[90, 95], [117, 95]],
          [[243, 95], [270, 95]],
          [[180, 40], [180, 80]],
        ],
      }),
    ],
  },
  mehr: [
    {
      titel: 'Liste oder Schlüsselbund?',
      bloecke: [
        tabelle(
          ['Frage', 'leicht mit ACL', 'leicht mit Capabilities'],
          [
            ['Wer darf an diese Datei?', 'ja', 'nein, alle Subjekte durchsuchen'],
            ['Was darf diese Person alles?', 'nein, alle Objekte durchsuchen', 'ja'],
            ['Einer Person alles entziehen', 'mühsam', 'einfach'],
          ],
        ),
        text('Damit nicht jede Person einzeln in jeder Liste steht, fasst man sie zu **Gruppen** zusammen.'),
      ],
    },
    {
      titel: 'Zwei Grundregeln',
      bloecke: [
        liste(
          '**So wenig Rechte wie nötig** (least privilege): Ein Programm zum Musikhören muss keine Systemdateien ändern können.',
          '**Im Zweifel nein** (default deny): Was nicht ausdrücklich erlaubt ist, wird abgelehnt.',
        ),
        text('Wie viel das ausmacht, zeigt schon das Zählen. Bei 200 Benutzern, 5000 Dateien und 3 Rechten sind so viele Einzelentscheidungen zu treffen:'),
        mathe('200 · 5000 · 3 = 3000000'),
      ],
    },
  ],
  fehler: [
    'Authentisierung und Autorisierung verwechseln. Eine erfolgreiche Anmeldung erlaubt noch nichts.',
    'Subjekt und Benutzer gleichsetzen. Ein Mensch startet viele Prozesse, und jeder davon ist ein eigenes Subjekt.',
    'Eine zweite Tür vergessen. Der Referenzmonitor hilft nur, wenn es keinen Weg an ihm vorbei gibt, etwa über eine Sicherungskopie auf einem USB-Stick.',
  ],
  fragen: [
    {
      frage: 'Darf im Beispiel omar die Datei mischen.sh ausführen? Wo schaust du nach?',
      antwort: 'Ja. Zeile omar, Spalte mischen.sh, dort steht x.',
    },
    {
      frage: 'Ein Fingerabdruck entsperrt das Handy, danach darf eine App nicht auf die Kamera zugreifen. Ordne beide Schritte ein.',
      antwort: 'Der Fingerabdruck ist Authentisierung, die Kamera-Sperre ist Autorisierung.',
    },
    {
      frage: 'Welche Schutzziele erreicht Zugriffskontrolle?',
      antwort: 'Vertraulichkeit, weil Unbefugte nicht lesen, und Integrität, weil sie nicht ändern dürfen. Gegen jemanden, der die Festplatte ausbaut, hilft sie nicht, dafür braucht man Verschlüsselung.',
    },
  ],
};

export default thema;
