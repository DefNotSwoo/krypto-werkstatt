import { liste, mathe, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      '**Symmetrisch** funktioniert wie eine Kiste, zu der beide den gleichen Schlüssel haben. **Asymmetrisch** funktioniert wie ein offenes Vorhängeschloss: Jeder kann es zudrücken, aber nur eine Person kann es wieder öffnen.',
    ),
    text(
      'Symmetrische Verfahren sind sehr schnell, aber der Schlüssel muss erst sicher zur anderen Person kommen. Asymmetrische Verfahren lösen genau das, sind dafür langsam. In der Praxis benutzt man beides zusammen.',
    ),
  ],
  begriffe: [
    { wort: 'Klartext', englisch: 'plaintext', text: 'Die lesbare Nachricht $m$.' },
    { wort: 'Geheimtext', englisch: 'ciphertext', text: 'Die verschlüsselte Nachricht $c$.' },
    { wort: 'Öffentlicher Schlüssel', englisch: 'public key', text: 'Darf jeder kennen und benutzen, um zu verschlüsseln.' },
    { wort: 'Privater Schlüssel', englisch: 'secret key', text: 'Bleibt bei einer Person und entschlüsselt.' },
    {
      wort: 'Hybride Verschlüsselung',
      text: 'Asymmetrisch wird nur ein kurzer Sitzungsschlüssel übertragen, die eigentlichen Daten laufen symmetrisch.',
    },
  ],
  formeln: [
    {
      name: 'Symmetrisch',
      formel: ['c = Enc(k, m)', 'm = Dec(k, c)'],
      zeichen: [
        ['m', 'Klartext'],
        ['c', 'Geheimtext'],
        ['k', 'gemeinsamer geheimer Schlüssel'],
        ['Enc', 'verschlüsseln (encrypt)'],
        ['Dec', 'entschlüsseln (decrypt)'],
      ],
      gilt: 'Beide Seiten kennen denselben Schlüssel, sonst niemand.',
    },
    {
      name: 'Asymmetrisch',
      formel: ['c = Enc(pk, m)', 'm = Dec(sk, c)'],
      zeichen: [
        ['pk', 'öffentlicher Schlüssel der Person, die **empfängt**'],
        ['sk', 'privater Schlüssel derselben Person'],
        ['m', 'Klartext'],
        ['c', 'Geheimtext'],
        ['Enc', 'verschlüsseln'],
        ['Dec', 'entschlüsseln'],
      ],
      gilt: 'Der öffentliche Schlüssel gehört wirklich dieser Person.',
    },
    {
      name: 'Anzahl der Schlüssel in einer Gruppe',
      formel: ['S_{sym} = frac{n · (n - 1)}{2}', 'S_{asym} = 2 · n'],
      zeichen: [
        ['S', 'Anzahl aller Schlüssel'],
        ['sym', 'je zwei Personen teilen einen eigenen Schlüssel'],
        ['asym', 'jede Person hat ein Paar aus öffentlichem und privatem Schlüssel'],
        ['n', 'Anzahl der Personen'],
      ],
      gilt: 'Jede Person soll mit jeder anderen vertraulich reden können.',
    },
  ],
  beispiel: {
    titel: 'Eine Gruppe mit 30 Personen',
    bloecke: [
      text('Symmetrisch braucht jedes Paar einen eigenen Schlüssel:'),
      mathe('S_{sym} = frac{30 · 29}{2} = 435'),
      text('Asymmetrisch reicht ein Paar pro Person:'),
      mathe('S_{asym} = 2 · 30 = 60'),
      text(
        'Geteilt wird durch 2, weil Anna mit Ben derselbe Kanal ist wie Ben mit Anna. Kommt eine Person dazu, sind es symmetrisch 30 neue Schlüssel, asymmetrisch nur 2.',
      ),
    ],
  },
  mehr: [
    {
      titel: 'So arbeitet beides zusammen',
      bloecke: [
        liste(
          'Alice würfelt einen frischen **Sitzungsschlüssel** $s$.',
          'Sie verschlüsselt ihn asymmetrisch mit Bobs öffentlichem Schlüssel: $c_1 = Enc(pk, s)$.',
          'Die eigentlichen Daten verschlüsselt sie symmetrisch: $c_2 = Enc(s, m)$.',
          'Bob holt sich zuerst $s$ mit seinem privaten Schlüssel und entschlüsselt damit den Rest.',
        ),
        text(
          'Der langsame Teil passiert nur einmal, egal wie groß die Daten sind. Nach diesem Muster arbeitet zum Beispiel verschlüsselte E-Mail. Bei Webseiten (TLS) wird der Sitzungsschlüssel mit Diffie-Hellman vereinbart, die Idee bleibt gleich.',
        ),
      ],
    },
  ],
  fehler: [
    'Verschlüsselt wird mit dem öffentlichen Schlüssel der **anderen** Person, nicht mit dem eigenen.',
    'Asymmetrisch ist nicht „sicherer“ als symmetrisch. Es löst ein anderes Problem, nämlich die Schlüsselverteilung.',
    'Schlüssellängen sind nicht vergleichbar: 128 Bit bei AES gelten als etwa so stark wie 3072 Bit bei RSA.',
    'Ein öffentlicher Schlüssel muss nicht geheim sein, aber **echt**. Schiebt dir jemand seinen eigenen unter, liest er mit.',
  ],
  fragen: [
    {
      frage: 'Alice will Bob eine Nachricht schicken. Welcher der vier Schlüssel der beiden kommt beim Verschlüsseln zum Einsatz, welcher beim Entschlüsseln?',
      antwort: 'Verschlüsselt wird mit Bobs öffentlichem Schlüssel, entschlüsselt mit Bobs privatem. Die Schlüssel von Alice braucht man hier nicht.',
    },
    {
      frage: 'Warum verschlüsselt man einen Film nicht direkt asymmetrisch?',
      antwort:
        'Asymmetrische Verfahren sind um Größenordnungen langsamer und können pro Schritt nur kurze Nachrichten verarbeiten. Deshalb schützt man damit nur den Sitzungsschlüssel.',
    },
    {
      frage: 'Wie viele Schlüssel braucht eine Gruppe von 10 Personen symmetrisch?',
      antwort: '$frac{10 · 9}{2} = 45$ Schlüssel.',
    },
  ],
};

export default thema;
