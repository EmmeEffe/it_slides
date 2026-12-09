// Simulatore del moto uniformemente accelerato: configurazione per ../comune/simulatore.js.

import { scritto } from '../comune/cpp.js'
import { avviaSimulatore } from '../comune/simulatore.js'
import { disegnaPista } from './pista.js'
import {
  CODICE_INIZIALE, DIAGNOSTICA, DURATA, SETTER, VALORI_COSTRUTTORE, casiVerifica, inputSimulazione,
  inputVerifica, leggiOutput, sorgenteCompleto, verificaMetodo,
} from './programma.js'

function messaggioGrafico(metodo) {
  return stato => scritto(stato.codiceCompilato ?? '', metodo)
    ? `Hai scritto ${metodo}, ma la pagina non riesce a usarlo: controlla che sia public e che sia double ${metodo}(double t).`
    : `Step 5: scrivi il metodo double ${metodo}(double t) per vedere questo grafico.`
}

async function verifica({ esegui, codice, setter }) {
  const casi = casiVerifica(setter)
  const { casi: output, setter: setterOutput } = await esegui(inputVerifica(casi))
  setter = setterOutput ?? setter
  const pos = verificaMetodo('posizione', casi, output)
  const vel = verificaMetodo('velocita', casi, output)
  const acc = verificaMetodo('accelerazione', casi, output)
  const voci = []
  const aggiungi = (esito, titolo, testo, messaggi = []) => voci.push({ esito, titolo, testo, messaggi })
  const nonUsabile = 'c\'è nel codice, ma la pagina non riesce a usarlo: deve essere public e avere il tipo giusto.'

  // step 2: il costruttore si controlla attraverso posizione(t). Senza setter c'è solo il
  // caso con i valori del costruttore, e non si può capire se l'errore è lì o in posizione
  const soloCostruttore = casi.length === 1
  if (pos.stato === 'assente') aggiungi('incerto', 'Step 2 · costruttore', 'per controllarlo scrivi prima posizione(t).')
  else if (pos.colpa === 'costruttore') aggiungi('errore', 'Step 2 · costruttore', 'i valori iniziali non sono giusti.', pos.messaggi)
  else if (pos.stato === 'ok' || pos.colpa === 'setter') aggiungi('ok', 'Step 2 · costruttore', 'l\'oggetto parte da fermo nell\'origine con a = 1 m/s².')
  else if (soloCostruttore) aggiungi('errore', 'Step 2 e 3 · costruttore e posizione(t)', 'qualcosa non torna, ma l\'errore può essere nel costruttore o in posizione(t): ricontrolla entrambi. Quando avrai scritto i setter (step 4) la verifica saprà dirti dov\'è.', pos.messaggi)
  else aggiungi('incerto', 'Step 2 · costruttore', 'da ricontrollare dopo aver corretto posizione(t).')

  // step 3
  if (pos.stato === 'assente') aggiungi('assente', 'Step 3 · posizione(t)', scritto(codice, 'posizione') ? nonUsabile : 'non l\'hai ancora scritto.')
  else if (pos.stato === 'ok' || pos.colpa) aggiungi('ok', 'Step 3 · posizione(t)', 'è corretto.')
  else if (!soloCostruttore) aggiungi('errore', 'Step 3 · posizione(t)', 'non è corretto.', pos.messaggi)

  // step 4
  const mancanti = Object.entries(SETTER).filter(([k]) => !setter?.[k]).map(([, n]) => n)
  const colpaSetter = [pos, vel, acc].find(m => m.colpa === 'setter')
  const posGiusta = pos.stato === 'ok' || pos.colpa === 'costruttore'
  if (mancanti.length === 3) aggiungi('assente', 'Step 4 · setter', 'non li hai ancora scritti: gli slider restano bloccati.')
  else if (colpaSetter) aggiungi('errore', 'Step 4 · setter', 'qualcosa non va.', colpaSetter.messaggi)
  else if (posGiusta && mancanti.length === 0) aggiungi('ok', 'Step 4 · setter', 'funzionano tutti e tre.')
  else if (posGiusta) aggiungi('assente', 'Step 4 · setter', `quelli che hai scritto funzionano; mancano ${mancanti.join(' e ')}.`)
  else aggiungi('incerto', 'Step 4 · setter', 'da controllare dopo aver corretto gli step precedenti.')

  // step 5
  for (const [nome, ris] of [['velocita', vel], ['accelerazione', acc]]) {
    const titolo = `Step 5 · ${nome}(t)`
    if (ris.stato === 'assente') aggiungi('assente', titolo, scritto(codice, nome) ? nonUsabile : 'non l\'hai ancora scritto.')
    else if (ris.stato === 'ok' || ris.colpa) aggiungi('ok', titolo, 'è corretto.')
    else aggiungi('errore', titolo, 'non è corretto.', ris.messaggi)
  }
  return voci
}

avviaSimulatore({
  chiaveMemoria: 'it_slides.cl4.moto.classe.v2',
  codiceIniziale: CODICE_INIZIALE,
  sorgenteCompleto,
  diagnostica: DIAGNOSTICA,
  cursori: [
    { id: 'x0', setter: SETTER.x0, iniziale: VALORI_COSTRUTTORE.x0, unita: 'm', step: 4 },
    { id: 'v0', setter: SETTER.v0, iniziale: VALORI_COSTRUTTORE.v0, unita: 'm/s', step: 4 },
    { id: 'a', setter: SETTER.a, iniziale: VALORI_COSTRUTTORE.a, unita: 'm/s²', step: 4 },
  ],
  inputSimulazione,
  leggiOutput,
  datiSimulazione: righe => righe.length > 0 && righe[0].x !== null
    ? { dati: righe, durata: DURATA }
    : { dati: null, messaggio: 'Step 3: scrivi il metodo double posizione(double t) per vedere l\'oggetto muoversi.' },
  disegnaScena: disegnaPista,
  grafici: [
    { id: 'grafico-x', titolo: 'Posizione x(t)', unita: 'm', serie: [{ campo: 'x', nome: 'x', colore: 0 }], principale: true, messaggio: () => '' },
    { id: 'grafico-v', titolo: 'Velocità v(t)', unita: 'm/s', serie: [{ campo: 'v', nome: 'v', colore: 1 }], messaggio: messaggioGrafico('velocita') },
    { id: 'grafico-a', titolo: 'Accelerazione a(t)', unita: 'm/s²', serie: [{ campo: 'a', nome: 'a', colore: 2 }], messaggio: messaggioGrafico('accelerazione') },
  ],
  metodi: [
    { nome: 'posizione', presente: r => r.x !== null, descrizione: 'deve essere public, ricevere un double (l\'istante t) e restituire un double.' },
    { nome: 'velocita', presente: r => r.v !== null, descrizione: 'deve essere public, ricevere un double (l\'istante t) e restituire un double.' },
    { nome: 'accelerazione', presente: r => r.a !== null, descrizione: 'deve essere public, ricevere un double (l\'istante t) e restituire un double.' },
  ],
  prossimoStep(riga, setter) {
    if (!riga || riga.x === null) return 'Ora scrivi posizione(t) (step 3).'
    if (!setter || !setter.x0 || !setter.v0 || !setter.a) return 'Ora scrivi i setter (step 4): con quelli si attivano gli slider.'
    if (riga.v === null || riga.a === null) return 'Ora scrivi velocita(t) e accelerazione(t) (step 5).'
    return 'Hai scritto tutti i metodi: cambia le condizioni iniziali con gli slider e premi ✓ Verifica.'
  },
  verifica,
})
