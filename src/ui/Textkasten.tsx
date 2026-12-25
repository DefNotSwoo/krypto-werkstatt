import type { ReactNode } from 'react';

/**
 * Vorformatierter Text zum Schieben, mit der Tastatur erreichbar. Ein `pre` allein
 * hat keine Rolle, Vorleseprogramme dürfen seinen Namen dann verschweigen.
 */
export function Textkasten({ name, className, children }: { name: string; className?: string; children: ReactNode }) {
  return (
    <pre tabIndex={0} role="group" aria-label={name} className={className}>
      {children}
    </pre>
  );
}
