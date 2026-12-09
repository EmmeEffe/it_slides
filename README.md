# Presentazioni

Presentazioni [Slidev](https://sli.dev) per le mie classi, pubblicate su GitHub Pages.

## Struttura

Ogni presentazione è una cartella `cl<classe>/<argomento>/` con dentro `slides.md`
(e `components/` se usa componenti Vue):

```
cl4/
  classi/
    slides.md
    components/
```

## Comandi

- `npm install` — la prima volta
- `npm run dev cl4/classi/slides.md` — apre una presentazione in locale (http://localhost:3030)
- `npm run build` — compila tutte le presentazioni, i relativi PDF e l'indice in `dist/`
  (la prima volta serve `npx playwright install chromium`; con `npm run build -- --senza-pdf`
  salta i PDF)

## Nuova presentazione

1. Crea la cartella, es. `cl4/ereditarieta/slides.md`
2. Nell'intestazione metti almeno `title:` (è il nome che compare nell'indice) e `routerMode: hash`
3. Fai push su `main`: GitHub Actions la pubblica da sola, assieme al PDF
   (scaricabile dall'indice e dal pulsante di download nelle slide)

## File da scaricare

Metti i file (es. codice di partenza) in `cl<classe>/file/`, es. `cl4/file/frazioni.cpp`:
vengono pubblicati così come sono e compaiono nell'indice sotto la classe, nella sezione "File".

## Strumenti

Pagine HTML già pronte (simulatori, ecc.) in `cl<classe>/strumenti/<nome>/`, con dentro
`index.html`: vengono pubblicate così come sono e compaiono nell'indice sotto **Laboratori**,
con il `<title>` della pagina, la `<meta name="description">` come descrizione e l'ordine
dato da `<meta name="ordine" content="1">`.

- `cl4/strumenti/moto/`: moto uniformemente accelerato. Lo studente scrive la classe `Moto` in
  5 step: variabili private, costruttore `Moto()` (fermo nell'origine, a = 1 m/s²),
  `double posizione(double t)`, i setter `setPosizioneIniziale`, `setVelocitaIniziale` e
  `setAccelerazione` (attivano gli slider), `velocita(t)` e `accelerazione(t)`.
- `cl4/strumenti/parabolico/`: moto parabolico. Lo studente scrive la `struct Punto` (x, y) e la
  classe `MotoParabolico` in 6 step: struct, variabili, costruttore `MotoParabolico()` (da terra,
  20 m/s, 45°), `Punto posizione(double t)`, i setter `setAltezzaIniziale`,
  `setVelocitaIniziale` e `setAngolo` (in gradi), `Punto velocita(double t)`. Extra:
  `double gittata()`, mostrata in un display (grigio finché il metodo non c'è) e con una
  bandierina sulla traiettoria. La simulazione si ferma quando l'oggetto tocca terra.
- `cl4/strumenti/tartaruga/`: turtle graphics al contrario: la classe `Tartaruga` è già pronta
  (nascosta) e lo studente scrive il `main`. Metodi: `avanti`, `indietro`, `sinistra`, `destra`,
  `pennaSu`, `pennaGiu`, `vaiA`, `direzione`, `cerchio`, `colore`, `spessore`, `getX`, `getY`,
  `getDirezione`. Il disegno è animato (velocità regolabile) e ci sono 11 sfide con la sagoma
  da ricalcare e il controllo automatico (in `sfide.js`). Se la tartaruga viene passata per
  valore a una funzione, la pagina lo segnala.
- `cl4/strumenti/distributore/`: distributore di merendine. Il codice di partenza ha la
  `struct Elemento` (nome, prezzo, quantità), il vettore di 6 elementi e `getNome`/`getPrezzo`;
  lo studente aggiunge il credito, `inserisciMoneta`, `getCredito`, `getQuantita`,
  `bool erogaElemento(int i)` e, come extra, `resto()`. Monete, pulsanti e display restano
  grigi finché il metodo che li usa non c'è; ogni azione mostra la chiamata di metodo e il
  valore restituito. A ogni azione la pagina riesegue il programma con tutte le azioni fatte
  finora, così lo stato è quello di un unico oggetto.
- `cl4/strumenti/cassaforte/`: la classe `Cassaforte` (codice private, `apri`, `chiudi`, blocco
  dopo 3 tentativi, `cambiaCodice`, extra `getTentativiRimasti`) usata da un tastierino, con lo
  schema della memoria: l'oggetto `c` con i metodi public, le variabili private e i loro
  valori, e le frecce di quali variabili ogni metodo legge o modifica (analisi del testo in
  `analisi.js`; per leggere le variabili private il codice viene compilato con
  `#define private public`). La verifica controlla anche che due casseforti non condividano
  le variabili.
- `cl4/strumenti/comune/`: parti condivise. Il compilatore clang in WebAssembly (circa 60 MB
  scaricati da jsDelivr la prima volta, poi in cache), la logica della pagina
  (`simulatore.js`), editor, grafici, stile e traduzione degli errori (`cpp.js`). Ogni
  simulatore ha solo la sua configurazione, il codice nascosto con la verifica
  (`programma.js`) e il disegno della scena.

## Esercizi

Ogni esercizio è un file Markdown in `cl<classe>/esercizi/`, es. `cl4/esercizi/01-somma-vettore.md`.
Il numero davanti decide l'ordine. Diventa una pagina in cui lo studente vede solo il testo;
gli aiuti si aprono uno alla volta, e ognuno compare solo dopo aver aperto il precedente:

```markdown
---
title: Somma degli elementi di un vettore
livello: 1          # facoltativo, da 1 a 3 (stelline nell'indice)
---

Testo dell'esercizio, sempre visibile.

## Aiuto: i passaggi da seguire

1. ...

## Aiuto: codice da completare

(blocco di codice: ogni ___ viene evidenziato come spazio da riempire)
```

Per vedere un'anteprima senza compilare le slide: `npm run build -- --solo-esercizi`,
poi apri `dist/cl4/esercizi/<nome>.html` nel browser.
