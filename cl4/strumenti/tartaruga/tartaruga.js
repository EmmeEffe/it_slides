// La pagina della tartaruga: lo studente scrive il main, la classe Tartaruga è nascosta.

import { Compilatore } from '../comune/compilatore/compilatore.js'
import { spiegaErroreEsecuzione } from '../comune/cpp.js'
import { creaEditor, memoria } from '../comune/editor.js'
import { it } from '../comune/grafici.js'
import { compilaConDiagnostica, escape, htmlMessaggi, preparaCompilatore, statoNonCompila } from '../comune/pagina.js'
import { Foglio, VELOCITA } from './foglio.js'
import { CODICE_INIZIALE, COLORI, DIAGNOSTICA, forme, leggiOutput, sorgenteCompleto } from './programma.js'
import { SFIDE, confronta } from './sfide.js'

const $ = id => document.getElementById(id)

let eraInRiproduzione = false // per accorgersi della fine dell'animazione

const stato = {
  sfida: SFIDE[0],
  occupato: false,
  compilato: false,
  codiceEseguito: null,
  forme: null,          // linee e cerchi dell'ultimo disegno
}

// --- colori nell'elenco dei metodi
$('colori').innerHTML = Object.entries(COLORI)
  .map(([nome, hex]) => `<span><i style="background:${hex}"></i>${nome}</span>`).join('')

// --- sfide: ognuna ha il suo codice salvato nel browser
const memoriaSfida = id => memoria(`it_slides.cl4.tartaruga.${id}`)
const codiceIniziale = s => s.disegno ? `// ${s.titolo}\n${CODICE_INIZIALE}` : CODICE_INIZIALE

$('sfida').innerHTML = SFIDE.map(s => `<option value="${s.id}">${escape(s.titolo)}${s.livello ? ` ${'★'.repeat(s.livello)}` : ''}</option>`).join('')
let ultimaSfida = null
try { ultimaSfida = localStorage.getItem('it_slides.cl4.tartaruga.sfida') } catch { /* niente */ }
stato.sfida = SFIDE.find(s => s.id === ultimaSfida) ?? SFIDE[0]
$('sfida').value = stato.sfida.id

const editor = creaEditor($('editor'), memoriaSfida(stato.sfida.id).leggi() ?? codiceIniziale(stato.sfida), testo => {
  memoriaSfida(stato.sfida.id).salva(testo)
  editor.segnaRighe([])
  aggiornaPulsanti()
})

const foglio = new Foglio($('foglio'), { suAggiorna: aggiornaLettura })

function mostraSfida() {
  const s = stato.sfida
  $('testo-sfida').textContent = s.testo
  $('riga-sagoma').hidden = !s.disegno
  $('verifica').hidden = !s.disegno
  foglio.impostaSagoma(s.disegno && $('mostra-sagoma').checked ? s.disegno() : null)
  foglio.impostaConfronto(null)
  $('legenda-controllo').hidden = true
  $('risultati-verifica').innerHTML = ''
}

$('sfida').addEventListener('change', () => {
  stato.sfida = SFIDE.find(s => s.id === $('sfida').value)
  try { localStorage.setItem('it_slides.cl4.tartaruga.sfida', stato.sfida.id) } catch { /* niente */ }
  editor.imposta(memoriaSfida(stato.sfida.id).leggi() ?? codiceIniziale(stato.sfida))
  stato.compilato = false
  foglio.imposta([])
  $('messaggi').innerHTML = ''
  mostraSfida()
  aggiornaPulsanti()
  scriviStato('')
})
$('mostra-sagoma').addEventListener('change', mostraSfida)

$('ripristina').addEventListener('click', () => {
  if (confirm('Vuoi cancellare il codice di questa sfida e ripartire da capo?')) {
    editor.imposta(codiceIniziale(stato.sfida))
    memoriaSfida(stato.sfida.id).salva(codiceIniziale(stato.sfida))
  }
})

// --- compilatore
const compilatore = new Compilatore('../comune/compilatore/')
const scriviStato = testo => { $('stato').textContent = testo }
const mostraMessaggi = (voci, output) => { $('messaggi').innerHTML = htmlMessaggi(voci, output) }
const preparazione = preparaCompilatore(compilatore, {
  barra: $('avanzamento'), scriviStato, occupato: () => stato.occupato,
  suErrore: e => mostraMessaggi([{ tipo: 'errore', etichetta: 'Il compilatore non è disponibile', testo: e.message }]),
})

$('messaggi').addEventListener('click', e => {
  const b = e.target.closest('button.riga')
  if (b) editor.vaiARiga(Number(b.dataset.riga))
})

const modificato = () => stato.compilato && editor.valore() !== stato.codiceEseguito

function aggiornaPulsanti() {
  $('avvia').disabled = stato.occupato
  $('verifica').disabled = stato.occupato
  $('avvia').classList.toggle('da-rifare', modificato())
  if (!stato.occupato && modificato()) scriviStato('Hai modificato il codice: premi ▶ Disegna per provarlo.')
}

// compila, esegue e fa partire l'animazione; restituisce true se il programma ha funzionato
async function disegna() {
  if (stato.occupato) return false
  stato.occupato = true
  aggiornaPulsanti()
  $('risultati-verifica').innerHTML = ''
  foglio.impostaConfronto(null)
  $('legenda-controllo').hidden = true
  try {
    const codice = editor.valore()
    if (!preparazione.pronto) scriviStato('Aspetto che il compilatore sia pronto…')
    await preparazione.promessa
    scriviStato('Compilo…')
    const c = await compilaConDiagnostica(compilatore, sorgenteCompleto(codice), DIAGNOSTICA, editor)
    if (!c.ok) {
      mostraMessaggi(c.voci)
      stato.compilato = false
      stato.forme = null
      foglio.imposta([])
      scriviStato(statoNonCompila(c.numeroErrori))
      return false
    }
    stato.compilato = true
    stato.codiceEseguito = codice
    const r = await compilatore.esegui('')
    const problema = spiegaErroreEsecuzione(r)
    const { eventi, altro, avvisi, copie } = leggiOutput(r.output)
    const voci = [...c.voci]
    if (problema) voci.push({ tipo: 'errore', etichetta: 'Errore durante l\'esecuzione:', testo: `${problema} Sul foglio vedi i comandi dati fino a quel momento.` })
    for (const a of avvisi) voci.push({ tipo: 'avviso', etichetta: 'Attenzione:', testo: a })
    if (copie > 0) {
      voci.push({
        tipo: 'avviso', etichetta: 'Attenzione:',
        testo: 'Hai passato la tartaruga a una funzione per valore: la funzione ha mosso una copia (sul foglio compare come un\'altra tartaruga) e quella del main è rimasta dov\'era. Per muovere la stessa tartaruga scrivi Tartaruga& nel parametro della funzione.',
      })
    }
    if (eventi.length === 0 && !problema) voci.push({ tipo: 'avviso', etichetta: 'Attenzione:', testo: 'Il programma non ha creato nessuna tartaruga: scrivi Tartaruga t; nel main.' })
    mostraMessaggi(voci, altro)
    stato.forme = forme(eventi)
    foglio.imposta(eventi)
    foglio.play()
    scriviStato(problema ? 'Il programma si è fermato con un errore.' : 'La tartaruga sta disegnando…')
    return !problema
  } catch (e) {
    mostraMessaggi([{ tipo: 'errore', etichetta: 'Qualcosa è andato storto:', testo: e.message }])
    scriviStato('')
    return false
  } finally {
    stato.occupato = false
    aggiornaPulsanti()
  }
}

// confronta il disegno con quello della sfida e mostra il risultato
async function controlla() {
  const s = stato.sfida
  if (!s.disegno || stato.occupato) return
  if (!stato.compilato || modificato() || !stato.forme) {
    if (!await disegna()) return
  }
  const esito = confronta(stato.forme, s.disegno())
  foglio.vaiAllaFine()
  foglio.impostaConfronto(esito.ok ? null : esito)
  $('legenda-controllo').hidden = esito.ok
  const vuoto = stato.forme.linee.length === 0 && stato.forme.cerchi.length === 0
  const voce = esito.ok
    ? '<div class="voce ok"><span class="etichetta">✓ Perfetto!</span> Il disegno è proprio quello della sfida.</div>'
    : vuoto
      ? '<div class="voce errore"><span class="etichetta">✗ Il foglio è vuoto.</span> La tartaruga non ha disegnato niente: ricordati di farla muovere con la penna giù.</div>'
      : `<div class="voce errore"><span class="etichetta">✗ Non ci siamo ancora.</span> ${[
          esito.mancanti.length > 2 ? 'I punti rossi sul foglio sono parti del disegno che mancano.' : '',
          esito.extra.length > 2 ? 'I punti arancioni sono linee in più, che nella sfida non ci sono.' : '',
        ].filter(Boolean).join(' ')} Controlla misure, angoli e da dove parte la tartaruga.</div>`
  $('risultati-verifica').innerHTML = `<h2>${escape(s.titolo)}</h2>${voce}`
  scriviStato(esito.ok ? 'Sfida superata!' : 'Il disegno non corrisponde ancora alla sfida.')
}

$('avvia').addEventListener('click', disegna)
$('verifica').addEventListener('click', controlla)
editor.tastiera.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    disegna()
  }
})

// --- controlli dell'animazione
$('velocita').innerHTML = VELOCITA.map((v, i) => `<option value="${i}">${v.nome}</option>`).join('')
let velocitaSalvata = 2
try { velocitaSalvata = Number(localStorage.getItem('it_slides.cl4.tartaruga.velocita') ?? 2) } catch { /* niente */ }
$('velocita').value = String(velocitaSalvata)
foglio.velocita = VELOCITA[velocitaSalvata] ?? VELOCITA[2]
$('velocita').addEventListener('change', () => {
  foglio.velocita = VELOCITA[Number($('velocita').value)]
  try { localStorage.setItem('it_slides.cl4.tartaruga.velocita', $('velocita').value) } catch { /* niente */ }
})
$('play').addEventListener('click', () => foglio.inRiproduzione ? foglio.pausa() : foglio.play())
$('dall-inizio').addEventListener('click', () => { foglio.riparti(); foglio.play() })
$('alla-fine').addEventListener('click', () => foglio.vaiAllaFine())

function aggiornaLettura(s) {
  $('play').textContent = s.inRiproduzione ? '⏸' : '▶'
  const t = s.tartaruga
  $('lettura').textContent = t
    ? `x = ${it(t.x + 0, 1)}   y = ${it(t.y + 0, 1)}   direzione = ${it(t.dir + 0, 1)}°   penna ${t.penna ? 'giù' : 'su'}${s.quante > 1 ? `   (${s.quante} tartarughe)` : ''}`
    : ''
  // fine dell'animazione: aggiorna la riga di stato
  if (eraInRiproduzione && !s.inRiproduzione && s.fatte >= s.totale && !stato.occupato && $('stato').textContent === 'La tartaruga sta disegnando…')
    scriviStato(stato.sfida.disegno ? 'Fatto! Premi ✓ Controlla la sfida per vedere se il disegno è giusto.' : 'Fatto!')
  eraInRiproduzione = s.inRiproduzione
}

mostraSfida()
aggiornaPulsanti()
