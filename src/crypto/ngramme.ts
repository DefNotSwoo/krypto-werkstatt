import type { Zufall } from '../zufall/zufall';
import { ALPHABET } from './substitution';

/**
 * Allgemeiner deutscher Text, aus dem die Häufigkeit von Dreiergruppen gelernt
 * wird. Er handelt bewusst nicht von der Werkstatt, damit der Angriff die
 * Aufgabentexte nicht schon kennt.
 */
const LERNTEXT = `
Als der Zug am fruehen Abend endlich den Bahnhof erreichte, war es draussen schon dunkel geworden. Die Reisenden
nahmen ihre Taschen und gingen langsam ueber den nassen Platz in die Stadt. Niemand sprach viel, denn alle waren
muede von der langen Fahrt. Nur ein kleines Kind fragte seine Mutter immer wieder, wann es etwas zu essen gebe. Sie
laechelte und versprach ihm eine warme Suppe, sobald sie zu Hause seien.
In den Bergen beginnt der Winter oft frueher als im flachen Land. Schon im Oktober liegt dort der erste Schnee, und
die Bauern bringen ihre Tiere von den hohen Weiden zurueck ins Tal. Das ist jedes Jahr ein Fest fuer das ganze Dorf.
Die Kuehe tragen Blumen und Glocken, die Kinder laufen neben ihnen her, und auf dem Markt werden Brot, Kaese und
suesser Kuchen verkauft. Viele Besucher kommen von weit her, um sich das anzusehen.
Wer eine fremde Sprache lernen will, braucht vor allem Geduld. Am Anfang versteht man nur einzelne Woerter, spaeter
ganze Saetze, und irgendwann traeumt man sogar in der neuen Sprache. Es hilft sehr, jeden Tag ein wenig zu ueben,
statt einmal in der Woche mehrere Stunden. Auch Fehler gehoeren dazu. Man sollte keine Angst haben, etwas Falsches zu
sagen, denn meistens wird man trotzdem verstanden.
Die Wissenschaft hat gezeigt, dass der Mensch ungefaehr ein Drittel seines Lebens schlaeft. Warum das so wichtig ist,
wissen wir noch immer nicht genau. Sicher ist, dass sich der Koerper in der Nacht erholt und das Gehirn die Erlebnisse
des Tages ordnet. Wer zu wenig schlaeft, kann sich schlechter konzentrieren und wird leichter krank.
Unser Nachbar hatte einen grossen Garten, in dem alte Apfelbaeume standen. Im Herbst durften wir ihm bei der Ernte
helfen. Wir stiegen auf die Leitern, fuellten die Koerbe und trugen sie in den kuehlen Keller. Zum Dank bekamen wir
frischen Saft und so viele Aepfel, wie wir tragen konnten. Manchmal erzaehlte er uns dabei von seiner Jugend und von
den Jahren, die er auf einem Schiff verbracht hatte. Er kannte die Haefen der ganzen Welt, aber am schoensten fand er
es doch in seinem eigenen Garten.
Das Gesetz schreibt vor, dass jeder Buerger seine Meinung frei sagen darf. Dieses Recht ist nicht selbstverstaendlich,
denn in vielen Laendern werden Menschen bis heute dafuer verfolgt. Eine offene Gesellschaft lebt davon, dass man
miteinander streitet und am Ende einen Weg findet, mit dem moeglichst viele zufrieden sind. Dazu gehoert auch, dem
anderen zuzuhoeren und die eigene Ansicht zu pruefen.
Wenn das Wasser kocht, gibt man etwas Salz hinein und danach die Nudeln. Nach etwa zehn Minuten sind sie fertig. In der
Zwischenzeit schneidet man die Zwiebeln klein, braet sie in einer heissen Pfanne und gibt Tomaten, Pfeffer und ein paar
Kraeuter dazu. Das Ganze muss nun bei kleiner Hitze ziehen, bis die Sosse dick geworden ist.
Gestern hat mein Bruder angerufen und gesagt, dass er naechste Woche zu Besuch kommt. Er bleibt vom Freitag bis zum
Sonntag und moechte unbedingt das neue Museum am Fluss sehen. Ich habe ihm vorgeschlagen, dass wir danach zusammen
essen gehen. Vielleicht kommt auch unsere Schwester mit, wenn sie nicht arbeiten muss. Wir haben uns seit dem Sommer
nicht mehr gesehen, deshalb freue ich mich sehr darauf.
Vor vielen Jahren wohnte in einem kleinen Haus am Waldrand eine alte Frau, die von allen im Ort bewundert wurde. Sie
wusste, welche Pflanzen gegen Fieber helfen und welche Pilze man besser stehen laesst. Obwohl sie wenig besass, half
sie jedem, der an ihre Tuer klopfte. Zwischen den Buechern in ihrem Zimmer schlief meistens eine graue Katze.
Beim Einkaufen vergleichen viele Kunden zuerst die Preise. Billige Ware ist aber nicht immer die bessere Wahl, weil sie
oft frueher kaputtgeht und dann ersetzt werden muss. Wer etwas mehr bezahlt und seine Sachen pflegt, spart auf lange
Sicht Geld und vermeidet Abfall. Manche Geschaefte bieten inzwischen an, defekte Geraete zu reparieren.
Der Verkehr in den grossen Staedten nimmt jedes Jahr zu. Vor allem morgens und kurz vor dem Abend stehen die Autos
hintereinander, und die Luft wird schlecht. Einige Buergermeister wollen deshalb mehr Platz fuer Fahrraeder schaffen
und die Fahrpreise fuer Bus und Bahn senken. Ob das gelingt, haengt davon ab, wie viele Leute wirklich umsteigen.
Meine Grossmutter bewahrte ihre Briefe in einer bemalten Schachtel auf. Bei schlechtem Wetter durften wir sie oeffnen
und die verblichenen Zeilen vorlesen. Die Schrift war schwer zu entziffern, und das Papier fuehlte sich bruechig an.
Einmal fanden wir zwischen zwei Umschlaegen eine gepresste Blume und das Bild eines jungen Mannes, dessen Namen
niemand mehr wusste.
Voegel finden ihren Weg ueber Tausende von Kilometern, ohne jemals eine Karte zu benutzen. Forscher vermuten, dass sie
sich am Stand der Sonne, an den Sternen und am Magnetfeld der Erde orientieren. Kleine Sender, die man ihnen auf den
Ruecken klebt, verraten heute genau, wo sie den Winter verbringen und wann sie wieder aufbrechen.
Im Theater wurde es ploetzlich still. Der Vorhang hob sich, und auf der Buehne stand nur ein einziger Stuhl. Dann kam
ein Mann in einem viel zu grossen Mantel, setzte sich und begann zu pfeifen. Das Publikum wartete gespannt. Erst nach
einer Weile begriffen die Zuschauer, dass das Stueck laengst angefangen hatte, und einige begannen leise zu kichern.
Bevor man ein Haus baut, muss der Boden untersucht werden. Ist er zu weich, versinkt spaeter das Fundament und die
Waende bekommen Risse. Danach zeichnet ein Architekt die Plaene, und die Behoerde prueft, ob alle Vorschriften
eingehalten werden. Erst wenn die Genehmigung vorliegt, beginnen die Bagger mit ihrer Arbeit. Bis zum Einzug vergehen
meistens mehr als zwoelf Monate.
Der Arzt empfahl ihm, weniger Kaffee zu trinken und sich mehr zu bewegen. Also stand er nun jeden Morgen um halb sieben
auf, zog seine Turnschuhe an und lief eine Runde durch den Park. Am Anfang fiel ihm das schwer, doch nach ein paar
Wochen freute er sich sogar darauf. Er bemerkte, wie sich die Farben der Blaetter veraenderten, und gruesste bald
dieselben Gesichter, die ihm immer wieder begegneten.
Ein Computer versteht keine Begriffe, er verarbeitet nur Zahlen. Jeder Buchstabe, jedes Bild und jeder Ton wird in eine
Folge von Nullen und Einsen verwandelt. Dass wir damit schreiben, zeichnen und Musik hoeren koennen, verdanken wir
Programmen, die von vielen klugen Koepfen ueber Jahrzehnte verbessert wurden. Bequem ist das, aber man sollte wissen,
was im Verborgenen passiert.
Auf dem Dorfplatz versammelten sich am Sonnabend die Musiker. Sie packten ihre Trompeten, Pauken und Geigen aus,
stimmten kurz und spielten dann bis tief in die Nacht. Wer nicht tanzen wollte, sass auf den Baenken, trank kuehlen Wein
oder Apfelsaft und plauderte mit den Nachbarn. Selbst der strenge Polizist klopfte mit dem Fuss den Takt.
Im Fruehling pflanzen wir Bohnen, Erbsen, Kuerbis und Paprika. Die jungen Pflanzen brauchen viel Wasser und muessen vor
Schnecken bewahrt werden. Wenn die Erde trocken ist, giessen wir frueh am Morgen, bevor die Sonne zu stark brennt. Im
August koennen wir dann koerbeweise Gemuese verteilen, denn allein bekommen wir das niemals aufgegessen.
Vergiss bitte nicht, die Fenster zu schliessen und das Licht auszumachen, bevor du gehst. Den Schluessel kannst du wie
immer unter den Blumentopf legen. Falls der Briefbote ein Paket bringt, soll er es bei den Nachbarn abgeben. Ich bin am
Mittwoch gegen zwoelf wieder da und bringe frisches Gebaeck mit. Wir koennen dann in Ruhe besprechen, was wir im Sommer
vorhaben und ob wir wirklich so weit fahren wollen.`;

const N = 26;

/** Nummern 0 bis 25 aller Buchstaben, alles andere fällt weg. */
export function alsNummern(text: string): number[] {
  return Array.from(text.toUpperCase().replace(/[^A-Z]/g, ''), (z) => z.charCodeAt(0) - 65);
}

/**
 * Logarithmus der Wahrscheinlichkeit P(c | a, b): Wie oft folgt c auf ab?
 * Weil der Lerntext kurz ist, wird mit den Häufigkeiten kürzerer Gruppen
 * gemischt. So bekommt eine unbekannte Dreiergruppe nie die Wahrscheinlichkeit 0.
 */
function lerne(): Float64Array {
  const t = alsNummern(LERNTEXT);
  const [n1, n2, n3] = [N, N ** 2, N ** 3].map((groesse) => new Float64Array(groesse));
  for (let i = 0; i < t.length; i++) {
    n1[t[i]]++;
    if (i >= 1) n2[t[i - 1] * N + t[i]]++;
    if (i >= 2) n3[(t[i - 2] * N + t[i - 1]) * N + t[i]]++;
  }
  const log = new Float64Array(N ** 3);
  for (let ab = 0; ab < N * N; ab++) {
    const b = ab % N;
    for (let c = 0; c < N; c++) {
      const p1 = (n1[c] + 0.5) / (t.length + N / 2);
      const p2 = (n2[b * N + c] + 8 * p1) / (n1[b] + 8);
      const p3 = (n3[ab * N + c] + 8 * p2) / (n2[ab] + 8);
      log[ab * N + c] = Math.log(p3);
    }
  }
  return log;
}

let tabelle: Float64Array | null = null;
/** Erst beim ersten Gebrauch lernen, damit der Seitenstart nichts kostet. */
export const trigrammTabelle = () => (tabelle ??= lerne());

/** Wie deutsch klingt die Reihenfolge der Buchstaben? Näher an 0 ist besser. */
export function trigrammWert(nummern: ArrayLike<number>): number {
  const log = trigrammTabelle();
  let summe = 0;
  for (let i = 2; i < nummern.length; i++) {
    summe += log[(nummern[i - 2] * N + nummern[i - 1]) * N + nummern[i]];
  }
  return summe;
}

/**
 * Knackt eine Substitution durch Bergsteigen: Mit einem Schlüssel beginnen,
 * zwei Buchstaben tauschen und den Tausch behalten, wenn der Text deutscher
 * klingt. Neustarts helfen, wenn die Suche auf einem Nebengipfel endet.
 *
 * `bekannt` ordnet Geheimbuchstaben sichere Klarbuchstaben zu, zum Beispiel
 * aus einem bekannten Satz. Sie werden nie getauscht.
 */
export function substitutionKnacken(
  geheim: string,
  zufall: Zufall,
  { neustarts = 12, bekannt = {} }: { neustarts?: number; bekannt?: Record<string, string> } = {},
): string {
  const text = alsNummern(geheim);
  const log = trigrammTabelle();

  // Gleiche Dreiergruppen nur einmal bewerten, dafür mit ihrer Anzahl.
  const anzahl = new Map<number, number>();
  for (let i = 2; i < text.length; i++) {
    const gruppe = (text[i - 2] * N + text[i - 1]) * N + text[i];
    anzahl.set(gruppe, (anzahl.get(gruppe) ?? 0) + 1);
  }
  const gruppen = [...anzahl].map(([g, n]) => [Math.floor(g / (N * N)), Math.floor(g / N) % N, g % N, n]);
  const bewerte = (klar: number[]) => {
    let summe = 0;
    for (const [a, b, c, n] of gruppen) summe += n * log[(klar[a] * N + klar[b]) * N + klar[c]];
    return summe;
  };

  // Start: häufigster Geheimbuchstabe wird E, der zweithäufigste N, und so weiter.
  const haeufig = new Array<number>(N).fill(0);
  for (const b of text) haeufig[b]++;
  const rang = alsNummern('ENISRATDHULCGMOBWFKZPVJYXQ');
  const start = new Array<number>(N);
  [...haeufig.keys()].sort((a, b) => haeufig[b] - haeufig[a]).forEach((geheimZeichen, i) => {
    start[geheimZeichen] = rang[i];
  });

  const fest = new Set<number>();
  for (const [g, k] of Object.entries(bekannt)) {
    const [geheimNr, klarNr] = [ALPHABET.indexOf(g), ALPHABET.indexOf(k)];
    const tausch = start.indexOf(klarNr);
    [start[geheimNr], start[tausch]] = [start[tausch], start[geheimNr]];
    fest.add(geheimNr);
  }
  const frei = [...haeufig.keys()].filter((g) => !fest.has(g));

  let bester = { klar: start, wert: -Infinity };
  for (let runde = 0; runde < neustarts; runde++) {
    const klar = [...(runde === 0 ? start : bester.klar)];
    // Neustart: den bisher besten Schlüssel kräftig durchschütteln.
    for (let i = 0; runde > 0 && i < 8; i++) {
      const [x, y] = [zufall.wahl(frei), zufall.wahl(frei)];
      [klar[x], klar[y]] = [klar[y], klar[x]];
    }
    let wert = bewerte(klar);
    for (let besser = true; besser; ) {
      besser = false;
      for (const x of frei) {
        for (const y of frei) {
          if (y <= x || haeufig[x] + haeufig[y] === 0) continue;
          [klar[x], klar[y]] = [klar[y], klar[x]];
          const neu = bewerte(klar);
          if (neu > wert + 1e-9) {
            wert = neu;
            besser = true;
          } else {
            [klar[x], klar[y]] = [klar[y], klar[x]];
          }
        }
      }
    }
    if (wert > bester.wert) bester = { klar, wert };
  }

  // klar[g] ist der Klarbuchstabe zu g. Der Schlüssel ist die Umkehrung davon.
  const schluessel = new Array<string>(N);
  bester.klar.forEach((k, g) => (schluessel[k] = ALPHABET[g]));
  return schluessel.join('');
}

