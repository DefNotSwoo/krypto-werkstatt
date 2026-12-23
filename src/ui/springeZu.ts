/** Scrollt zu einer Überschrift und setzt den Tastaturfokus dorthin. */
export function springeZu(id: string): void {
  const ziel = document.getElementById(id);
  ziel?.scrollIntoView({ block: 'start' });
  ziel?.focus({ preventScroll: true });
}
