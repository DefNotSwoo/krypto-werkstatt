import { spawn } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AUFGABEN, findeAufgabe } from '../src/aufgaben/register';
import { STUFEN } from '../src/aufgaben/typen';
import type { Block, Stufe } from '../src/aufgaben/typen';
import { baueVariante, variantenSchluessel } from '../src/aufgaben/variante';
import { Aes } from '../src/crypto/aes';
import { auffuellen, cbcVerschluesseln, ecbEntschluesseln, ecbVerschluesseln, verbinden } from '../src/crypto/betriebsarten';
import { bytesZuHex, bytesZuZahl, hexZuBytes, textZuBytes } from '../src/crypto/bytes';
import { fingerabdruck, kanal } from '../src/crypto/dh';
import { JavaRandom, Lcg } from '../src/crypto/lcg';
import { inversesModulo, potenzModulo } from '../src/crypto/modular';
import { sha256 } from '../src/crypto/sha256';
import { orakelOeffnen } from '../src/orakel/instanz';
import { javaBeispiel } from '../src/orakel/javaBeispiel';
import type { Thema } from '../src/theorie/typen';
import { Zufall } from '../src/zufall/zufall';
import { JavaLabor, jdkFinden } from './java/jdk';

/**
 * Übersetzt allen Java-Code, den die Seite zeigt, und vergleicht ihn mit unserer
 * Fassung in TypeScript: gleiche Eingaben müssen gleiche Bytes ergeben. Bei GitHub
 * ist Java Pflicht. Lokal wird ohne JDK sichtbar übersprungen.
 */
const jdk = jdkFinden();
if (!jdk && process.env.CI) throw new Error('Auf diesem Rechner fehlt javac, die Java-Beispiele blieben ungeprüft.');

const SEEDS = ['k7m2-x9qd', 'java-1', 'java-2', 'java-3'];

/**
 * Absichtliche Ausschnitte. Sie bekommen hier einen Rahmen, damit javac sie
 * annimmt. Steht irgendwo neuer Java-Code, verlangt ein Test einen Eintrag.
 */
const AUSSCHNITTE: { anfang: string; rahmen: (code: string) => string }[] = [
  {
    anfang: 'String abfrage = "SELECT',
    rahmen: (c) => `public class Ausschnitt { String bauen(String eingabe) {\n${c}\nreturn abfrage; } }`,
  },
  {
    anfang: 'PreparedStatement s = db.prepareStatement(',
    rahmen: (c) =>
      `import java.sql.*; public class Ausschnitt { void setzen(Connection db, String eingabe) throws SQLException { try (${c.replace(/;\n/, ') {\n')}\n} } }`,
  },
];

/** Klassen, die ein Quelltext absichtlich nicht zeigt. */
const ERGAENZT = (code: string) =>
  code.includes('Fehler.PADDING') ? `${code}\nclass Fehler { static final String PADDING = "PADDING"; }` : code;

const SIEHT_NACH_JAVA = /\bimport javax?\.|\bpublic class |\bprivate static |\bbyte\[\] \w+ =|\bString \w+ = |PreparedStatement|System\.out\./;

const themen = import.meta.glob<Thema>('../src/theorie/themen/*.ts', { eager: true, import: 'default' });

/** Alle Codeblöcke, die nicht als JavaScript gekennzeichnet sind, auch in Klappen. */
function codeBloecke(x: unknown): string[] {
  if (Array.isArray(x)) return x.flatMap(codeBloecke);
  if (typeof x !== 'object' || x === null) return [];
  const b = x as Block;
  return b.art === 'code' && b.sprache === 'text' ? [b.text] : Object.values(x).flatMap(codeBloecke);
}

const varianten = AUFGABEN.flatMap((aufgabe) =>
  STUFEN.flatMap((stufe) => SEEDS.map((seed) => ({ aufgabe, ...baueVariante(aufgabe, stufe, seed) }))),
);

describe.skipIf(!jdk)(jdk ? 'Java-Beispiele' : 'Java-Beispiele (kein JDK gefunden, NICHT geprüft)', () => {
  let labor: JavaLabor;
  /** Name der übersetzten Klasse zu einem Quelltext. */
  const klasse = (code: string) => labor.dazu(ERGAENZT(code), 'nachträglich');
  let meldungen = '';

  /** Material einer Aufgabe und die geheimen Werte dahinter. */
  function aufgabe(id: string, stufe: Stufe, seed: string) {
    const a = findeAufgabe(id)!;
    const w = a.erzeuge(new Zufall(variantenSchluessel(a, stufe, seed)), stufe) as any;
    const java = baueVariante(a, stufe, seed).material.find((m) => m.datei.endsWith('.java'))!;
    // Der erste Rundenschlüssel von AES ist der Schlüssel selbst.
    const schluessel = w.aes ? `schluessel:${bytesZuHex(w.aes.runden.slice(0, 16))}` : '';
    return { w, schluessel, name: klasse(java.inhalt), orakel: orakelOeffnen(a, stufe, seed) };
  }

  const bytes = (b: Uint8Array) => `bytes:${bytesZuHex(b)}`;
  const zufall = () => new Zufall('java-vergleich');

  beforeAll(() => {
    labor = new JavaLabor(jdk!);
    for (const v of varianten) {
      for (const m of v.material) if (m.datei.endsWith('.java')) labor.dazu(ERGAENZT(m.inhalt), `${v.schluessel} ${m.datei}`);
      for (const b of v.aufgabe.orakel?.(v.stufe) ?? []) {
        labor.dazu(javaBeispiel({ aufgabe: v.aufgabe.id, stufe: v.stufe, seed: v.seed }, b), `${v.schluessel} Beispiel ${b.name}`);
      }
    }
    for (const code of codeBloecke(Object.values(themen))) {
      const a = AUSSCHNITTE.find((x) => code.startsWith(x.anfang));
      if (a) labor.dazu(a.rahmen(code), `Ausschnitt ${a.anfang}`);
    }
    meldungen = labor.uebersetzen();
  });
  afterAll(() => labor.aufraeumen());

  it('javac nimmt alles ohne Fehler und Warnungen an', () => {
    expect(labor.anzahl).toBeGreaterThan(50);
    expect(meldungen).toBe('');
  });

  it('kein Java-Code bleibt ungeprüft', () => {
    const codes = [
      ...codeBloecke([varianten.map((v) => [v.geschichte, v.ziel, v.hinweise, v.erklaerung]), Object.values(themen)]),
      ...varianten.flatMap((v) => v.material.filter((m) => !m.datei.endsWith('.java')).map((m) => m.inhalt)),
    ];
    const offen = codes.filter((c) => SIEHT_NACH_JAVA.test(c) && !AUSSCHNITTE.some((a) => c.startsWith(a.anfang)));
    expect([...new Set(offen)]).toEqual([]);
    for (const a of AUSSCHNITTE) expect(codes.some((c) => c.startsWith(a.anfang)), a.anfang).toBe(true);
  });

  it('java.util.Random liefert dieselben Zahlen', () => {
    const seeds = [0n, 1n, -1n, 42n, (1n << 48n) - 1n, 1n << 62n, -(1n << 63n)];
    const antworten = labor.ausfuehren(seeds.flatMap((s) => [['neu', 'java.util.Random', `long:${s}`], ...Array(20).fill(['ruf', 'nextInt'])]));
    const erwartet = seeds.flatMap((s) => {
      const r = JavaRandom.ausSeed(s);
      return ['ok', ...Array.from({ length: 20 }, () => String(r.nextInt()))];
    });
    expect(antworten).toEqual(erwartet);
  });

  it('BigInteger, SHA-256 und die Voreinstellung von AES stimmen mit unseren Funktionen überein', () => {
    const z = zufall();
    const befehle: string[][] = [];
    const erwartet: string[] = [];
    const frage = (befehl: string[], antwort: unknown) => {
      befehle.push(befehl);
      erwartet.push(String(antwort));
    };
    const m = (1n << 127n) - 1n; // eine Primzahl, also gibt es zu jeder Zahl ein Inverses
    for (let i = 1; i <= 20; i++) {
      const [roh, e] = [z.bytes(i), bytesZuZahl(z.bytes(12))];
      const zahl = bytesZuZahl(roh) + 1n;
      frage(['neu', 'java.math.BigInteger', 'int:1', bytes(roh)], 'ok');
      frage(['ruf', 'toString'], bytesZuZahl(roh));
      frage(['neu', 'java.math.BigInteger', `text:${zahl}`], 'ok');
      frage(['ruf', 'modPow', `zahl:${e}`, `zahl:${m}`], potenzModulo(zahl, e, m));
      if (zahl % m !== 0n) frage(['ruf', 'modInverse', `zahl:${m}`], inversesModulo(zahl, m));
    }
    for (const n of [0, 1, 55, 56, 63, 64, 65, 200]) {
      const daten = z.bytes(n);
      frage(['statisch', 'java.security.MessageDigest', 'getInstance', 'text:SHA-256'], '*');
      frage(['ruf', 'digest', bytes(daten)], bytesZuHex(sha256(daten)));
      const andere = verbinden(daten, z.bytes(1));
      frage(['statisch', 'java.security.MessageDigest', 'isEqual', bytes(daten), bytes(daten)], true);
      frage(['statisch', 'java.security.MessageDigest', 'isEqual', bytes(daten), bytes(andere)], false);
    }
    // Die Theorie warnt: Nur „AES“ bedeutet ECB.
    for (const n of [0, 15, 16, 40]) {
      const [k, daten] = [z.bytes(16), z.bytes(n)];
      frage(['statisch', 'javax.crypto.Cipher', 'getInstance', 'text:AES'], '*');
      frage(['ruf', 'init', 'int:1', `schluessel:${bytesZuHex(k)}`], 'null');
      frage(['ruf', 'doFinal', bytes(daten)], bytesZuHex(ecbVerschluesseln(new Aes(k), auffuellen(daten))));
    }
    // Diese Angabe empfehlen die Aufgaben, es muss sie also geben.
    frage(['statisch', 'javax.crypto.Cipher', 'getInstance', 'text:AES/GCM/NoPadding'], '*');
    frage(['ruf', 'getAlgorithm'], 'AES/GCM/NoPadding');
    const antworten = labor.ausfuehren(befehle);
    expect(antworten.filter((a) => a.startsWith('Fehler'))).toEqual([]);
    expect(antworten.map((a, i) => (erwartet[i] === '*' ? '*' : a))).toEqual(erwartet);
  });

  // Bei „mittel“ zeigt die Aufgabe keinen Quelltext.
  it.each(['leicht', 'schwer'] as const)('losautomat %s: gleiche Lose, gleicher Geheimtext', (stufe) => {
    for (const seed of SEEDS) {
      const { w, name } = aufgabe('losautomat', stufe, seed);
      const start =
        stufe === 'schwer'
          ? [['neu', name], ['feld', 'zufall', 'setSeed', `long:${w.zustand ^ 0x5deece66dn}`]]
          : [['neu', name, `long:${w.lose[0]}`]];
      const antworten = labor.ausfuehren([
        ...start,
        ...w.lose.slice(1).map(() => ['ruf', 'losZiehen']),
        ['ruf', 'verschluesseln', bytes(textZuBytes(w.klar))],
      ]).slice(start.length);
      expect(antworten, seed).toEqual([...w.lose.slice(1).map(String), bytesZuHex(w.geheim)]);
      if (stufe !== 'schwer') {
        const unser = new Lcg(w.a, w.c, 2147483647n, BigInt(w.lose[0]));
        expect(w.lose.slice(1).map(() => Number(unser.naechste()))).toEqual(w.lose.slice(1));
      }
    }
  });

  it('ecb-erkennen: gleiche Zahl der Fächer, gleiche Muster je Betriebsart', () => {
    for (const seed of SEEDS) {
      const { w, name, orakel } = aufgabe('ecb-erkennen', 'schwer', seed);
      const eingabe = new Uint8Array(64);
      const java = labor
        .ausfuehren([
          ['neu', name, `bits:${w.bits.map((b: boolean) => (b ? 1 : 0)).join('')}`],
          ...w.bits.map((_: boolean, i: number) => ['ruf', 'verschluesseln', `int:${i + 1}`, bytes(eingabe)]),
        ])
        .slice(1);
      const wiederholt = (hex: string) => new Set(hex.match(/.{32}/g)).size < hex.length / 32;
      expect(java.map(wiederholt), seed).toEqual(w.bits);
      expect(w.bits.map((_: boolean, i: number) => wiederholt(orakel('verschluesseln', `${i + 1} ${bytesZuHex(eingabe)}`)))).toEqual(w.bits);
      // 5 bis 20 Bytes davor und danach ergeben zusammen 74 bis 104 Bytes, also 5 bis 7 Blöcke.
      for (const hex of java) expect([5, 6, 7]).toContain(hex.length / 32);
      const { material } = baueVariante(findeAufgabe('ecb-erkennen')!, 'schwer', seed);
      expect(material[0].inhalt).toContain(`FAECHER = ${w.bits.length};`);
    }
  });

  it.each(STUFEN)('ecb-auslesen %s: gleicher Geheimtext', (stufe) => {
    for (const seed of SEEDS) {
      const { w, schluessel, name, orakel } = aufgabe('ecb-auslesen', stufe, seed);
      const eingaben = [0, 1, 7, 15, 16, 17, 40].map((n) => zufall().bytes(n));
      const [, ...java] = labor.ausfuehren([
        ['neu', name, schluessel, bytes(textZuBytes(w.geheim)), ...(stufe === 'mittel' ? [bytes(w.davor)] : [])],
        ...eingaben.map((e) => ['ruf', 'verschluesseln', bytes(e)]),
      ]);
      eingaben.forEach((e, i) => {
        if (stufe !== 'schwer') return expect(java[i]).toBe(orakel('verschluesseln', bytesZuHex(e)));
        // Der Vorspann ist zufällig, verglichen wird deshalb der Klartext dahinter.
        const klar = bytesZuHex(ecbEntschluesseln(w.aes, hexZuBytes(java[i])));
        const ende = bytesZuHex(verbinden(e, textZuBytes(w.geheim)));
        const stelle = klar.lastIndexOf(ende) / 2;
        expect(stelle).toBeGreaterThanOrEqual(1);
        expect(stelle).toBeLessThanOrEqual(8);
        return expect(klar.slice(2 * stelle)).toBe(bytesZuHex(auffuellen(hexZuBytes(klar.slice(0, 2 * stelle) + ende))).slice(2 * stelle));
      });
    }
  });

  it.each(STUFEN)('cbc-bitflipping %s: gleicher Inhalt, gleiches Urteil auch bei veränderten Tickets', (stufe) => {
    for (const seed of SEEDS) {
      const { w, schluessel, name, orakel } = aufgabe('cbc-bitflipping', stufe, seed);
      const neu = ['neu', name, schluessel, ...(stufe === 'schwer' ? [bytes(w.iv)] : [])];
      const [, inhalt, kurz, umlaut] = labor.ausfuehren([neu, ['ruf', 'inhalt', 'text:Ada Lovelace'], ['ruf', 'inhalt', 'text:Ada'], ['ruf', 'inhalt', 'text:Ada;Lovelace']]);
      expect([kurz, umlaut]).toEqual(Array(2).fill('Fehler IllegalArgumentException'));
      const geheim = cbcVerschluesseln(w.aes, w.iv, auffuellen(textZuBytes(inhalt)));
      const ticket = stufe === 'schwer' ? geheim : verbinden(w.iv, geheim);
      if (stufe !== 'leicht') {
        const vomOrakel = hexZuBytes(orakel('ausstellen', 'Ada Lovelace'));
        const iv = stufe === 'schwer' ? w.iv : vomOrakel.slice(0, 16);
        const nurGeheim = cbcVerschluesseln(w.aes, iv, auffuellen(textZuBytes(inhalt)));
        expect(bytesZuHex(vomOrakel)).toBe(bytesZuHex(stufe === 'schwer' ? nurGeheim : verbinden(iv, nurGeheim)));
      }
      const chef = cbcVerschluesseln(w.aes, w.iv, auffuellen(textZuBytes('x=1;rolle=gast;rolle=chef')));
      const z = zufall();
      const tickets = [
        ticket,
        stufe === 'schwer' ? chef : verbinden(w.iv, chef),
        ...Array.from({ length: 200 }, () => {
          const t = ticket.slice();
          t[z.ganzzahl(0, t.length - 1)] ^= z.ganzzahl(1, 255);
          return t;
        }),
      ];
      const [, ...rollen] = labor.ausfuehren([neu, ...tickets.map((t) => ['ruf', 'rolle', bytes(t)])]);
      const urteil = (r: string) =>
        r === 'chef' ? `Willkommen, Chef. Die Flag lautet ${w.flag}` : r === 'gast' ? 'Guten Tag. Gäste dürfen nicht ins Lager.' : 'Dieser Schein ist ungültig.';
      expect(rollen.slice(0, 2)).toEqual(['gast', 'chef']);
      expect(rollen.map(urteil)).toEqual(tickets.map((t) => orakel('vorzeigen', bytesZuHex(t))));
    }
  });

  it.each(STUFEN)('padding-orakel %s: gleiches Urteil über jedes Padding', (stufe) => {
    for (const seed of SEEDS) {
      const { w, schluessel, name, orakel } = aufgabe('padding-orakel', stufe, seed);
      const befehl = findeAufgabe('padding-orakel')!.orakel!(stufe)[0].name;
      const z = zufall();
      const voll = z.bytes(16);
      // Alle 256 Werte des letzten Bytes, dazu gezielt gebaute gültige und fast gültige Enden.
      const nachrichten = [
        ...Array.from({ length: 256 }, (_, i) => verbinden(voll.with(15, i), z.bytes(0), voll)),
        ...Array.from({ length: 17 }, (_, n) => {
          const klar = new Uint8Array(16).fill(65).fill(n, 16 - n);
          return [klar, n > 1 ? klar.with(16 - n, 66) : klar.with(15, 0), klar.with(15, 17)];
        })
          .flat()
          .map((klar) => verbinden(w.iv, cbcVerschluesseln(w.aes, w.iv, klar))),
      ];
      const [, ...java] = labor.ausfuehren([['neu', name, schluessel], ...nachrichten.map((n) => ['ruf', befehl, bytes(n)])]);
      const gueltig = java.map((a) => a === '...');
      expect(gueltig).toEqual(nachrichten.map((n) => orakel(befehl, bytesZuHex(n)) !== w.falschesPadding));
      expect(gueltig.filter(Boolean).length).toBeGreaterThanOrEqual(16);
      if (stufe === 'leicht') expect(java.find((a) => a !== '...')).toBe(w.falschesPadding);
    }
  });

  it.each(STUFEN)('length-extension %s: gleiche Signatur, gleiches Urteil', (stufe) => {
    for (const seed of SEEDS) {
      const { w, name, orakel } = aufgabe('length-extension', stufe, seed);
      const neu = stufe === 'leicht' ? [['neu', name], ['fuellen', 'geheimnis', bytes(w.geheimnis)]] : [['neu', name, bytes(w.geheimnis)]];
      const daten = [
        textZuBytes(w.daten),
        textZuBytes(`${w.daten};artikel=tresor`),
        textZuBytes('artikel=tresor;artikel=leim'),
        verbinden(textZuBytes(w.daten), new Uint8Array([0x80, 0, 0, 0xff]), textZuBytes(';artikel=tresor')),
        textZuBytes('ohne feld'),
      ];
      const signaturen = labor.ausfuehren([...neu, ...daten.map((d) => ['ruf', 'signatur', bytes(d)])]).slice(neu.length);
      const echt = bytesZuHex(sha256(verbinden(w.geheimnis, daten[0]))).slice(0, 2 * w.gedruckt);
      expect(signaturen[0]).toBe(echt);
      const falsch = (s: string) => bytesZuHex(hexZuBytes(s).with(0, hexZuBytes(s)[0] ^ 1));
      const paare = daten.flatMap((d, i) => [[d, signaturen[i]], [d, falsch(signaturen[i])]] as const);
      const artikel = labor.ausfuehren([...neu, ...paare.map(([d, s]) => ['ruf', 'artikel', bytes(d), `bytes:${s}`])]).slice(neu.length);
      const urteile = paare.map(([d, s]) => orakel('einloesen', `${bytesZuHex(d)} ${s}`));
      paare.forEach((_, i) => {
        expect(urteile[i] === 'Die Signatur ist falsch.').toBe(i % 2 === 1);
        expect(urteile[i].includes(w.flag)).toBe(artikel[i] === 'tresor');
      });
      expect(artikel.filter((a) => a === 'tresor')).toHaveLength(2);
    }
  });

  it('kleine-gruppe und mitm: gleicher Schlüsselstrom, gleicher Fingerabdruck', () => {
    const z = zufall();
    for (const id of ['kleine-gruppe', 'mitm']) {
      for (const stufe of STUFEN) {
        const { w, name } = aufgabe(id, stufe, SEEDS[0]);
        const zahlen = [w.A, w.B, 0n, 1n, ...Array.from({ length: 40 }, () => bytesZuZahl(z.bytes(20)))] as bigint[];
        const faelle = [0, 1, 31, 32, 33, 100].map((n, i) => ({ s: zahlen[i], nr: i + 1, daten: z.bytes(n) }));
        const java = labor.ausfuehren(
          faelle.map(({ s, nr, daten }) => ['statisch', name, 'kanal', `zahl:${s}`, `int:${nr}`, bytes(daten)]),
        );
        expect(java).toEqual(faelle.map(({ s, nr, daten }) => bytesZuHex(kanal(s, nr, daten))));
        if (id === 'mitm' && stufe === 'schwer') {
          expect(labor.ausfuehren(zahlen.map((x) => ['statisch', name, 'fingerabdruck', `zahl:${x}`]))).toEqual(zahlen.map(fingerabdruck));
        }
      }
    }
  });

  it('das Java-Beispiel spricht mit dem Server aus npm run orakel', async () => {
    const server = spawn(process.execPath, ['werkzeuge/orakel.mjs'], { stdio: ['ignore', 'pipe', 'pipe'] });
    try {
      await new Promise<void>((bereit, fehler) => {
        let text = '';
        const lesen = (d: Buffer) => {
          text += d;
          if (text.includes('Orakel bereit auf http://127.0.0.1:4100')) bereit();
        };
        server.stdout.on('data', lesen);
        server.stderr.on('data', lesen);
        server.on('exit', () => fehler(new Error(`Das Orakel startet nicht: ${text}`)));
      });
      const befehle: string[][] = [];
      const erwartet: string[] = [];
      for (const a of AUFGABEN) {
        for (const stufe of STUFEN) {
          const orakel = orakelOeffnen(a, stufe, SEEDS[0]);
          for (const b of a.orakel?.(stufe) ?? []) {
            const name = klasse(javaBeispiel({ aufgabe: a.id, stufe, seed: SEEDS[0] }, b));
            befehle.push(['statisch', name, 'frage', `text:${b.name}`, `text:${b.beispiel}`]);
            erwartet.push(orakel(b.name, b.beispiel).replaceAll('\n', '\\n'));
          }
        }
      }
      expect(befehle.length).toBeGreaterThan(10);
      expect(labor.ausfuehren(befehle)).toEqual(erwartet);

      // Einmal genau so, wie man es von der Seite kopiert und startet.
      const ecb = findeAufgabe('ecb-auslesen')!;
      const [b] = ecb.orakel!('leicht');
      const code = javaBeispiel({ aufgabe: ecb.id, stufe: 'leicht', seed: SEEDS[0] }, b);
      expect(labor.datei('Loesung.java', code)).toBe(orakelOeffnen(ecb, 'leicht', SEEDS[0])(b.name, b.beispiel));
    } finally {
      server.kill();
    }
  });
});
