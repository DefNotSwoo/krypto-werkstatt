import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

/**
 * Kasten für Formeln und Tabellen, die breiter als der Bildschirm sein können.
 * Nur dann muss die Tastatur ihn erreichen, um ihn zu schieben. Passt alles hinein,
 * wäre jeder Kasten nur ein unnützer Halt für die Tabulatortaste.
 */
export function Schiebbar({ className, name, children }: { className: string; name: string; children: ReactNode }) {
  const kasten = useRef<HTMLDivElement>(null);
  const [zuBreit, setZuBreit] = useState(false);
  useEffect(() => {
    const k = kasten.current!;
    // Meldet sich auch, wenn eine Klappe aufgeht oder eine Schrift nachlädt.
    const beobachter = new ResizeObserver(() => setZuBreit(k.scrollWidth > k.clientWidth));
    for (const e of [k, ...k.children]) beobachter.observe(e);
    return () => beobachter.disconnect();
  }, []);
  const erreichbar = zuBreit ? { tabIndex: 0, role: 'group', 'aria-label': name } : {};
  return (
    <div ref={kasten} className={className} {...erreichbar}>
      {children}
    </div>
  );
}
