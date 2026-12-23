import { useEffect, useState } from 'react';

/** Kopiert Text und bestätigt es kurz auf dem Knopf. */
export function KopierKnopf({ text, was }: { text: string; was: string }) {
  const [meldung, setMeldung] = useState('');
  useEffect(() => {
    if (!meldung) return;
    const uhr = setTimeout(() => setMeldung(''), 2500);
    return () => clearTimeout(uhr);
  }, [meldung]);

  const kopieren = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMeldung('Kopiert');
    } catch {
      setMeldung('Kopieren nicht erlaubt');
    }
  };

  return (
    <button type="button" className="knopf klein" onClick={kopieren}>
      <span aria-live="polite">{meldung || `${was} kopieren`}</span>
    </button>
  );
}
