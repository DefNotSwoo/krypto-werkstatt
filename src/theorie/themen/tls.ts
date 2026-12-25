import { bild, liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Eine Nachricht im Internet läuft über viele fremde Geräte. TLS baut darüber einen geschützten Tunnel. Du siehst es am Schloss-Symbol und am s in https.',
    ),
    text(
      'TLS erfindet fast nichts Neues. Es setzt zusammen, was du schon kennst: Diffie-Hellman, Signaturen, Hashfunktionen und AES. Genau deshalb passen die AES-Aufgaben gut hierher.',
    ),
  ],
  begriffe: [
    { wort: 'Protokollschicht', englisch: 'layer', text: 'Das Netz ist in Schichten geteilt. Jede benutzt die darunter und weiß nichts von deren Einzelheiten.' },
    { wort: 'Handshake', text: 'Begrüßung am Anfang: Verfahren aushandeln, Schlüssel vereinbaren, Server ausweisen.' },
    { wort: 'Zertifizierungsstelle', englisch: 'certificate authority, CA', text: 'Unterschreibt, dass ein öffentlicher Schlüssel zu einer Adresse gehört. Der Browser bringt eine Liste vertrauenswürdiger Stellen mit.' },
    { wort: 'Forward Secrecy', text: 'Für jede Verbindung neue Schlüssel. Ein später gestohlener Serverschlüssel öffnet alte Aufzeichnungen nicht.' },
  ],
  formeln: [],
  beispiel: {
    titel: 'Der Handshake in TLS 1.3, vereinfacht',
    bloecke: [
      bild({
        beschreibung:
          'Ablauf zwischen Browser und Server. Erstens schickt der Browser seinen Diffie-Hellman-Wert. Zweitens antwortet der Server mit seinem Wert. Drittens schickt er Zertifikat und Signatur. Viertens bestätigt der Browser. Danach fließen Daten in beide Richtungen.',
        breite: 360,
        hoehe: 265,
        kaesten: [
          { ort: [45, 18], breite: 80, text: 'Browser', betont: true },
          { ort: [315, 18], breite: 80, text: 'Server', betont: true },
        ],
        linien: [
          [[45, 33], [45, 258]],
          [[315, 33], [315, 258]],
        ],
        texte: [
          { ort: [180, 52], text: '1. Diffie-Hellman-Wert A' },
          { ort: [180, 97], text: '2. Diffie-Hellman-Wert B' },
          { ort: [180, 142], text: '3. Zertifikat und Signatur' },
          { ort: [180, 187], text: '4. Bestätigung' },
          { ort: [180, 232], text: 'verschlüsselte Daten' },
        ],
        pfeile: [
          [[45, 65], [313, 65]],
          [[315, 110], [47, 110]],
          [[315, 155], [47, 155]],
          [[45, 200], [313, 200]],
          [[180, 245], [47, 245]],
          [[180, 245], [313, 245]],
        ],
      }),
      liste(
        'Nach Schritt 2 haben beide denselben Schlüssel. Ab da ist alles verschlüsselt, auch das Zertifikat.',
        'In Schritt 3 unterschreibt der Server den bisherigen Ablauf. Damit scheitert, wer sich in die Mitte setzt: Er hat den passenden privaten Schlüssel nicht.',
        'Schritt 4 enthält einen Prüfwert über alle Nachrichten. Wurde unterwegs etwas geändert, fällt es hier auf.',
      ),
    ],
  },
  mehr: [
    {
      titel: 'Wo sitzt TLS?',
      bloecke: [
        tabelle(
          ['Schicht', 'Beispiel', 'Typischer Angriff'],
          [
            ['Anwendung', 'HTTP, E-Mail, DNS', 'gefälschte Namensauflösung'],
            ['TLS', '', 'gefälschtes Zertifikat, veraltete Verfahren'],
            ['Transport (4)', 'TCP, UDP', 'Überlastung mit halb offenen Verbindungen'],
            ['Vermittlung (3)', 'IP', 'gefälschte Absenderadresse'],
            ['Sicherung (2)', 'Ethernet, WLAN', 'Umleiten im lokalen Netz'],
          ],
        ),
        text('TLS liegt **über** dem Transport und unter der Anwendung. Es gehört nicht zur Vermittlungsschicht, das wäre IPsec.'),
      ],
    },
    {
      titel: 'Was TLS nicht leistet',
      bloecke: [
        liste(
          'Es sagt, dass du mit dieser Adresse verbunden bist. Ob die Seite ehrlich ist, sagt es nicht. Auch Betrüger haben Zertifikate.',
          'Es schützt den Weg, nicht den Server. Dort liegen die Daten wieder offen.',
          'Adresse, Zeitpunkt und Datenmenge bleiben für Beobachter sichtbar.',
        ),
        text('Ältere Versionen erlaubten schwache Verfahren und waren durch Padding-Orakel angreifbar. TLS 1.3 erlaubt nur noch Betriebsarten mit eingebauter Echtheitsprüfung, zum Beispiel AES-GCM.'),
      ],
    },
  ],
  fehler: [
    'Das Schloss-Symbol als „diese Seite ist seriös“ lesen.',
    'TLS der Schicht 3 zuordnen.',
    'Zertifikatswarnungen wegklicken. Sie sind oft das einzige Zeichen für einen Angreifer in der Mitte.',
  ],
  fragen: [
    {
      frage: 'Welcher Baustein sorgt in TLS für welches Ziel?',
      antwort: 'AES-GCM für Vertraulichkeit und Integrität der Daten, Zertifikat und Signatur für die Echtheit des Servers, Diffie-Hellman für den gemeinsamen Schlüssel.',
    },
    {
      frage: 'Jemand betreibt ein offenes WLAN im Café. Was sieht er von deiner Verbindung zu einer https-Seite?',
      antwort: 'Mit welchem Server du sprichst, wann und wie viel. Inhalte, Passwörter und die genaue Unterseite sieht er nicht.',
    },
    {
      frage: 'Warum reicht Diffie-Hellman allein für eine sichere Webseite nicht?',
      antwort: 'Es sagt nicht, mit wem man den Schlüssel vereinbart hat. Erst die Signatur mit dem Zertifikat bindet ihn an den richtigen Server.',
    },
  ],
};

export default thema;
