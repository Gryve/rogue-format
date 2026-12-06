# Guida: modificare il sito direttamente da GitHub

Questa guida spiega come cambiare testi e immagini del sito **senza toccare il codice**,
usando solo il browser. È scritta presupponendo zero esperienza.

Seguila alla lettera la prima volta: se qualcosa non torna, torna all'ultimo capitolo
("Se ho combinato un guaio").

---

## 1. Dove vive il sito

Il sito è pubblicato su GitHub Pages, all'indirizzo:

```
https://<TUO-UTENTE>.github.io/<NOME-REPO>/
```

Sostituisci `<TUO-UTENTE>` con il tuo nome utente GitHub e `<NOME-REPO>` con il nome
del repository. Se non lo sai, apri il repository su GitHub e guarda la barra in alto:
`github.com/<TUO-UTENTE>/<NOME-REPO>`.

Ogni volta che modifichi un file e lo salvi, il sito si aggiorna da solo.
Non serve nessun programma: GitHub è il posto dove lavori.

---

## 2. I file che ti servono

Entrando nel repository vedi queste cartelle e file. Ti interessano solo due cose:

| File | A cosa serve |
| --- | --- |
| `text.json` | **Tutti i testi del sito.** È qui che cambi qualsiasi frase. |
| `asset/optimized/` | **Le immagini che il sito mostra.** Sono quelle che sostituisci. |

Il resto (`index.html`, `css/`, `js/`, `tools/`, `README.md`) è il motore del sito
e la sua documentazione: **non serve aprirlo**, a meno che tu non voglia cambiare
la struttura della pagina.

E il file `asset/banned.jpeg`, `asset/flood.jpeg`, `asset/logoformato.jpeg`?
Sono solo le fotocopie di partenza. **Il sito non le mostra**: se le sostituisci,
sul sito non cambia nulla. Più avanti ti spiego quali file usare davvero.

---

## 3. Modificare un testo (5 passaggi)

> Da quando `main` è protetta, le modifiche non si salvano più direttamente sul sito:
> passano da una **Pull Request** che devi approvare tu. Sono due click in più, ma
> niente può finire online senza il tuo ok.

1. Apri il repository su GitHub e clicca su **`text.json`**.
   (Devi essere loggato con l'account possessore del repository: se non vedi la matita,
   non hai i permessi per modificare.)
2. In alto a destra del file clicca sull'icona della **matita** ("Edit this file").
3. Ora puoi scrivere nel file come in un documento. Cerca la frase che vuoi cambiare
   con `Ctrl`+`F` (o `Cmd`+`F` su Mac) e riscrivila.
4. Clicca il bottone verde **"Commit changes..."** in alto.
5. Nella finestra che si apre:
   - scrivi un messaggio (per esempio "aggiornato orario");
   - scegli **"Create a new branch for this commit and start a pull request"**
     (la voce "Commit directly to the `main` branch" è disattivata: è la protezione);
   - lascia il nome di branch che propone GitHub e clicca **"Propose changes"**.
6. Si apre la pagina della Pull Request: clicca **"Create pull request"**, poi
   **"Merge pull request"** e infine **"Confirm merge"**.

Solo dopo il merge la modifica va online. Di solito ci vogliono **da 1 a 5 minuti** prima che si veda.

### Le tre regole d'oro del JSON

Il file `text.json` ha una sua grammatica. Se la rompi, il sito smette di mostrare i testi.

1. **Non cancellare le virgolette, le graffe `{ }`, le parentesi quadre `[ ]` né le virgole**
   che già ci sono. Cambia solo quello che sta *tra* le virgolette.
2. **Non aggiungere una virgola dopo l'ultimo elemento** di una lista. Ecco un errore tipico:

   ```json
   "note": "Orari e sedi sono quelli pubblicati dai negozi.",   ← virgola di troppo
   }
   ```

   Ecco la forma giusta:

   ```json
   "note": "Orari e sedi sono quelli pubblicati dai negozi."
   }
   ```

3. **Non toccare le parti con due punti a sinistra** tipo `"title":`, `"when":`, `"url":`.
   Quei nomi sono "etichette" che il sito usa per riconoscere i contenuti: se le cancelli,
   il testo corrispondente sparisce dalla pagina.

Se hai paura di sbagliare: prima di salvare, confronta la tua modifica con quella di prima.
Se sei sicuro di non aver toccato nessuna virgola o parentesi, stai bene.

---

## 4. Esempi pronti

### Cambiare un appuntamento in "Dove giocare"

Apri `text.json`, cerca `"doveGiocare"` e modifica i valori:

```json
"events": [
  {
    "when": "Domenica alle 16",
    "place": "Wildfire Store",
    "city": "Roma",
    "url": "https://www.wildfirestore.it"
  },
  {
    "when": "Giovedì alle 20",
    "place": "Il Covo del Nerd",
    "city": "Roma",
    "url": "https://www.ilcovodelnerd.com/il-covo-del-nerd-roma/"
  }
]
```

- `when` è il giorno e l'ora che si vedono in rosso.
- `place` è il nome del negozio.
- `city` è la città (se la togli, sparisce la riga).
- `url` è il link: incolla l'indirizzo del negozio **senza** le parti tipo
  `?utm_source=...&gclid=...`, sono solo codice per le pubblicità.

### Aggiungere un terzo appuntamento

Copia un blocco intero, incollalo dopo l'ultimo e cambiaci i valori.
Attenzione alla virgola: va messo **alla fine del blocco precedente**, non dopo l'ultimo.

```json
  {
    "when": "Sabato alle 18",
    "place": "Nome negozio",
    "city": "Città",
    "url": "https://www.esempio.it"
  }
```

Quindi la voce che precede la nuova deve chiudere con `},` (virgola compresa),
mentre l'ultima chiude solo con `}`:

```json
  {
    "when": "Giovedì alle 20",
    "place": "Il Covo del Nerd",
    "city": "Roma",
    "url": "https://www.ilcovodelnerd.com/il-covo-del-nerd-roma/"
  },        ← qui la virgola
  {
    "when": "Sabato alle 18",
    ...
  }         ← e qui NO
```

### Cambiare una regola in "Le regole"

Cerca `"clauses"`. Ogni clausola ha:

- `title`: il nome grande (es. "Regalo sgradito")
- `tag`: la riga piccola rossa sotto il titolo
- `body`: il testo della regola

Il campo `id` (es. `"clausola-ftk"`) serve solo per dare un nome alla clausola:
**non modificarlo**.

### Cambiare una didascalia dei fogli banditi

Cerca `"banned"` e poi `"caption"`: è il testo che sta sotto l'immagine del foglio.

---

## 5. Sostituire un'immagine

Qui c'è l'unico vero trabocchetto del sito.

Le immagini che vedi online **non sono** quelle in `asset/`. Sono le versioni già
ottimizzate nella cartella **`asset/optimized/`**, con nomi precisi.

| Se vuoi cambiare... | Sostituisci questi file in `asset/optimized/` |
| --- | --- |
| Il foglio "Bandite" | `banned-640.webp`, `banned-1200.webp`, `banned-640.jpg`, `banned-1200.jpg` |
| Il foglio "Floodgate" | `flood-640.webp`, `flood-1200.webp`, `flood-640.jpg`, `flood-1200.jpg` |
| Il logo (hero, menu, footer) | `logo-640.webp`, `logo-1200.webp`, `logo-640.jpg`, `logo-1200.jpg` |
| L'icona della scheda | `favicon.png` e `apple-touch-icon.jpg` |

Il numero (`640` o `1200`) è la larghezza in pixel: 640 è l'anteprima nella lista,
1200 è la versione grande che si apre quando clicchi "Ingrandisci il foglio".

### Come si fa, passo passo

1. Prepara la nuova immagine (va bene anche un JPEG qualsiasi: esportala da Canva,
   da Photoshop o fotila e basta).
2. Nel repository entra in **`asset/optimized/`**.
3. Apri il file vecchio che vuoi cambiare e clicca sull'icona del **Cestino**
   per eliminarlo, poi scrivi un messaggio e conferma.
4. Torna nella cartella `asset/optimized/`, clicca **"Add file" → "Upload files"**
   e trascina il file nuovo.
5. Clicca **"Commit changes"** e, come per i testi, scegli **"Create a new branch
   and start a pull request"**: poi crea la Pull Request e fai **"Merge pull request"**.

**Importante: sostituisci tutti e quattro i file.** Il sito dà la priorità alle versioni
`.webp`: se ne lasci anche solo una vecchia, vedrai ancora l'immagine vecchia.

Se preferisci evitare i due passaggi, puoi anche trascinare direttamente il file nuovo
nella lista dei file: se esiste già con lo stesso nome viene sostituito.

### Quanto deve essere grande?

- I file da **640**: lato lungo circa 640 pixel.
- I file da **1200**: lato lungo circa 1200 pixel.
- Formato **JPEG** o **PNG**, non serve nient'altro.

Il sito converte automaticamente le immagini in `.webp`? **No**: quelle sono già pronte
nel repository e pesano molto meno. Se carichi solo dei `.jpg` (avendo eliminato i
`.webp` corrispondenti, come spiegato sopra) il sito le usa lo stesso e tutto funziona,
solo che l'immagine pesa un po' di più. Per il massimo dell'ottimizzazione chiedi a chi
sviluppa di rigenerare anche i `.webp`.

### Attenzione alle proporzioni

In `text.json`, dentro ogni foglio bandito, ci sono due numeri:

```json
"width": 1233,
"height": 872,
```

Servono perché la pagina non "salti" mentre l'immagine carica. Se metti un'immagine
con proporzioni diverse (per esempio molto più larga), aggiorna anche quei due numeri,
altrimenti l'immagine risulta stirata.

---

## 6. Vedere il risultato

Apri l'indirizzo del sito e fai **`Ctrl`+`F5`** (o `Cmd`+`Shift`+`R` su Mac) per
forzare il ricaricamento.

Se non vedi ancora la modifica:

- aspetta 2-5 minuti: GitHub ha una "cache" che a volte trattiene la versione vecchia;
- controlla di aver salvato il file **e** di aver fatto il merge della Pull Request
  (la matita da sola non basta, e nemmeno il "Commit changes");
- controlla di essere sul branch giusto (**main**), in alto a sinistra nel repository.

---

## 7. Se ho combinato un guaio

Niente panico: GitHub tiene la memoria di tutto.

**Per annullare una modifica sola:** apri il file, clicca sulla matita, rimetti il testo
vecchio e salva di nuovo.

**Per tornare esattamente a com'era prima:**

1. Nel repository clicca su **Commits** (la voce in alto con il numero e la storia
   delle modifiche, tipo "12 commits").
2. Trova il commit della modifica che ti dà problemi e cliccaci sopra.
3. In alto a destra del commit clicca **"Revert"**.

GitHub prepara una modifica che annulla quella sbagliata e ti chiede di aprirne una
Pull Request: creala e fai il merge, e il sito torna come prima.

**Se il sito mostra "Testi non caricati":** significa che `text.json` ha un errore di
grammatica (di solito una virgola o una parentesi di troppo). Torna al capitolo prima
e controlla le virgole, oppure usa "Revert" sul tuo ultimo commit.

---

## 8. Un trucchetto per non sbagliare col JSON

Mentre modifichi un file su GitHub, premi il tasto **`.`** (punto) sulla tastiera:
si apre l'editor di VS Code direttamente nel browser, con i colori della sintassi.
Se una virgola o una parentesi sono di troppo, il colore te lo fa capire subito.
Per chiudere basta ricaricare la pagina del repository.

---

## 9. Cosa NON si può fare solo col JSON

Il JSON copre tutti i **contenuti**. Non copre la **struttura** della pagina.

Quindi sì, con `text.json` da solo puoi:

- cambiare qualsiasi frase, titolo o didascalia;
- aggiungere, togliere o riordinare appuntamenti, clausole e fogli banditi;
- cambiare i link.

Invece no, serve qualcuno che tocchi il codice se vuoi:

- creare una sezione nuova (per esempio "Chi siamo" o "Il regolamento completo");
- cambiare i colori, i caratteri o lo stile;
- aggiungere un menù a tendina o una galleria di immagini.

In quei casi basta chiedere: il codice è tutto in `index.html`, `css/style.css` e `js/main.js`,
ed è commentato.

---

## Riepilogo lampo

| Voglio... | File | Come |
| --- | --- | --- |
| Cambiare una frase | `text.json` | matita → modifica → Commit changes → Pull Request → Merge |
| Aggiungere un appuntamento | `text.json` → `doveGiocare.events` | copia un blocco, cambialo, controlla la virgola, poi Pull Request |
| Cambiare un'immagine | `asset/optimized/` | Cestino sul vecchio → Upload files del nuovo → Pull Request |
| Vedere il risultato | indirizzo del sito | `Ctrl`+`F5`, aspetta qualche minuto |
| Annullare | lista dei commits | "Revert" |