import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';

const exe = process.platform === 'win32' ? '.exe' : '';

/** Sucht javac in JAVA_HOME, im PATH und dort, wo IntelliJ seine JDKs ablegt. */
export function jdkFinden(): string | null {
  const jdks = join(homedir(), '.jdks');
  const orte = [
    ...(process.env.JAVA_HOME ? [join(process.env.JAVA_HOME, 'bin')] : []),
    ...(process.env.PATH ?? '').split(delimiter),
    ...(existsSync(jdks) ? readdirSync(jdks).map((d) => join(jdks, d, 'bin')) : []),
  ];
  return orte.find((o) => o !== '' && existsSync(join(o, `javac${exe}`))) ?? null;
}

/** Übersetzt gesammelten Java-Code und ruft ihn über Pruefstand.java auf. */
export class JavaLabor {
  readonly ordner = mkdtempSync(join(tmpdir(), 'krypto-java-'));
  private readonly pakete = new Map<string, { paket: string; herkunft: string }>();

  constructor(private readonly jdk: string) {}

  /**
   * Jede Fassung bekommt ein eigenes Paket, weil viele Klassen gleich heißen.
   * Es steht vor der ersten Zeile, so stimmen die Zeilennummern in Fehlern.
   */
  dazu(quelltext: string, herkunft: string): string {
    const klasse = quelltext.match(/\bpublic class (\w+)/)?.[1];
    if (!klasse) throw new Error(`${herkunft}: keine öffentliche Klasse gefunden`);
    let eintrag = this.pakete.get(quelltext);
    if (!eintrag) {
      eintrag = { paket: `q${this.pakete.size}`, herkunft };
      this.pakete.set(quelltext, eintrag);
      mkdirSync(join(this.ordner, eintrag.paket));
      writeFileSync(join(this.ordner, eintrag.paket, `${klasse}.java`), `package ${eintrag.paket}; ${quelltext}`);
    }
    return `${eintrag.paket}.${klasse}`;
  }

  get anzahl(): number {
    return this.pakete.size;
  }

  /** Gibt alle Fehler und Warnungen von javac zurück, im besten Fall also nichts. */
  uebersetzen(): string {
    const dateien = [...this.pakete.values()].flatMap(({ paket }) =>
      readdirSync(join(this.ordner, paket)).map((d) => join(this.ordner, paket, d)),
    );
    const { stderr, stdout, error } = spawnSync(
      join(this.jdk, `javac${exe}`),
      ['-encoding', 'UTF-8', '-Xlint:all', '-d', join(this.ordner, 'fertig'), resolve('tests/java/Pruefstand.java'), ...dateien],
      { encoding: 'utf8' },
    );
    if (error) throw error;
    const herkunft = new Map([...this.pakete.values()].map((e) => [e.paket, e.herkunft]));
    return (stderr + stdout).replaceAll(this.ordner, '').replace(/[\\/](q\d+)[\\/]/g, (_, p: string) => `[${herkunft.get(p)}] `).trim();
  }

  /** Führt Befehle für den Prüfstand aus, eine Antwort je Befehl. */
  ausfuehren(befehle: string[][]): string[] {
    const { stdout, stderr, status, error } = spawnSync(
      join(this.jdk, `java${exe}`),
      ['-cp', join(this.ordner, 'fertig'), 'Pruefstand'],
      { encoding: 'utf8', input: befehle.map((b) => `${b.join('\t')}\n`).join(''), maxBuffer: 1 << 26 },
    );
    if (error) throw error;
    if (status !== 0) throw new Error(stderr);
    // Nach der letzten Antwort steht noch ein Zeilenende. Leere Antworten davor zählen mit.
    const antworten = stdout.split(/\r?\n/).slice(0, -1);
    if (antworten.length !== befehle.length) throw new Error(`${befehle.length} Befehle, aber ${antworten.length} Antworten`);
    return antworten;
  }

  /** Startet eine einzelne Datei so, wie man es von Hand tun würde: `java Loesung.java`. */
  datei(name: string, quelltext: string): string {
    const pfad = join(this.ordner, name);
    writeFileSync(pfad, quelltext);
    const { stdout, stderr, status } = spawnSync(join(this.jdk, `java${exe}`), [pfad], { encoding: 'utf8' });
    if (status !== 0) throw new Error(stderr);
    return stdout.trimEnd();
  }

  aufraeumen(): void {
    rmSync(this.ordner, { recursive: true, force: true });
  }
}
