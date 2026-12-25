import { Component } from 'react';
import type { ReactNode } from 'react';

/** Zeigt eine Meldung, wenn ein Teil der Seite nicht geladen werden konnte. */
export class Fehlerfang extends Component<{ meldung: string; children: ReactNode }, { fehler: boolean }> {
  state = { fehler: false };

  static getDerivedStateFromError() {
    return { fehler: true };
  }

  render() {
    return this.state.fehler ? (
      <p className="meldung" role="alert">
        {this.props.meldung}
      </p>
    ) : (
      this.props.children
    );
  }
}
