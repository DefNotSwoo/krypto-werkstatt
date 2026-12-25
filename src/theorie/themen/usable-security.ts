import { liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Ein Sicherheitssystem, das niemand bedienen kann, ist nicht sicher. Menschen wollen ihre Arbeit erledigen, nicht Sicherheit betreiben. Steht die Tür im Weg, stellen sie einen Keil darunter.',
    ),
    text(
      '„Der Mensch ist das schwächste Glied“ ist deshalb eine bequeme Ausrede. Meistens wurde das System so gebaut, dass Fehler naheliegen.',
    ),
  ],
  begriffe: [
    {
      wort: 'Gebrauchstauglichkeit',
      englisch: 'usability',
      text: 'Wie gut **bestimmte** Benutzer in einem **bestimmten** Umfeld **bestimmte** Ziele erreichen: wirksam, mit wenig Aufwand und zufrieden.',
    },
    { wort: 'Mentales Modell', englisch: 'mental model', text: 'Die Vorstellung im Kopf, wie etwas funktioniert. Sie muss nicht stimmen, bestimmt aber das Handeln.' },
    { wort: 'Menschzentrierte Gestaltung', englisch: 'human-centred design', text: 'Vorgehen, bei dem die späteren Benutzer von Anfang an im Mittelpunkt stehen.' },
    { wort: 'Warnungsmüdigkeit', englisch: 'warning fatigue', text: 'Wer ständig gewarnt wird, liest Warnungen nicht mehr.' },
  ],
  formeln: [],
  beispiel: {
    titel: 'Drei Arten, etwas falsch zu machen',
    bloecke: [
      text('Der Psychologe James Reason unterscheidet Fehler danach, wo sie entstehen:'),
      tabelle(
        ['Art', 'Was passiert', 'Beispiel aus der IT-Sicherheit'],
        [
          ['Ausrutscher (slip)', 'richtiger Plan, falsch ausgeführt', 'Beim Adressieren aus Versehen den falschen Namen angeklickt, die vertrauliche Mail ist weg.'],
          ['Aussetzer (lapse)', 'etwas vergessen', 'Nach der Pause nicht mehr daran gedacht, den Testzugang wieder zu sperren.'],
          ['Irrtum (mistake)', 'falscher Plan, richtig ausgeführt', 'Ein Zertifikat für ungefährlich gehalten und die Warnung bewusst weggeklickt.'],
        ],
      ),
      text('Die Abhilfe ist jedes Mal eine andere. Gegen Ausrutscher helfen Rückfragen und „Senden rückgängig machen“, gegen Aussetzer Erinnerungen und automatische Fristen, gegen Irrtümer verständliche Erklärungen.'),
    ],
  },
  mehr: [
    {
      titel: 'Mentale Modelle',
      bloecke: [
        text('Viele glauben, das Schloss im Browser bedeute „diese Seite ist vertrauenswürdig“. Gemeint ist „diese Verbindung ist verschlüsselt“. Wer das falsche Modell im Kopf hat, handelt vernünftig und trotzdem gefährlich.'),
        text('Die Schwierigkeit für Entwickler: Ihr eigenes Modell ist viel genauer, und sie merken nicht, was andere nicht wissen. Dazu kommt, dass gute Sicherheit unsichtbar ist. Ob sie funktioniert, sieht man erst, wenn sie versagt.'),
      ],
    },
    {
      titel: 'Grundsätze menschzentrierter Gestaltung',
      bloecke: [
        liste(
          'Benutzer, ihre Aufgaben und ihre Umgebung wirklich verstehen.',
          'Sie während der ganzen Entwicklung beteiligen, nicht erst am Ende.',
          'Entwürfe von ihnen ausprobieren lassen und danach verbessern.',
          'In mehreren Runden arbeiten.',
          'Das gesamte Erlebnis betrachten, auch Hilfe, Einrichtung und Fehlerfälle.',
          'Im Team verschiedene Fachrichtungen zusammenbringen.',
        ),
      ],
    },
    {
      titel: 'Woran man gute Lösungen erkennt',
      bloecke: [
        tabelle(
          ['Statt', 'lieber'],
          [
            ['„Zertifikatsfehler 0x800B0109“', '„Diese Seite könnte sich als deine Bank ausgeben. Zurück zur sicheren Seite“'],
            ['Verschlüsselung in den Einstellungen verstecken', 'Verschlüsselung von Anfang an eingeschaltet'],
            ['alle 90 Tage ein neues Passwort', 'Passwortmanager und Passkeys unterstützen'],
          ],
        ),
      ],
    },
  ],
  fehler: [
    'Gebrauchstauglichkeit ohne Zusammenhang behaupten. Sie gilt immer für bestimmte Menschen, Ziele und Umgebungen.',
    'Ausrutscher und Irrtum verwechseln. Entscheidend ist, ob der **Plan** schon falsch war.',
    'Ein Problem mit noch einer Warnung lösen. Besser ist es, den gefährlichen Weg gar nicht anzubieten.',
  ],
  fragen: [
    {
      frage: 'Jemand gibt sein Passwort auf einer gefälschten Seite ein, weil sie genau wie die echte aussieht. Welche Fehlerart ist das?',
      antwort: 'Ein Irrtum. Die Person tut genau, was sie vorhat, aber ihre Annahme über die Seite ist falsch.',
    },
    {
      frage: 'Eine Tür mit Zahlencode steht ständig offen, weil ein Stein davorliegt. Was sagt das über das System?',
      antwort: 'Der Schutz passt nicht zum Arbeitsalltag. Statt den Stein zu verbieten, sollte man fragen, warum die Leute ihn brauchen, und zum Beispiel Karten zum Anhalten ausgeben.',
    },
    {
      frage: 'Nenne die drei Maßstäbe, an denen man Gebrauchstauglichkeit misst.',
      antwort: 'Wirksamkeit (wird das Ziel erreicht?), Effizienz (mit welchem Aufwand?) und Zufriedenheit.',
    },
  ],
};

export default thema;
