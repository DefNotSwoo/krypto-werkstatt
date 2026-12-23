import { inversesModulo, mod } from './modular';

/** Linearer Kongruenzgenerator: x wird zu (a · x + c) mod m. */
export class Lcg {
  constructor(
    readonly a: bigint,
    readonly c: bigint,
    readonly m: bigint,
    private x: bigint,
  ) {}

  naechste(): bigint {
    this.x = mod(this.a * this.x + this.c, this.m);
    return this.x;
  }
}

/** Berechnet a und c aus drei aufeinanderfolgenden Ausgaben, m ist bekannt. */
export function lcgParameter(x0: bigint, x1: bigint, x2: bigint, m: bigint): { a: bigint; c: bigint } {
  const a = mod((x2 - x1) * inversesModulo(x1 - x0, m), m);
  return { a, c: mod(x1 - a * x0, m) };
}

export const JAVA_A = 0x5deece66dn;
export const JAVA_C = 0xbn;
const MASKE48 = (1n << 48n) - 1n;

/**
 * Rechnet wie java.util.Random. Der Zustand hat 48 Bit, `nextInt` gibt nur die
 * oberen 32 davon als Zahl mit Vorzeichen aus.
 */
export class JavaRandom {
  private constructor(private zustand: bigint) {}

  /** Wie `new Random(seed)`. */
  static ausSeed(seed: bigint): JavaRandom {
    return new JavaRandom((seed ^ JAVA_A) & MASKE48);
  }

  static ausZustand(zustand: bigint): JavaRandom {
    return new JavaRandom(zustand & MASKE48);
  }

  nextInt(): number {
    this.zustand = (this.zustand * JAVA_A + JAVA_C) & MASKE48;
    return Number(BigInt.asIntN(32, this.zustand >> 16n));
  }
}

/** Zustand nach der ersten Ausgabe: Die fehlenden 16 Bit werden durchprobiert. */
export function javaZustandFinden(ausgaben: number[]): bigint | null {
  const oben = BigInt.asUintN(32, BigInt(ausgaben[0])) << 16n;
  for (let unten = 0n; unten < 65536n; unten++) {
    const versuch = JavaRandom.ausZustand(oben | unten);
    if (ausgaben.slice(1).every((x) => versuch.nextInt() === x)) return oben | unten;
  }
  return null;
}
