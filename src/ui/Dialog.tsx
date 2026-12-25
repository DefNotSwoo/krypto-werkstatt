import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface Props {
  titel: string;
  ja: string;
  onJa: () => void;
  onAbbruch: () => void;
  children: ReactNode;
}

/** Rückfrage vor Schritten, die sich nicht zurücknehmen lassen. */
export function Dialog({ titel, ja, onJa, onAbbruch, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  // Kein useEffect: Der räumt erst auf, wenn das Fenster schon aus der Seite
  // entfernt ist. close() gibt den Fokus dann nicht mehr zurück.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-titel"
      onCancel={(e) => {
        e.preventDefault();
        onAbbruch();
      }}
    >
      <h2 id="dialog-titel">{titel}</h2>
      {children}
      <div className="knopfreihe">
        <button type="button" className="knopf" autoFocus onClick={onAbbruch}>
          Abbrechen
        </button>
        <button type="button" className="knopf haupt" onClick={onJa}>
          {ja}
        </button>
      </div>
    </dialog>
  );
}
