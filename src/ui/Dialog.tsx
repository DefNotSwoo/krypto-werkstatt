import { useEffect, useRef } from 'react';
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
  useEffect(() => {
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
