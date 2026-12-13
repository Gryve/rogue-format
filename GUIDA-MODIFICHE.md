# Guida: come modificare il sito Rogue Format

Questo documento spiega come aggiornare testi e immagini del sito **senza toccare
il codice**, usando solo il browser. È pensato per chi non ha mai usato GitHub:
se sai usare Google Documenti, sai fare anche questo.

Non serve installare nulla. Non serve sapere programmare.

---

## 1. Cosa ti serve

- Un **account GitHub** (gratuito, si crea su <https://github.com>).
- Il permesso di scrittura sulla repository: il responsabile del sito deve
  aggiungerti come **collaboratore**. Se non vedi l'icona della matita quando apri
  un file, il permesso non è ancora attivo: chiedilo a lui.
- Un browser aggiornato (Chrome, Edge, Firefox, Safari).

---

## 2. Il sito e la repository

| | |
| --- | --- |
| Sito online | <https://gryve.github.io/rogue-format/> |
| Repository | <https://github.com/Gryve/rogue-format> |

La **repository** è la cartella condivisa dove vivono i file del sito.
Il **sito** è quello che vedono i visitatori: si aggiorna da solo quando le
modifiche vengono pubblicate.

---

## 3. Come funziona la pubblicazione

La branch principale si chiama `main` ed è **protetta**: nessuno può scriverci
direttamente, nemmeno il responsabile.

Ogni modifica segue sempre lo stesso percorso:

```
modifica → salvataggio su una branch separata → Pull Request → merge → sito online
```

In pratica: tu prepari la modifica, GitHub la mette da parte in una "proposta"
(la **Pull Request**), e solo quando quella proposta viene **mergiata** arriva
sul sito.

> **Regola importante:** non fare mai tu il merge. Apri la Pull Request e fermati.
> Il merge lo fa il responsabile, che così autorizza la pubblicazione.

## 4. I file che ti servono

Nella repository trovi diverse cartelle. Te ne interessano solo due:

| File | A cosa serve |
| --- | --- |
| `text.json` | **Tutti i testi del sito, in italiano.** Ogni frase che leggi online viene da qui. |
| `text.en.json` | **Gli stessi testi in inglese.** Stesse etichette, testi tradotti. |
| `asset/optimized/` | **Le immagini che il sito mostra.** Sono queste che si sostituiscono. |

Il resto (`index.html`, `css/`, `js/`, `tools/`) è il motore del sito: non aprirlo,
non serve per aggiornare i contenuti.

Attenzione: i file `asset/banned.jpeg` e `asset/flood.jpeg`
sono solo le immagini di partenza. **Il sito non le usa**: sostituirle non cambia
niente. Per le immagini guarda il capitolo 8.

## 5. Modificare un testo

1. Apri <https://github.com/Gryve/rogue-format> e clicca su **`text.json`**.
2. In alto a destra del file clicca sull'icona della **matita** ("Edit this file").
3. Cerca la frase da cambiare con `Ctrl`+`F` (`Cmd`+`F` su Mac) e riscrivila.
   Cambia solo il testo **tra le virgolette**.
4. Clicca il bottone verde **"Commit changes..."**.
5. Nella finestra che si apre:
   - scrivi un messaggio breve (es. "aggiornato orario del giovedì");
   - scegli **"Create a new branch for this commit and start a pull request"**;
   - clicca **"Propose changes"**.
6. Si apre la pagina della Pull Request: clicca **"Create pull request"** e fermati.
   Il merge lo farà il responsabile.

Quando la Pull Request viene mergiata, la modifica va online in **1-5 minuti**.

## 6. Le tre regole del JSON

`text.json` ha una grammatica precisa. Se la rompi, il sito smette di mostrare i testi
e compare il messaggio "Testi non caricati".

1. **Non cancellare virgolette `"`, graffe `{ }`, parentesi quadre `[ ]` e virgole.**
   Cambia solo ciò che sta tra le virgolette.
2. **Niente virgola dopo l'ultimo elemento** di una lista. Sbagliato:

   ```json
   "note": "Orari e sedi sono quelli pubblicati dai negozi.",
   }
   ```

   Giusto:

   ```json
   "note": "Orari e sedi sono quelli pubblicati dai negozi."
   }
   ```

3. **Non rinominare le etichette** (`"title":`, `"when":`, `"url":`…).
   Sono i nomi che il sito usa per riconoscere i contenuti.

Trucco: mentre modifichi, premi il tasto **`.`** (punto) sulla tastiera. Si apre
un editor con i colori della sintassi, che evidenzia subito virgole e parentesi
sbagliate. Per uscire ricarica la pagina.

## 7. Esempi pronti

### Cambiare un appuntamento in "Dove giocare"

Cerca `"doveGiocare"` e modifica i valori:

```json
{
  "when": "Domenica alle 16",
  "place": "Wildfire Store",
  "city": "Roma",
  "url": "https://www.wildfirestore.it"
}
```

- `when` = giorno e ora (la riga rossa)
- `place` = nome del negozio
- `city` = città (se la togli, la riga sparisce)
- `url` = indirizzo del negozio, **senza** le parti tipo `?utm_source=...&gclid=...`
  (sono solo tracciamenti pubblicitari)

### Aggiungere un appuntamento

Copia un blocco intero e incollalo dopo l'ultimo. La voce che precede la nuova deve
chiudere con `},`, l'ultima con `}`.

```json
  {
    "when": "Sabato alle 18",
    "place": "Nome negozio",
    "city": "Città",
    "url": "https://www.esempio.it"
  }
```

### Cambiare una regola

Cerca `"clauses"`. Ogni clausola ha `title` (nome grande), `tag` (riga rossa) e
`body` (testo). Il campo `id` serve solo come nome interno: **non cambiarlo**.

### Cambiare una didascalia dei fogli banditi

Cerca `"banned"` e poi `"caption"`: è il testo sotto l'immagine del foglio.

### Cambiare o aggiungere una carta del "Muro della vergogna"

Cerca `"muro"`. Ogni carta ha:

- `name`: il titolo sopra la carta;
- `tag`: l'etichetta (es. "Carta n. 01");
- `caption`: il testo sotto la carta;
- `alt`: la descrizione per chi usa uno screen reader;
- `key`: il nome dei file immagine (capitolo 8). **Non cambiarlo** da solo:
  deve corrispondere ai nomi dei file.

Per aggiungere un'altra carta copia un blocco intero dentro `"cards"`, metti la
virgola dopo il blocco precedente e cambia `key`, `name`, `tag`, `caption`, `alt`.
Poi carica le quattro immagini con lo stesso `key` (capitolo 8).

## 8. Sostituire un'immagine

Il sito usa le immagini già ottimizzate nella cartella **`asset/optimized/`**, con nomi
precisi, e i due SVG del logo nella cartella **`asset/logo/`**.

| Se vuoi cambiare... | File da sostituire |
| --- | --- |
| Foglio "Bandite" | `asset/optimized/banned-640.webp`, `banned-1200.webp`, `banned-640.jpg`, `banned-1200.jpg` |
| Foglio "Floodgate" | `asset/optimized/flood-640.webp`, `flood-1200.webp`, `flood-640.jpg`, `flood-1200.jpg` |
| Carta del "Muro della vergogna" | `asset/optimized/wallofshame-480.webp`, `wallofshame-832.webp`, `wallofshame-480.jpg`, `wallofshame-832.jpg` |
| Logo (hero, menu, footer) | `asset/logo/rogue-lockup.svg` (hero) e `asset/logo/rogue-mark.svg` (menu e footer) |
| Logo su fondo chiaro | `asset/logo/rogue-lockup-onlight.svg` e `asset/logo/rogue-mark-onlight.svg` |
| Icona della scheda | `asset/optimized/favicon.svg`, `favicon-32.png`, `favicon-48.png`, `apple-touch-icon.png` |
| Immagine delle anteprime social | `asset/optimized/og-cover.jpg` (1200 × 630) |

Il logo è in **SVG**, quindi si ingrandisce senza perdere qualità: `rogue-lockup.svg`
è la versione completa (emblema + scritta) usata nell'hero, `rogue-mark.svg` è il solo
emblema per menu e footer. Le varianti `-onlight` hanno l'inchiostro scuro e servono
sopra un fondo chiaro (stampa, fogli): per usarle basta cambiare il percorso nell'`src`
dell'immagine.

Il numero è la larghezza: **640** è l'anteprima nella lista, **1200** è la versione
grande che si apre cliccando "Ingrandisci il foglio". Per le carte del Muro i numeri
sono **480** (anteprima) e **832** (versione ingrandita).

### Passi

1. Prepara l'immagine nuova (va bene un JPEG qualsiasi).
2. Entra in **`asset/optimized/`**.
3. Apri il file vecchio e clicca sull'icona del **Cestino** per eliminarlo.
4. Clicca **"Add file" → "Upload files"** e trascina il file nuovo.
5. Clicca **"Commit changes"**, scegli **"Create a new branch and start a pull request"**
   e apri la Pull Request.

**Sostituisci tutti e quattro i file.** Il sito dà la priorità ai `.webp`: se ne lasci
uno vecchio, continuerai a vedere l'immagine vecchia.

### Dimensioni e proporzioni

- file `640`: lato lungo circa 640 px
- file `1200`: lato lungo circa 1200 px
- formato JPEG o PNG

In `text.json`, ogni foglio ha `"width"` e `"height"`: sono le proporzioni originali.
Se la nuova immagine ha proporzioni molto diverse, aggiorna anche quei due numeri,
altrimenti risulta stirata.

## 9. La Pull Request, in pratica

Dopo il salvataggio GitHub ti porta sulla pagina della Pull Request. Lì trovi:

- **"Create pull request"** → crea la proposta (fallo sempre).
- **"Merge pull request"** → pubblica la modifica. **Non usarlo**: è compito del
  responsabile. Finché non approva, il pulsante resta disattivato.
- **"Close pull request"** → annulla la proposta senza pubblicare nulla.

La PR ha bisogno di **un'approvazione del responsabile**. Quando approva, il merge
si sblocca; a quel punto fermati comunque e lascia a lui l'ultimo click.

Nella descrizione scrivi in due righe cosa hai cambiato e perché: serve a chi deve
approvare.

Se dopo l'approvazione carichi altre modifiche sulla stessa PR, l'approvazione
decade e va richiesta di nuovo.

## 10. Vedere il risultato

Dopo il merge, apri <https://gryve.github.io/rogue-format/> e fai **`Ctrl`+`F5`**
(`Cmd`+`Shift`+`R` su Mac) per forzare il ricaricamento.

Se non vedi la modifica:

- aspetta 2-5 minuti: GitHub ha una cache che trattiene la versione precedente;
- controlla che la Pull Request sia stata **mergiata**, non solo aperta;
- controlla di aver modificato il file giusto.

## 11. Se qualcosa va storto

**Vuoi annullare una modifica non ancora mergiata:** apri la Pull Request e clicca
**"Close pull request"**. Non arriva nulla sul sito.

**Hai rotto `text.json` e il sito mostra "Testi non caricati":** torna sul file,
controlla virgole e parentesi, oppure correggi dalla Pull Request. Se la Pull Request
è già stata mergiata, chiedi al responsabile di fare **"Revert"**.

**Hai caricato l'immagine sbagliata:** rifai la procedura con quella giusta e apri
una nuova Pull Request.

Niente di tutto questo è irreversibile: GitHub tiene la storia di ogni modifica e si
può sempre tornare indietro.

## 12. La versione inglese

Il sito ha un selettore `IT | EN` in alto. L'italiano è in `text.json`, l'inglese
in **`text.en.json`**: due file separati, ma con le **stesse etichette**
(`"title"`, `"lead"`, `"when"`…) e la stessa struttura.

Per modificare l'inglese valgono esattamente le stesse regole del capitolo 6:
apri `text.en.json`, cambia solo il testo tra le virgolette, Commit → Pull Request.

Attenzione: **i due file non si aggiornano da soli**. Se correggi una frase in
italiano, la corrispondente frase inglese resta com'era finché non la modifichi
anche in `text.en.json` (e viceversa).

Cose da sapere:

- Le immagini (fogli banditi, carte del Muro, logo) sono **condivise** tra le due
  lingue: non vanno duplicate.
- Chi apre il sito per la prima volta lo vede in italiano; l'inglese si attiva dal
  selettore e la scelta viene ricordata dal browser.
- Il link `?lang=en` apre direttamente la versione inglese e si può condividere.
- Se `text.en.json` venisse rotto, il sito mostrerebbe l'italiano senza errori.

## 13. Cosa non si può fare solo col JSON

Con `text.json` puoi cambiare tutti i **contenuti**: frasi, titoli, didascalie,
appuntamenti, clausole, fogli banditi, link.

Non puoi invece:

- creare una sezione nuova (es. "Chi siamo");
- cambiare colori, caratteri o stile;
- aggiungere menu, gallerie o nuove funzioni.

Per queste cose serve modificare il codice (`index.html`, `css/style.css`,
`js/main.js`): parlane con il responsabile.

## Riepilogo

| Voglio... | Dove | Come |
| --- | --- | --- |
| Cambiare una frase | `text.json` | matita → modifica → Commit → Pull Request |
| Cambiare una frase inglese | `text.en.json` | stesso procedimento, stesse regole |
| Aggiungere un appuntamento | `text.json` → `doveGiocare.events` | copia un blocco, cambia i valori, attento alla virgola |
| Aggiungere una carta al Muro | `text.json` → `muro.cards` | copia un blocco e carica le immagini con lo stesso `key` |
| Cambiare un'immagine | `asset/optimized/` | elimina il vecchio → Upload del nuovo → Pull Request |
| Annullare | pagina della Pull Request | "Close pull request" |
| Pubblicare | pagina della Pull Request | lo fa il responsabile con "Merge" |

**In una frase:** modifica, salva su una branch, apri la Pull Request, fermati.
Al merge pensa il responsabile.

