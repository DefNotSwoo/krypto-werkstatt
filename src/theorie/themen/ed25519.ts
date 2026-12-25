import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Ed25519 löst dieselbe Aufgabe wie ECDSA, räumt aber die bekannten Fallen weg. Die wichtigste Änderung: Beim Unterschreiben wird nicht mehr gewürfelt. Was nicht zufällig sein muss, kann auch nicht schlecht zufällig sein.',
    ),
    text(
      'Der Name setzt sich zusammen aus **Ed** für Edwards-Kurve und **25519** für die Primzahl $2^255 - 19$. Du findest das Verfahren heute in SSH, in Messengern und beim Signieren von Software.',
    ),
  ],
  begriffe: [
    { wort: 'EdDSA', text: 'Allgemeiner Name für diese Art Signatur auf Edwards-Kurven. Ed25519 ist die verbreitetste Variante.' },
    { wort: 'Deterministisch', text: 'Gleicher Schlüssel und gleiche Nachricht ergeben immer dieselbe Signatur.' },
    { wort: 'Kofaktor', englisch: 'cofactor', text: 'Die Kurve hat $8 · q$ Punkte. Die 8 ist der Kofaktor, daher gibt es auch einige Punkte mit winziger Ordnung.' },
    { wort: 'Curve25519 und X25519', text: 'Eng verwandte Kurve und der dazugehörige Diffie-Hellman-Austausch. Zum Unterschreiben Ed25519, zum Vereinbaren von Schlüsseln X25519.' },
  ],
  formeln: [
    {
      name: 'Schlüssel',
      formel: 'A = [k_0] ⋆ B',
      zeichen: [
        ['A', 'öffentlicher Schlüssel, ein Punkt mit 32 Bytes'],
        ['k', 'zwei geheime Werte: $k_0$ für die Kurve und $k_1$ für die Zahl $r$. Beide entstehen durch Hashen aus 32 zufälligen Bytes.'],
        ['B', 'festgelegter Basispunkt'],
      ],
      gilt: 'Zufall braucht man genau einmal, beim Erzeugen des Schlüssels.',
    },
    {
      name: 'Signieren',
      formel: ['r = H(k_1 ‖ m) mod q', 'R = [r] ⋆ B', 'S = (r + H(R ‖ A ‖ m) · k_0) mod q'],
      zeichen: [
        ['r', 'ersetzt das zufällige k von ECDSA'],
        ['H', 'SHA-512, das Ergebnis als Zahl'],
        ['k', 'die beiden geheimen Werte'],
        ['m', 'Nachricht'],
        ['R', 'erster Teil der Signatur, ein Punkt'],
        ['S', 'zweiter Teil der Signatur, eine Zahl'],
        ['A', 'öffentlicher Schlüssel'],
        ['B', 'Basispunkt'],
        ['q', 'Ordnung von B, eine Primzahl nahe $2^252$'],
      ],
      gilt: 'Die Signatur ist $(R, S)$ mit zusammen 64 Bytes.',
    },
    {
      name: 'Prüfen',
      formel: '[8 · S] ⋆ B = ([8] ⋆ R) ⋆ ([8 · H(R ‖ A ‖ m)] ⋆ A)',
      zeichen: [
        ['S', 'zweiter Teil der Signatur'],
        ['B', 'Basispunkt'],
        ['R', 'erster Teil der Signatur'],
        ['H', 'SHA-512'],
        ['A', 'öffentlicher Schlüssel'],
        ['m', 'Nachricht'],
      ],
      gilt: 'Beide Seiten müssen derselbe Punkt sein. Die 8 beseitigt Punkte mit winziger Ordnung, mit denen man sonst tricksen könnte.',
    },
  ],
  beispiel: {
    titel: 'Die Größen im Vergleich',
    bloecke: [
      text('Mit echten Zahlen rechnet das niemand von Hand, sie haben 77 Stellen. Interessant sind die Größen:'),
      tabelle(
        ['', 'RSA mit 3072 Bit', 'Ed25519'],
        [
          ['Öffentlicher Schlüssel', 'etwa 387 Bytes', '32 Bytes'],
          ['Signatur', '384 Bytes', '64 Bytes'],
          ['Sicherheit ungefähr wie', 'AES mit 128 Bit', 'AES mit 128 Bit'],
        ],
      ),
      text('Die 384 Bytes sind einfach die Länge des Moduls:'),
      mathe('frac{3072}{8} = 384'),
      text('Bei Ed25519 sind es ein Punkt und eine Zahl mit je 32 Bytes, also $32 + 32 = 64$. Vom Punkt speichert man nur $y$ und ein Bit für das Vorzeichen von $x$.'),
      text('Die Tests dieser Seite prüfen eine eigene Umsetzung der Formeln oben. Ihre Signaturen stimmen Byte für Byte mit denen von Node überein.'),
    ],
  },
  mehr: [
    {
      titel: 'ECDSA und Ed25519 nebeneinander',
      bloecke: [
        tabelle(
          ['', 'ECDSA', 'Ed25519'],
          [
            ['Einmalwert', 'k, frisch gewürfelt', 'r, berechnet aus Schlüssel und Nachricht'],
            ['Schlechter Zufallsgenerator', 'gefährdet jede Signatur', 'gefährdet nur das Erzeugen des Schlüssels'],
            ['Gleiche Nachricht zweimal', 'verschiedene Signaturen', 'dieselbe Signatur'],
            ['Zwei verschiedene Nachrichten', 'k darf sich nicht wiederholen', 'r ist automatisch verschieden'],
            ['Inverses beim Signieren', 'nötig', 'nicht nötig'],
          ],
        ),
        text('Warum darf $r$ berechnet werden, wenn doch vorher Zufall so wichtig war? Entscheidend ist nur, dass niemand $r$ **vorhersagen** kann und dass es sich nicht wiederholt. Weil $k_1$ geheim ist und die Nachricht mit eingeht, gilt beides.'),
        text('Für ECDSA gibt es dieselbe Idee nachträglich, sie steht im Standard RFC 6979.'),
      ],
    },
    {
      titel: 'Was trotzdem schiefgehen kann',
      bloecke: [
        liste(
          'Wird beim Erzeugen des Schlüssels schlecht gewürfelt, hilft auch Ed25519 nicht.',
          'Gelingt es, während des Signierens gezielt Rechenfehler auszulösen, können zwei verschiedene Signaturen mit gleichem $r$ entstehen. Bei Chipkarten ist das ein Thema.',
          'Der öffentliche Schlüssel muss beim Signieren zum privaten passen. Nimmt ein Programm einen beliebigen von außen an, verrät es den geheimen.',
        ),
      ],
    },
  ],
  fehler: [
    '$r$ und $R$ verwechseln. $r$ ist eine geheime Zahl, $R$ ein öffentlicher Punkt.',
    '$H(R ‖ A ‖ m)$ ist öffentlich, $H(k_1 ‖ m)$ dagegen geheim. Ließe man $k_1$ weg, könnte jeder $r$ ausrechnen und daraus den Schlüssel.',
    'Deterministisch heißt nicht unsicher. Bei Verschlüsselung wäre es ein Problem, bei Signaturen nicht, denn die Nachricht ist ohnehin bekannt.',
  ],
  fragen: [
    {
      frage: 'Wofür braucht Ed25519 überhaupt noch Zufall?',
      antwort: 'Nur für die 32 Bytes, aus denen einmalig der private Schlüssel entsteht.',
    },
    {
      frage: 'Zwei Signaturen desselben Schlüssels haben denselben Punkt $R$, aber verschiedene Nachrichten. Was bedeutet das?',
      antwort: 'Das dürfte bei richtiger Umsetzung nie vorkommen. Es bedeutet, dass $r$ wiederverwendet wurde, und dann lässt sich wie bei ECDSA der geheime Schlüssel berechnen.',
    },
    {
      frage: 'Warum geht der öffentliche Schlüssel $A$ in den Hash ein?',
      antwort: 'Die Signatur wird dadurch fest an diesen Schlüssel gebunden. Man kann sie nicht als Signatur zu einem verwandten Schlüssel ausgeben.',
    },
  ],
};

export default thema;
