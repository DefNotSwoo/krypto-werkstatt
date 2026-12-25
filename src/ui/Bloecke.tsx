import type { ReactNode } from 'react';
import type { Block } from '../aufgaben/typen';
import { Formel, FormelImSatz } from './Formel';
import { Schaubild } from './Schaubild';
import { Schiebbar } from './Schiebbar';
import { KopierKnopf } from './KopierKnopf';
import { Textkasten } from './Textkasten';

/** Wandelt `Code`, **fett** und $Formeln$ um. Es wird nie HTML aus Daten eingesetzt. */
export function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\$[^$]+\$[.,:;!?)“]*)/).map((teil, i) => {
    if (teil.length > 2 && teil.startsWith('`')) return <code key={i}>{teil.slice(1, -1)}</code>;
    if (teil.length > 4 && teil.startsWith('**')) return <strong key={i}>{teil.slice(2, -2)}</strong>;
    if (teil.length > 2 && teil.startsWith('$')) {
      // Satzzeichen bleiben an der Formel und rutschen nicht allein in die nächste Zeile.
      const ende = teil.lastIndexOf('$');
      return <FormelImSatz key={i} formel={teil.slice(1, ende)} danach={teil.slice(ende + 1)} />;
    }
    return teil;
  });
}

function EinBlock({ block }: { block: Block }) {
  switch (block.art) {
    case 'text':
      return <p>{inline(block.text)}</p>;
    case 'liste':
      return (
        <ul>
          {block.punkte.map((p) => (
            <li key={p}>{inline(p)}</li>
          ))}
        </ul>
      );
    case 'formel':
      return <pre className="formel">{block.text}</pre>;
    case 'mathe':
      return (
        <Schiebbar className="formel gesetzt" name="Formel">
          <Formel formel={block.formel} block />
        </Schiebbar>
      );
    case 'code':
      return (
        <div className="code">
          <KopierKnopf text={block.text} was="Code" />
          <Textkasten name="Quellcode">{block.text}</Textkasten>
        </div>
      );
    case 'bild':
      return <Schaubild bild={block} />;
    case 'klappe':
      return (
        <details className="klappe">
          <summary>{block.titel}</summary>
          <Bloecke bloecke={block.bloecke} />
        </details>
      );
    case 'tabelle':
      return (
        <Schiebbar className="tabelle" name={`Tabelle: ${block.kopf.join(', ')}`}>
          <table>
            <thead>
              <tr>
                {/* Eine Spalte ohne Überschrift bekommt kein th, das wäre ein leerer Name. */}
                {block.kopf.map((k) =>
                  k === '' ? (
                    <td key={k} />
                  ) : (
                    <th key={k} scope="col">
                      {k.replaceAll('`', '')}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {block.zeilen.map((zeile, i) => (
                <tr key={i}>
                  {zeile.map((zelle, j) => (
                    <td key={j}>{zelle}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Schiebbar>
      );
  }
}

export function Bloecke({ bloecke }: { bloecke: Block[] }) {
  return bloecke.map((block, i) => <EinBlock key={i} block={block} />);
}
