import type { OrakelBefehl } from '../aufgaben/typen';
import type { OrakelOrt } from './orakel.worker';

/** Vollständiges Programm, das den lokalen Server aus `npm run orakel` befragt. */
export const javaBeispiel = (ort: OrakelOrt, b: OrakelBefehl<unknown>) => `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Loesung {
    static final HttpClient CLIENT = HttpClient.newHttpClient();
    static final String ORAKEL = "http://127.0.0.1:4100/${ort.aufgabe}/${ort.stufe}/${ort.seed}/";

    static String frage(String befehl, String eingabe) throws Exception {
        HttpRequest anfrage = HttpRequest.newBuilder(URI.create(ORAKEL + befehl))
                .POST(HttpRequest.BodyPublishers.ofString(eingabe))
                .build();
        return CLIENT.send(anfrage, HttpResponse.BodyHandlers.ofString()).body();
    }

    public static void main(String[] args) throws Exception {
        System.out.println(frage("${b.name}", "${b.beispiel}"));
    }
}`;
