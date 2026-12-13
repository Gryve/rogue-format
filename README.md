# Rogue Format — sito vetrina

Sito one-page di presentazione del **Rogue Format**, un formato alternativo di
Yu-Gi-Oh! con power level più basso e senza le carte e le strategie più tossiche.

HTML, CSS e JavaScript vanilla: nessun build step, nessun framework, nessuna
dipendenza da server. Funziona così com'è su GitHub Pages.

Per cambiare testi e immagini senza toccare il codice, c'è la
[guida alle modifiche](GUIDA-MODIFICHE.md).

## Struttura

```
index.html            struttura della pagina (nessun testo "cablato")
css/style.css         design system, responsive, animazioni
js/main.js            legge il file dei testi e monta il DOM
text.json             ⬅ TUTTI i testi del sito (italiano)
text.en.json          gli stessi testi in inglese
asset/                immagini originali
asset/logo/           logo vettoriale (SVG, varianti per fondo scuro e chiaro)
asset/optimized/      immagini WebP + JPEG ottimizzate, favicon, og:image
tools/serve.mjs       server statico per l'anteprima locale (non serve online)
```

## Anteprima locale

Il sito legge i testi con `fetch("text.json")` o `fetch("text.en.json")`, quindi va aperto **da un server
locale**: aprendo `index.html` con doppio clic (protocollo `file://`) il browser
blocca la lettura del file e compare il messaggio di errore.

Con Node.js (già installato):

```powershell
node tools/serve.mjs
```

Poi apri <http://localhost:8080>. La porta si cambia con `PORT=3000 node tools/serve.mjs`.

In alternativa, se usi VS Code basta l'estensione *Live Server*, oppure:

```powershell
python -m http.server 8080
```

## Modificare i testi

Tutto ciò che si legge sulla pagina vive in `text.json`, organizzato per sezioni:

| Chiave | Cosa contiene |
| --- | --- |
| `meta` | lingua, `<title>`, descrizione, Open Graph |
| `nav` | nome del brand, voci del menu, CTA |
| `hero` | kicker, titolo, sottotitolo, pulsanti, testo alternativo del logo |
| `scopri` | titolo, lead, paragrafi, i tre punti "Cosa cambia" |
| `regole` | titolo, lead ed elenco `clauses` (titolo, etichetta, testo) |
| `banned` | titolo, lead ed elenco `cards` (i due fogli con le immagini) |
| `doveGiocare` | titolo, lead, elenco `events` (giorno e ora, negozio, città, link) ed etichetta del link |
| `muro` | titolo, lead, paragrafi ed elenco `cards` (le carte custom del muro della vergogna) |
| `footer` | claim, disclaimer, "Torna su" |
| `ui` | link "vai al contenuto", etichette del menu mobile e del selettore lingua |

Dopo una modifica basta ricaricare la pagina: non c'è nulla da ricompilare.

## Versione inglese

Il sito esiste in italiano e in inglese, con lo stesso markup e le stesse immagini:

- `text.json` → italiano (lingua predefinita)
- `text.en.json` → inglese, **con le stesse chiavi** del file italiano

Il selettore `IT | EN` nella navbar in alto salva la scelta nel browser
(`localStorage`) e riscrive l'URL in `?lang=en`: il link si può condividere e
riaprire direttamente in inglese. La prima visita è sempre in italiano.
Se `text.en.json` manca o non si carica, il sito ricade automaticamente
sull'italiano invece di svuotarsi.

Il cambio lingua avviene senza ricaricare la pagina: i testi vengono rimontati
in place, quindi non si perde la posizione di scorrimento.

Le immagini dei fogli banditi sono referenziate per `key` (`banned`, `flood`):
il JS cerca i file corrispondenti in `asset/optimized/<key>-640|1200.webp|jpg`.
Le carte del Muro (`muro.cards`) usano lo stesso schema ma con i suffissi
`-480` e `-832`. Se aggiungi una carta o un foglio nuovo, generala con la stessa
nomenclatura e indicane `key`, più `width` e `height` originali (servono a
evitare salti di layout).

## Deploy su GitHub Pages

1. Crea il repository e carica tutti i file (mantenendo le cartelle `asset/`,
   `css/`, `js/`, `tools/`).
2. **Settings → Pages → Build and deployment → Deploy from a branch**,
   branch `main`, cartella `/ (root)`, poi **Save**.
3. Attendi un minuto: il sito sarà su `https://<utente>.github.io/<repo>/`.

Tutti i percorsi sono relativi, quindi funziona sia dal dominio principale sia
da una sottocartella. Il file `.nojekyll` evita che GitHub esegua Jekyll.

Non servono Actions, né un piano a pagamento: con ~500 visite al mese il sito
sta ampiamente dentro i limiti di GitHub Pages (le immagini ottimizzate pesano
poco più di 300 KB per visita).

La versione inglese non cambia nulla lato hosting: aggiunge solo un file JSON da
~6 KB, caricato esclusivamente quando si sceglie l'inglese. I tag `hreflang` in
`index.html` usano URL assoluti e vanno aggiornati se il sito cambia dominio.
Con una sola pagina la SEO inglese resta più debole di quella italiana: per un
URL dedicato si potrà aggiungere in futuro una cartella `/en/` che riusa gli
stessi file.

## Accessibilità e prestazioni

- Navigazione da tastiera, focus visibile, skip link, `aria-current` sul menu,
  menu mobile chiuso con Esc.
- Il selettore lingua `IT | EN` usa veri `<button>` con `aria-pressed` e nomi
  estesi per gli screen reader; a ogni cambio si aggiorna anche `<html lang>`.
- Le due liste bandite si aprono in un `<dialog>` nativo: Esc per chiudere,
  frecce per cambiare foglio, focus riportato al pulsante di origine.
- Animazioni d'ingresso disattivate con `prefers-reduced-motion: reduce`.
- Immagini in WebP con fallback JPEG, `srcset`/`sizes`, `width`/`height`
  dichiarati e `loading="lazy"` su tutto tranne il logo.
- Il logo è in SVG (`asset/logo/`), con variante per fondo scuro e per fondo
  chiaro: resta nitido a ogni dimensione e pesa una frazione delle vecchie
  immagini raster. L'anteprima social è `asset/optimized/og-cover.jpg`.
- Caratteri da Google Fonts con `preconnect` e fallback di sistema.

## Unica eccezione alla regola "tutti i testi in text.json"

Il messaggio che mostra cosa fare quando `text.json` non si carica (e il
`<noscript>`) è scritto direttamente in `index.html`: dovrebbe proprio
funzionare quando il file dei testi non è raggiungibile, quindi non può
dipendere da esso.