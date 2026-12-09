// Simulatore del moto parabolico: configurazione per ../comune/simulatore.js.

import { scritto } from '../comune/cpp.js'
import { avviaSimulatore } from '../comune/simulatore.js'
import {
  CLASSE, CODICE_INIZIALE, DIAGNOSTICA, SETTER, VALORI_COSTRUTTORE, casiVerifica, finoAllAtterraggio,
  inputSimulazione, inputVerifica, leggiOutput, sorgenteCompleto, verificaGittata, verificaMetodo,
} from './programma.js'
import { disegnaTraiettoria } from './traiettoria.js'

const haStruct = codice => /\bstruct\s+Punto\b/.test(codice.replace(/\/\/.*$/gm, ''))

async function verifica({ esegui, codice, setter }) {
  const casi = casiVerifica(setter)
  const { casi: output, setter: setterOutput } = await esegui(inputVerifica(casi))
  setter = setterOutput ?? setter
  const pos = verificaMetodo('posizione', casi, output)
  const vel = verificaMetodo('velocita', casi, output)
  const voci = []
  const aggiungi = (esito, titolo, testo, messaggi = []) => voci.push({ esito, titolo, testo, messaggi })
  const nonUsabile = 'c\'è nel codice, ma la pagina non riesce a usarlo: deve essere public, ricevere un double e restituire un Punto.'

  // step 1: la struct si vede da posizione(t), che deve restituire qualcosa con x e y
  if (pos.stato !== 'assente') aggiungi('ok', 'Step 1 · struct Punto', 'posizione(t) restituisce un punto con x e y.')
  else if (haStruct(codice)) aggiungi('incerto', 'Step 1 · struct Punto', 'c\'è; si controlla quando scrivi posizione(t).')
  else aggiungi('assente', 'Step 1 · struct Punto', 'non l\'hai ancora scritta.')

  // step 3: il costruttore si controlla attraverso posizione(t). Senza setter c'è solo il
  // caso con i valori del costruttore, e non si può capire se l'errore è lì o in posizione
  const soloCostruttore = casi.length === 1
  if (pos.stato === 'assente') aggiungi('incerto', 'Step 3 · costruttore', 'per controllarlo scrivi prima posizione(t).')
  else if (pos.colpa === 'costruttore') aggiungi('errore', 'Step 3 · costruttore', 'i valori iniziali non sono giusti.', pos.messaggi)
  else if (pos.stato === 'ok' || pos.colpa === 'setter') aggiungi('ok', 'Step 3 · costruttore', 'l\'oggetto parte da terra a 20 m/s con un angolo di 45°.')
  else if (soloCostruttore) aggiungi('errore', 'Step 3 e 4 · costruttore e posizione(t)', 'qualcosa non torna, ma l\'errore può essere nel costruttore o in posizione(t): ricontrolla entrambi. Quando avrai scritto i setter (step 5) la verifica saprà dirti dov\'è.', pos.messaggi)
  else aggiungi('incerto', 'Step 3 · costruttore', 'da ricontrollare dopo aver corretto posizione(t).')

  // step 4
  if (pos.stato === 'assente') aggiungi('assente', 'Step 4 · posizione(t)', scritto(codice, 'posizione') ? nonUsabile : 'non l\'hai ancora scritto.')
  else if (pos.stato === 'ok' || pos.colpa) aggiungi('ok', 'Step 4 · posizione(t)', 'è corretto.')
  else if (!soloCostruttore) aggiungi('errore', 'Step 4 · posizione(t)', 'non è corretto.', pos.messaggi)

  // step 5
  const mancanti = Object.entries(SETTER).filter(([k]) => !setter?.[k]).map(([, n]) => n)
  const colpaSetter = [pos, vel].find(m => m.colpa === 'setter')
  const posGiusta = pos.stato === 'ok' || pos.colpa === 'costruttore'
  if (mancanti.length === 3) aggiungi('assente', 'Step 5 · setter', 'non li hai ancora scritti: gli slider restano bloccati.')
  else if (colpaSetter) aggiungi('errore', 'Step 5 · setter', 'qualcosa non va.', colpaSetter.messaggi)
  else if (posGiusta && mancanti.length === 0) aggiungi('ok', 'Step 5 · setter', 'funzionano tutti e tre.')
  else if (posGiusta) aggiungi('assente', 'Step 5 · setter', `quelli che hai scritto funzionano; mancano ${mancanti.join(' e ')}.`)
  else aggiungi('incerto', 'Step 5 · setter', 'da controllare dopo aver corretto gli step precedenti.')

  // step 6
  if (vel.stato === 'assente') aggiungi('assente', 'Step 6 · velocita(t)', scritto(codice, 'velocita') ? nonUsabile : 'non l\'hai ancora scritto.')
  else if (vel.stato === 'ok' || vel.colpa) aggiungi('ok', 'Step 6 · velocita(t)', 'è corretto.')
  else aggiungi('errore', 'Step 6 · velocita(t)', 'non è corretto.', vel.messaggi)

  // extra: la gittata
  const git = verificaGittata(casi, output)
  if (git.stato === 'assente') {
    aggiungi('facoltativo', 'Extra · gittata()', scritto(codice, 'gittata')
      ? 'c\'è nel codice, ma la pagina non riesce a usarlo: deve essere public, senza parametri, e restituire un double.'
      : 'non l\'hai scritto (è facoltativo).')
  } else if (git.stato === 'ok') aggiungi('ok', 'Extra · gittata()', 'è corretto.')
  else aggiungi('errore', 'Extra · gittata()', 'non è corretto.', git.messaggi)
  return voci
}

// il display della gittata: grigio finché lo studente non scrive il metodo
function aggiornaDisplay(stato) {
  const display = document.getElementById('display-gittata')
  const riga = stato.primaRiga
  const valore = riga?.gittata ?? null
  const attivo = valore !== null && !stato.ultimoErrore
  display.classList.toggle('inattivo', !attivo)
  display.querySelector('output').textContent = attivo
    ? `${Number.isFinite(valore) ? valore.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '?'} m`
    : '— m'
  display.dataset.suggerimento = scritto(stato.codiceCompilato ?? '', 'gittata') && !attivo
    ? 'Hai scritto gittata, ma la pagina non riesce a usarlo: deve essere public, senza parametri, e restituire un double.'
    : 'Extra: scrivi il metodo double gittata() per vedere qui il suo valore.'
}

document.getElementById('display-gittata').addEventListener('click', e => {
  const d = e.currentTarget
  if (!d.classList.contains('inattivo')) return
  d.classList.add('mostra')
  setTimeout(() => d.classList.remove('mostra'), 2500)
})

const DESCRIZIONE = 'deve essere public, ricevere un double (l\'istante t) e restituire un Punto, cioè una struct con i campi x e y.'

avviaSimulatore({
  chiaveMemoria: 'it_slides.cl4.parabolico.classe.v1',
  codiceIniziale: CODICE_INIZIALE,
  sorgenteCompleto,
  diagnostica: DIAGNOSTICA,
  messaggioIniziale: 'Segui gli step e premi ▶ Avvia simulazione.',
  cursori: [
    { id: 'h', setter: SETTER.h, iniziale: VALORI_COSTRUTTORE.h, unita: 'm', step: 5 },
    { id: 'v0', setter: SETTER.v0, iniziale: VALORI_COSTRUTTORE.v0, unita: 'm/s', step: 5 },
    { id: 'angolo', setter: SETTER.angolo, iniziale: VALORI_COSTRUTTORE.angolo, unita: '°', cifre: 0, step: 5 },
  ],
  inputSimulazione,
  leggiOutput,
  datiSimulazione(righe) {
    if (righe.length === 0 || righe[0].x === null)
      return { dati: null, messaggio: 'Step 4: scrivi il metodo Punto posizione(double t) per vedere l\'oggetto in volo.' }
    const { righe: dati, durata } = finoAllAtterraggio(righe)
    if (durata < 0.05) return { dati: null, messaggio: 'L\'oggetto tocca subito terra: alza l\'angolo o l\'altezza iniziale.' }
    return { dati, durata }
  },
  disegnaScena: disegnaTraiettoria,
  grafici: [
    {
      id: 'grafico-posizione', titolo: 'Posizione', unita: 'm', principale: true, messaggio: () => '',
      serie: [{ campo: 'x', nome: 'x', colore: 0 }, { campo: 'y', nome: 'y', colore: 1 }],
    },
    {
      id: 'grafico-velocita', titolo: 'Velocità', unita: 'm/s',
      serie: [{ campo: 'vx', nome: 'vx', colore: 0 }, { campo: 'vy', nome: 'vy', colore: 1 }],
      messaggio: stato => scritto(stato.codiceCompilato ?? '', 'velocita')
        ? `Hai scritto velocita, ma la pagina non riesce a usarlo: ${DESCRIZIONE}`
        : 'Step 6: scrivi il metodo Punto velocita(double t) per vedere questo grafico.',
    },
  ],
  metodi: [
    { nome: 'posizione', presente: r => r.x !== null, descrizione: DESCRIZIONE },
    { nome: 'velocita', presente: r => r.vx !== null, descrizione: DESCRIZIONE },
    { nome: 'gittata', presente: r => r.gittata !== null, descrizione: 'deve essere public, senza parametri, e restituire un double.' },
  ],
  dopoSimulazione: aggiornaDisplay,
  prossimoStep(riga, setter, codice) {
    if (!riga || riga.x === null) {
      return haStruct(codice ?? '')
        ? 'Ora scrivi posizione(t) (step 4).'
        : 'Inizia dalla struct Punto (step 1), poi le variabili e il costruttore.'
    }
    if (!setter || !setter.h || !setter.v0 || !setter.angolo) return 'Ora scrivi i setter (step 5): con quelli si attivano gli slider.'
    if (riga.vx === null) return 'Ora scrivi velocita(t) (step 6).'
    if (riga.gittata === null) return 'Hai fatto tutti gli step: premi ✓ Verifica. Se vuoi, prova l\'extra: double gittata().'
    return `Hai scritto tutti i metodi di ${CLASSE}: cambia le condizioni iniziali con gli slider e premi ✓ Verifica.`
  },
  verifica,
})
