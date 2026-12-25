import { createElement as el, Fragment } from 'react';
import type { ReactNode } from 'react';
import { formelLesen, ketteTeilen } from '../theorie/formel';
import type { Knoten } from '../theorie/formel';
import { formelVorlesen } from '../theorie/vorlesen';

/** Rechenzeichen aus Buchstaben brauchen Abstand, Funktionsnamen nicht. */
const WIE_RECHENZEICHEN = new Set(['mod', 'und', 'oder']);

/** Ein Minus am Anfang oder nach einem Zeichen ist ein Vorzeichen und steht dicht an der Zahl. */
const istVorzeichen = (teile: Knoten[], i: number) => {
  const [davor, t] = [teile[i - 1], teile[i]];
  return t.art === 'op' && t.text === '−' && (!davor || (davor.art === 'op' && davor.text !== '!'));
};

const alle = (teile: Knoten[]) =>
  teile.map((t, i) => (
    <Fragment key={i}>
      {istVorzeichen(teile, i) ? el('mo', { form: 'prefix', lspace: '0', rspace: '0' }, '−') : bauen(t)}
    </Fragment>
  ));

/** MathML kann der Browser selbst darstellen und vorlesen, ganz ohne Bibliothek. */
function bauen(k: Knoten): ReactNode {
  switch (k.art) {
    case 'zeile':
      return el('mrow', null, alle(k.teile));
    case 'klammer':
      return el('mrow', null, el('mo', null, k.auf), alle(k.teile), el('mo', null, k.zu));
    case 'zahl':
      return el('mn', null, k.text);
    case 'name':
      // Das „Until“ der Temporallogik steht zwischen zwei Formeln.
      if (k.text === 'U') return el('mo', { lspace: '0.35em', rspace: '0.35em' }, 'U');
      return el('mi', null, k.text);
    case 'wort':
      return WIE_RECHENZEICHEN.has(k.text)
        ? el('mo', { lspace: '0.35em', rspace: '0.35em' }, k.text)
        : el('mi', null, k.text);
    case 'text':
      return el('mtext', null, k.text);
    case 'op':
      // Zeichen der Logik gehören zu dem, was rechts davon steht.
      if ('¬□♢'.includes(k.text)) return el('mo', { form: 'prefix', lspace: '0', rspace: '0.12em' }, k.text);
      // Der Doppelstrich fürs Aneinanderhängen wäre sonst eine Klammer ohne Abstand.
      return el('mo', k.text === '‖' ? { lspace: '0.3em', rspace: '0.3em', stretchy: 'false' } : null, k.text);
    case 'bruch':
      return el('mfrac', null, bauen(k.oben), bauen(k.unten));
    case 'binom':
      return el(
        'mrow',
        null,
        el('mo', null, '('),
        el('mfrac', { linethickness: '0' }, bauen(k.oben), bauen(k.unten)),
        el('mo', null, ')'),
      );
    case 'wurzel':
      return el('msqrt', null, bauen(k.inhalt));
    case 'index': {
      const { basis, unten, oben } = k;
      const gross = basis.art === 'op' && (basis.text === '∑' || basis.text === '∏');
      const [beide, nurUnten, nurOben] = gross ? ['munderover', 'munder', 'mover'] : ['msubsup', 'msub', 'msup'];
      if (unten && oben) return el(beide, null, bauen(basis), bauen(unten), bauen(oben));
      return unten ? el(nurUnten, null, bauen(basis), bauen(unten)) : el(nurOben, null, bauen(basis), oben && bauen(oben));
    }
  }
}

const mathe = (k: Knoten, block = false) =>
  el('math', { 'aria-label': formelVorlesen(k), display: block ? 'block' : undefined }, bauen(k));

/** Eine Formel im Satz oder, mit `block`, auf eigener Zeile. */
export function Formel({ formel, block = false }: { formel: string; block?: boolean }) {
  return mathe(formelLesen(formel), block);
}

/**
 * Formel im Fließtext. Browser brechen MathML nie um, eine lange Rechnung ragt
 * auf dem Handy also aus der Seite. Ketten wie a = b = c und lange Gleichungen
 * werden deshalb vor jedem Gleichheitszeichen geteilt, dort darf die Zeile enden. `danach` ist ein
 * Satzzeichen, das nicht allein in die nächste Zeile rutschen soll.
 */
export function FormelImSatz({ formel, danach }: { formel: string; danach: string }) {
  const stuecke = ketteTeilen(formelLesen(formel));
  return stuecke.map((k, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      <span className="formel-im-satz">
        {mathe(k)}
        {i === stuecke.length - 1 && danach}
      </span>
    </Fragment>
  ));
}
