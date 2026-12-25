import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HexFormat;
import javax.crypto.spec.SecretKeySpec;

/**
 * Ruft den Java-Code der Aufgaben auf, ohne ihn zu ändern. Jede Zeile der Eingabe
 * ist ein Befehl mit Tabulatoren dazwischen, jede Zeile der Ausgabe eine Antwort:
 *
 *   neu       Klasse  Werte...           legt ein Objekt an
 *   statisch  Klasse  Methode  Werte...  ruft eine statische Methode auf
 *   ruf       Methode Werte...           ruft eine Methode des Objekts auf
 *   feld      Name    Methode  Werte...  ruft eine Methode an einem Feld auf
 *   fuellen   Name    Wert               kopiert Bytes in ein Feld
 */
public class Pruefstand {
    private static Object objekt;

    public static void main(String[] args) throws Exception {
        BufferedReader ein = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        PrintStream aus = new PrintStream(System.out, true, StandardCharsets.UTF_8);
        for (String zeile; (zeile = ein.readLine()) != null; ) {
            String antwort;
            try {
                antwort = alsText(ausfuehren(zeile.split("\t", -1)));
            } catch (InvocationTargetException e) {
                antwort = "Fehler " + e.getCause().getClass().getSimpleName();
            }
            // Zeilenumbrüche würden die Zuordnung von Frage und Antwort zerstören.
            aus.println(antwort.replace("\n", "\\n").replace("\r", "\\r"));
        }
    }

    private static Object ausfuehren(String[] t) throws Exception {
        switch (t[0]) {
            case "neu": {
                Object[] werte = werte(t, 2);
                for (Constructor<?> k : Class.forName(t[1]).getDeclaredConstructors()) {
                    if (!passt(k.getParameterTypes(), werte)) continue;
                    if (!Modifier.isPublic(k.getModifiers())) k.setAccessible(true);
                    objekt = k.newInstance(werte);
                    return "ok";
                }
                throw new IllegalArgumentException("Kein Konstruktor: " + String.join(" ", t));
            }
            case "statisch":
                return aufrufen(Class.forName(t[1]), null, t[2], werte(t, 3));
            case "ruf":
                return aufrufen(objekt.getClass(), objekt, t[1], werte(t, 2));
            case "feld": {
                Object wert = feld(t[1]);
                return aufrufen(wert.getClass(), wert, t[2], werte(t, 3));
            }
            case "fuellen": {
                byte[] neu = (byte[]) wert(t[2]);
                byte[] ziel = (byte[]) feld(t[1]);
                if (neu.length != ziel.length) throw new IllegalArgumentException("Falsche Länge");
                System.arraycopy(neu, 0, ziel, 0, neu.length);
                return "ok";
            }
            default:
                throw new IllegalArgumentException(t[0]);
        }
    }

    private static Object feld(String name) throws Exception {
        Field f = objekt.getClass().getDeclaredField(name);
        f.setAccessible(true);
        return f.get(objekt);
    }

    private static Object aufrufen(Class<?> klasse, Object ziel, String name, Object[] werte) throws Exception {
        for (Class<?> k = klasse; k != null; k = k.getSuperclass()) {
            for (Method m : k.getDeclaredMethods()) {
                if (!m.getName().equals(name) || !passt(m.getParameterTypes(), werte)) continue;
                if (Modifier.isStatic(m.getModifiers()) != (ziel == null)) continue;
                boolean oeffentlich = Modifier.isPublic(m.getModifiers()) && Modifier.isPublic(k.getModifiers());
                if (!oeffentlich) m.setAccessible(true);
                Object ergebnis = m.invoke(ziel, werte);
                if (ergebnis instanceof javax.crypto.Cipher || (ziel == null && ergebnis instanceof java.security.MessageDigest)) objekt = ergebnis;
                return ergebnis;
            }
        }
        throw new IllegalArgumentException("Keine Methode " + name + " in " + klasse);
    }

    private static boolean passt(Class<?>[] typen, Object[] werte) {
        if (typen.length != werte.length) return false;
        for (int i = 0; i < typen.length; i++) {
            Class<?> t = typen[i] == int.class ? Integer.class : typen[i] == long.class ? Long.class : typen[i];
            if (!t.isInstance(werte[i])) return false;
        }
        return true;
    }

    private static Object[] werte(String[] t, int ab) {
        return Arrays.stream(t, ab, t.length).map(Pruefstand::wert).toArray();
    }

    /** Werte tragen ihren Typ vor dem Doppelpunkt. */
    private static Object wert(String text) {
        int i = text.indexOf(':');
        String w = text.substring(i + 1);
        switch (text.substring(0, i)) {
            case "bytes": return HexFormat.of().parseHex(w);
            case "schluessel": return new SecretKeySpec(HexFormat.of().parseHex(w), "AES");
            case "zahl": return new BigInteger(w);
            case "int": return Integer.valueOf(w);
            case "long": return Long.valueOf(w);
            case "text": return w;
            case "bits": {
                boolean[] bits = new boolean[w.length()];
                for (int k = 0; k < bits.length; k++) bits[k] = w.charAt(k) == '1';
                return bits;
            }
            default: throw new IllegalArgumentException(text);
        }
    }

    private static String alsText(Object ergebnis) {
        return ergebnis instanceof byte[] b ? HexFormat.of().formatHex(b) : String.valueOf(ergebnis);
    }
}
