import { Component } from 'react';
import type { ReactNode } from 'react';

interface Props {
  /** Was nicht geladen werden konnte, zum Beispiel „Diese Seite“. */
  was: string;
  children: ReactNode;
}

/**
 * Fängt Teile der Seite ab, die sich nicht nachladen lassen. Nach einer
 * Veröffentlichung gibt es die Dateien eines noch offenen Tabs nicht mehr, dann
 * hilft nur neu laden. Fortschritt, Code und Werkbank liegen im Speicher des
 * Browsers und überstehen das.
 */
export class Fehlerfang extends Component<Props, { fehler: boolean }> {
  state = { fehler: false };

  static getDerivedStateFromError() {
    return { fehler: true };
  }

  render() {
    if (!this.state.fehler) return this.props.children;
    return (
      <div className="nicht-geladen" role="alert">
        <p>
          {this.props.was} ließ sich nicht laden. Vielleicht gibt es inzwischen eine neue Fassung der Website, oder die
          Verbindung ist weg. Dein Fortschritt und dein Code bleiben beim Neuladen erhalten.
        </p>
        <button type="button" className="knopf haupt" onClick={() => location.reload()}>
          Neu laden
        </button>
      </div>
    );
  }
}
