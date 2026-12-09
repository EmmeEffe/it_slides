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
`index.html`: vengono pubblicate così come sono ma **non compaiono nell'indice**, si aprono
con il link diretto, es. `https://emmeeffe.github.io/it_slides/cl4/strumenti/moto/`.

- `cl4/strumenti/moto/`: simulatore del moto uniformemente accelerato. Lo studente scrive solo
  la classe `Moto` seguendo 5 step: variabili private, costruttore `Moto()` (fermo nell'origine,
  a = 1 m/s²), `double posizione(double t)`, i setter `setPosizioneIniziale`,
  `setVelocitaIniziale` e `setAccelerazione` (attivano gli slider), `velocita(t)` e
  `accelerazione(t)` (attivano i loro grafici). La pagina compila la classe nel browser con
  clang (WebAssembly, circa 60 MB scaricati da jsDelivr la prima volta e poi tenuti in cache),
  aggiunge gli `#include` e il `main`, e disegna il moto e i grafici. Il codice nascosto, la
  traduzione degli errori e la verifica sono in `programma.js`.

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
