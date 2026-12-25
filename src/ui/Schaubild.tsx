import type { Bild } from '../aufgaben/typen';

const HOEHE = 30;

/** Pfeilspitze am letzten Punkt, gedreht in Richtung der letzten Strecke. */
function Pfeil({ punkte }: { punkte: [number, number][] }) {
  const [[x0, y0], [x, y]] = punkte.slice(-2);
  const winkel = (Math.atan2(y - y0, x - x0) * 180) / Math.PI;
  return (
    <>
      <polyline points={punkte.map((p) => p.join(',')).join(' ')} />
      <path className="spitze" d="M0 0L-8 -4.5V4.5z" transform={`translate(${x} ${y}) rotate(${winkel})`} />
    </>
  );
}

export function Schaubild({ bild }: { bild: Bild }) {
  return (
    <svg
      className="schaubild"
      role="img"
      aria-label={bild.beschreibung}
      viewBox={`0 0 ${bild.breite} ${bild.hoehe}`}
      style={{ maxWidth: bild.breite * 1.2 }}
    >
      {bild.linien?.map((l, i) => (
        <polyline key={i} points={l.map((p) => p.join(',')).join(' ')} />
      ))}
      {bild.kurven?.map((k, i) => (
        <polyline key={i} className={k.gestrichelt ? 'kurve gestrichelt' : 'kurve'} points={k.punkte.map((p) => p.join(',')).join(' ')} />
      ))}
      {bild.pfeile.map((p, i) => (
        <Pfeil key={i} punkte={p} />
      ))}
      {bild.kaesten.map(({ ort: [x, y], breite, text, betont }, i) => (
        <g key={i} className={betont ? 'betont' : undefined}>
          <rect x={x - breite / 2} y={y - HOEHE / 2} width={breite} height={HOEHE} rx="4" />
          <text x={x} y={y}>
            {text}
          </text>
        </g>
      ))}
      {bild.punkte?.map(({ ort: [x, y], betont }, i) => (
        <circle key={i} className={betont ? 'punkt betont' : 'punkt'} cx={x} cy={y} r={betont ? 6 : 4} />
      ))}
      {bild.texte?.map(({ ort: [x, y], text }, i) => (
        <text key={i} x={x} y={y}>
          {text}
        </text>
      ))}
      {bild.xor?.map(([x, y], i) => (
        <g key={i} className="xor">
          <circle cx={x} cy={y} r="10" />
          <path d={`M${x - 10} ${y}h20M${x} ${y - 10}v20`} />
        </g>
      ))}
    </svg>
  );
}
