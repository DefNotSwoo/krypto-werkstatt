import { useState } from 'react';
import { zufaelligeAufgabe } from '../aufgaben/auswahl';
import type { Filter } from '../aufgaben/auswahl';
import { KATEGORIEN } from '../aufgaben/kategorien';
import { AUFGABEN } from '../aufgaben/register';
import { STUFEN } from '../aufgaben/typen';
import { neuerSeed } from '../zufall/seed';
import { aufgabenLink } from './route';

// Bleibt beim Seitenwechsel erhalten, bis der Tab geschlossen wird.
let gemerkt: Filter = { kategorie: 'alle', stufe: 'alle' };
let zuletzt: string | null = null;

export function ZufallsWahl() {
  const [filter, setFilter] = useState(gemerkt);
  const setze = (neu: Partial<Filter>) => {
    gemerkt = { ...filter, ...neu };
    setFilter(gemerkt);
  };
  const vorhanden = KATEGORIEN.filter((k) => AUFGABEN.some((a) => a.kategorie === k.id));

  const starten = () => {
    const wahl = zufaelligeAufgabe(AUFGABEN, filter, zuletzt, (n) => Math.floor(Math.random() * n));
    if (!wahl) return;
    zuletzt = wahl.aufgabe.id;
    location.hash = aufgabenLink(wahl.aufgabe.id, wahl.stufe, neuerSeed(), wahl.aufgabe.version);
  };

  return (
    <form
      className="zufallswahl"
      aria-labelledby="zufall-titel"
      onSubmit={(e) => {
        e.preventDefault();
        starten();
      }}
    >
      <h2 id="zufall-titel">Zufällige Aufgabe</h2>
      <span className="format">
        <label htmlFor="zufall-kategorie">Kategorie</label>
        <select
          id="zufall-kategorie"
          value={filter.kategorie}
          onChange={(e) => setze({ kategorie: e.target.value as Filter['kategorie'] })}
        >
          <option value="alle">alle</option>
          {vorhanden.map((k) => (
            <option key={k.id} value={k.id}>
              {k.titel}
            </option>
          ))}
        </select>
      </span>
      <span className="format">
        <label htmlFor="zufall-stufe">Schwierigkeit</label>
        <select
          id="zufall-stufe"
          value={filter.stufe}
          onChange={(e) => setze({ stufe: e.target.value as Filter['stufe'] })}
        >
          <option value="alle">alle</option>
          {STUFEN.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </span>
      <button type="submit" className="knopf">
        Aufgabe ziehen
      </button>
    </form>
  );
}
