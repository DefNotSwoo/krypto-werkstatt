import { liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Sicherheit heißt: ein Ziel erreichen, obwohl jemand absichtlich dagegen arbeitet. Bevor man etwas schützt, muss klar sein, **welches** Ziel gemeint ist. Verschlüsselung allein beantwortet das nicht.',
    ),
    text(
      'Beispiel Bankkonto: Niemand Fremdes soll den Kontostand lesen. Niemand soll eine Überweisung verändern. Und wenn die Miete fällig ist, soll das Konto auch erreichbar sein. Das sind drei verschiedene Ziele.',
    ),
  ],
  begriffe: [
    { wort: 'Vertraulichkeit', englisch: 'confidentiality', text: 'Nur Berechtigte erfahren den Inhalt.' },
    { wort: 'Integrität', englisch: 'integrity', text: 'Daten werden nicht unbemerkt verändert.' },
    { wort: 'Verfügbarkeit', englisch: 'availability', text: 'Berechtigte können Daten und Dienste nutzen, wenn sie sie brauchen.' },
    {
      wort: 'Authentizität',
      englisch: 'authenticity',
      text: 'Eine Nachricht stammt wirklich von der Person, die als Absender dasteht.',
    },
    { wort: 'Angriffssicherheit', englisch: 'security', text: 'Schutz vor Absicht: Es gibt einen denkenden Gegner.' },
    { wort: 'Betriebssicherheit', englisch: 'safety', text: 'Schutz von Mensch und Umwelt vor Fehlfunktionen, auch ganz ohne Gegner.' },
  ],
  formeln: [],
  beispiel: {
    titel: 'Ein Paketdienst, vier Vorfälle',
    bloecke: [
      tabelle(
        ['Vorfall', 'Verletztes Ziel', 'Begründung'],
        [
          ['Ein Nachbar fotografiert die Adressliste im Lieferwagen.', 'Vertraulichkeit', 'Er sieht Daten, die ihn nichts angehen.'],
          ['Jemand ändert in der Liste eine Hausnummer.', 'Integrität', 'Die Daten stimmen nicht mehr, und keiner merkt es.'],
          ['Tausende sinnlose Anfragen legen die Sendungsverfolgung lahm.', 'Verfügbarkeit', 'Berechtigte kommen nicht an den Dienst.'],
          ['Eine Fremde bestellt eine Umleitung in deinem Namen.', 'Authentizität', 'Der Auftrag stammt nicht von dir.'],
        ],
      ),
      text('Ein Vorfall kann mehrere Ziele treffen. Wichtig ist die Begründung: Wer hätte was nicht tun können sollen?'),
    ],
  },
  mehr: [
    {
      titel: 'Drei Arten von Schutz',
      bloecke: [
        liste(
          '**Vorbeugen** (prevention): Der Schaden entsteht gar nicht erst. Beispiele sind Verschlüsselung und Zugriffsrechte.',
          '**Erkennen** (detection): Man merkt, dass etwas passiert ist, und findet heraus, was. Beispiele sind Protokolle und Alarme.',
          '**Wiederherstellen** (recovery): Der alte Zustand kommt zurück. Das klassische Beispiel ist die Sicherungskopie.',
        ),
        text('Gute Systeme kombinieren alle drei, denn kein Vorbeugen klappt immer.'),
      ],
    },
  ],
  fehler: [
    'Verschlüsselt heißt nicht unverändert. Viele Verfahren lassen sich verändern, ohne dass man den Schlüssel kennt.',
    'Integrität und Authentizität werden oft verwechselt. Integrität fragt „Wurde etwas geändert?“, Authentizität fragt „Von wem kommt es?“.',
    'Eine Sicherungskopie beugt nichts vor. Sie hilft erst nach dem Schaden.',
    'Security und Safety heißen auf Deutsch beide „Sicherheit“. In einer Antwort immer dazusagen, welche gemeint ist.',
  ],
  fragen: [
    {
      frage: 'Ein Erpresser verschlüsselt alle Dateien einer Arztpraxis. Welches Ziel ist verletzt?',
      antwort:
        'Vor allem die Verfügbarkeit, denn die Praxis kommt nicht mehr an ihre Daten. Hat der Erpresser sie vorher kopiert, ist auch die Vertraulichkeit verletzt.',
    },
    {
      frage: 'Ein Blitz zerstört einen Server. Ist das ein Problem der Security?',
      antwort:
        'Nein, es fehlt der absichtliche Gegner. Die Verfügbarkeit leidet trotzdem, deshalb hilft hier Zuverlässigkeit: ein zweiter Server und eine Sicherungskopie.',
    },
    {
      frage: 'Reicht es für Integrität, eine Nachricht zu verschlüsseln?',
      antwort:
        'Nein. Verschlüsselung schützt den Inhalt vor dem Lesen. Um Änderungen zu bemerken, braucht man zusätzlich eine Prüfsumme mit Schlüssel (MAC) oder eine Signatur.',
    },
  ],
};

export default thema;
