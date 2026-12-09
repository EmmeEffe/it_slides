// La pagina del distributore di merendine: lo studente completa la classe Distributore e la
// usa con i pulsanti; ogni pulsante mostra la chiamata di metodo corrispondente.

import { Compilatore } from '../comune/compilatore/compilatore.js'
import { scritto, spiegaErroreEsecuzione } from '../comune/cpp.js'
import { creaEditor, memoria } from '../comune/editor.js'
import { compilaConDiagnostica, escape, htmlMessaggi, preparaCompilatore, statoNonCompila } from '../comune/pagina.js'
import {
  CODICE_INIZIALE, DIAGNOSTICA, ELEMENTI, MONETE, POSTI, PROVE, confrontaProva, controllaPosizione, inputAzioni,
  leggiOutput, sorgenteCompleto,
} from './programma.js'

const $ = id => document.getElementById(id)
const euro = v => `${v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
const cpp = v => Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6))) // numero come in C++
const etichettaMoneta = v => v < 1 ? `${Math.round(v * 100)}c` : `${v}€`

const stato = {
  occupato: false,
  compilato: false,
  codiceEseguito: null,
  azioni: [],
  uscita: null,       // l'output letto dell'ultima esecuzione
  errore: null,       // errore durante l'ultima esecuzione
  avvisiCompilazione: [],
}

const salvataggio = memoria('it_slides.cl4.distributore.classe.v1')
const editor = creaEditor($('editor'), salvataggio.leggi() ?? CODICE_INIZIALE, testo => {
  salvataggio.salva(testo)
  editor.segnaRighe([])
  aggiornaPulsanti()
})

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
  if (!stato.occupato && modificato()) scriviStato('Hai modificato il codice: premi ▶ Accendi il distributore per provarlo.')
}

// ---------------------------------------------------------------------------------------
// Esecuzione: il programma riparte da capo con tutte le azioni fatte finora

async function esegui() {
  const r = await compilatore.esegui(inputAzioni(stato.azioni))
  stato.errore = spiegaErroreEsecuzione(r)
  stato.uscita = leggiOutput(r.output)
  const voci = [...stato.avvisiCompilazione]
  if (stato.errore) voci.push({ tipo: 'errore', etichetta: 'Errore durante l\'esecuzione:', testo: stato.errore })
  voci.push(...metodiNonUsabili())
  mostraMessaggi(voci, stato.uscita.altro)
  disegna()
}

const NOMI_METODI = { moneta: 'inserisciMoneta', eroga: 'erogaElemento', credito: 'getCredito', quantita: 'getQuantita', resto: 'resto' }

function metodiNonUsabili() {
  const m = stato.uscita?.metodi
  if (!m) return []
  return Object.entries(NOMI_METODI)
    .filter(([k, nome]) => !m[k] && scritto(stato.codiceEseguito, nome))
    .map(([, nome]) => ({ tipo: 'avviso', etichetta: 'Attenzione:', testo: `Hai scritto ${nome}, ma la pagina non riesce a usarlo: controlla che sia public e che abbia i parametri e il tipo indicati nelle istruzioni.` }))
}

async function accendi() {
  if (stato.occupato) return false
  stato.occupato = true
  aggiornaPulsanti()
  $('risultati-verifica').innerHTML = ''
  try {
    const codice = editor.valore()
    if (!preparazione.pronto) scriviStato('Aspetto che il compilatore sia pronto…')
    await preparazione.promessa
    scriviStato('Compilo…')
    const c = await compilaConDiagnostica(compilatore, sorgenteCompleto(codice), DIAGNOSTICA, editor)
    if (!c.ok) {
      mostraMessaggi(c.voci)
      stato.compilato = false
      stato.uscita = null
      disegna()
      scriviStato(statoNonCompila(c.numeroErrori))
      return false
    }
    stato.compilato = true
    stato.codiceEseguito = codice
    stato.avvisiCompilazione = c.voci.filter(v => v.tipo === 'avviso')
    stato.azioni = []
    await esegui()
    scriviStato(stato.errore ? 'Il distributore si è bloccato: leggi il messaggio qui sotto.' : `Distributore acceso. ${prossimoStep()}`)
    return !stato.errore
  } catch (e) {
    mostraMessaggi([{ tipo: 'errore', etichetta: 'Qualcosa è andato storto:', testo: e.message }])
    scriviStato('')
    return false
  } finally {
    stato.occupato = false
    aggiornaPulsanti()
  }
}

function prossimoStep() {
  const m = stato.uscita?.metodi
  if (!m) return ''
  if (!m.moneta) return 'Ora scrivi inserisciMoneta (step 2).'
  if (!m.credito) return 'Ora scrivi getCredito (step 3) per accendere il display.'
  if (!m.quantita) return 'Ora scrivi getQuantita (step 4).'
  if (!m.eroga) return 'Ora scrivi erogaElemento (step 5).'
  if (!m.resto) return 'Prova il distributore e premi ✓ Verifica. Se vuoi, fai l\'extra: resto().'
  return 'Prova il distributore e premi ✓ Verifica.'
}

let inCoda = Promise.resolve()
function azione(a) {
  if (!stato.compilato || stato.occupato) return
  stato.azioni.push(a)
  // un'azione alla volta, nell'ordine dei clic
  inCoda = inCoda.then(esegui).catch(e => mostraMessaggi([{ tipo: 'errore', etichetta: 'Qualcosa è andato storto:', testo: e.message }]))
}

// ---------------------------------------------------------------------------------------
// Disegno del distributore

function blocca(el, attivo, suggerimento) {
  el.classList.toggle('inattivo', !attivo)
  el.dataset.suggerimento = suggerimento
  for (const b of el.querySelectorAll('button')) b.disabled = !attivo
}

const SPENTO = 'Prima premi ▶ Accendi il distributore.'

function chiamataHtml(a, risultato, nuova = false) {
  const chiamata = a.tipo === 'moneta' ? `d.inserisciMoneta(${a.valore.toFixed(2)})`
    : a.tipo === 'eroga' ? `d.erogaElemento(${a.posto})` : 'd.resto()'
  let valore = ''
  if (a.tipo === 'eroga' && typeof risultato === 'boolean') valore = `<span class="freccia">→</span> <span class="valore-${risultato}">${risultato}</span>`
  if (a.tipo === 'resto' && typeof risultato === 'number') valore = `<span class="freccia">→</span> <span class="valore-numero">${cpp(risultato)}</span>`
  return `<span class="${nuova ? 'nuova' : ''}">${escape(chiamata)}${a.tipo === 'moneta' ? ';' : ''}</span> ${valore}`
}

function disegna() {
  const u = stato.compilato && !stato.errore ? stato.uscita : (stato.compilato ? stato.uscita : null)
  const m = u?.metodi ?? null
  const ultimo = u ? [...u.stati.keys()].reduce((a, b) => Math.max(a, b), -1) : -1
  const s = u?.stati.get(ultimo)

  // vetrina
  $('vetrina').innerHTML = Array.from({ length: POSTI }, (_, i) => {
    const el = u?.elementi[i] ?? { nome: ELEMENTI[i].nome, prezzo: ELEMENTI[i].prezzo }
    const q = m?.quantita ? s?.quantita[i] : null
    const suggerimentoQ = !u ? SPENTO : 'Scrivi getQuantita (step 4) per vedere quanti ne restano.'
    const suggerimentoE = !u ? SPENTO : 'Scrivi erogaElemento (step 5) per poterlo comprare.'
    return `<div class="posto${q === 0 ? ' esaurito' : ''}">
      <span class="indice">[${i}]</span>
      <span class="nome">${escape(el.nome)}</span>
      <span class="prezzo">${el.prezzo >= 0 ? euro(el.prezzo) : '? €'}</span>
      <span class="bloccabile${q === null || q === undefined ? ' inattivo' : ''}" data-suggerimento="${escape(suggerimentoQ)}"><span class="rimasti">${q === null || q === undefined ? 'rimasti: ?' : q === 0 ? 'esaurito' : `rimasti: ${q}`}</span></span>
      <span class="bloccabile${m?.eroga ? '' : ' inattivo'}" data-suggerimento="${escape(suggerimentoE)}"><button type="button" class="piccolo" data-eroga="${i}" ${m?.eroga ? '' : 'disabled'}>Eroga</button></span>
    </div>`
  }).join('')

  // display del credito
  const credito = m?.credito ? s?.credito : null
  blocca($('blocco-credito'), credito !== null && credito !== undefined, !u ? SPENTO : 'Scrivi getCredito (step 3) per accendere il display.')
  $('schermo').classList.toggle('inattivo', credito === null || credito === undefined)
  const ultima = stato.azioni.at(-1)
  const risultatoUltima = u?.risultati.get(stato.azioni.length - 1)
  let messaggio = ''
  if (ultima?.tipo === 'eroga' && risultatoUltima === true) messaggio = `Ecco: ${u.elementi[ultima.posto]?.nome ?? ''}!`
  else if (ultima?.tipo === 'eroga' && risultatoUltima === false) messaggio = 'Non erogato.'
  else if (ultima?.tipo === 'resto' && typeof risultatoUltima === 'number') messaggio = `Resto: ${euro(risultatoUltima)}`
  $('schermo').innerHTML = `Credito ${credito === null || credito === undefined ? '—' : euro(credito)}<small>${escape(messaggio)}</small>`

  // monete e resto
  blocca($('blocco-monete'), Boolean(m?.moneta), !u ? SPENTO : 'Scrivi inserisciMoneta (step 2) per inserire le monete.')
  blocca($('blocco-resto'), Boolean(m?.resto), !u ? SPENTO : 'Extra: scrivi resto() per riavere il credito.')

  // vano di ritiro: le merendine erogate e il resto
  const ritirati = []
  stato.azioni.forEach((a, j) => {
    const r = u?.risultati.get(j)
    if (a.tipo === 'eroga' && r === true) ritirati.push(`<span class="preso">${escape(u.elementi[a.posto]?.nome ?? '?')}</span>`)
    if (a.tipo === 'resto' && typeof r === 'number' && r > 0) ritirati.push(`<span class="preso soldi">${euro(r)}</span>`)
  })
  $('vano').innerHTML = `<span class="titolo">Ritira qui:</span>${ritirati.join('')}`

  // la chiamata e la storia
  if (ultima && u) {
    $('chiamata').innerHTML = chiamataHtml(ultima, risultatoUltima, true)
  } else {
    $('chiamata').innerHTML = `<span class="commento" style="color: var(--tenue)">${u ? 'Distributore d;  // acceso: usa le monete e i pulsanti' : 'Quando usi il distributore, qui vedi il metodo che viene chiamato.'}</span>`
  }
  const righe = u ? [`<li>Distributore d; <span class="commento">// acceso${m?.credito && u.stati.get(-1) ? `, credito ${euro(u.stati.get(-1).credito)}` : ''}</span></li>`] : []
  stato.azioni.forEach((a, j) => {
    const sj = u?.stati.get(j)
    const commento = m?.credito && sj?.credito !== null && sj?.credito !== undefined ? ` <span class="commento">// credito: ${euro(sj.credito)}</span>` : ''
    righe.push(`<li>${chiamataHtml(a, u?.risultati.get(j))}${commento}</li>`)
  })
  $('storia').innerHTML = righe.reverse().join('')
}

$('monete').innerHTML = MONETE.map(v => `<button type="button" class="moneta${v < 0.1 || v === 1 || v === 2 ? '' : ''}${v <= 0.05 ? ' argento' : ''}" data-moneta="${v}" disabled title="${euro(v)}">${etichettaMoneta(v)}</button>`).join('')

$('monete').addEventListener('click', e => {
  const b = e.target.closest('button[data-moneta]')
  if (b) azione({ tipo: 'moneta', valore: Number(b.dataset.moneta) })
})
$('vetrina').addEventListener('click', e => {
  const b = e.target.closest('button[data-eroga]')
  if (b) azione({ tipo: 'eroga', posto: Number(b.dataset.eroga) })
})
$('resto').addEventListener('click', () => azione({ tipo: 'resto' }))
$('riaccendi').addEventListener('click', () => {
  if (!stato.compilato) return
  stato.azioni = []
  inCoda = inCoda.then(esegui)
})
// sul telefono il suggerimento compare toccando l'elemento bloccato
document.addEventListener('click', e => {
  const el = e.target.closest('.bloccabile.inattivo')
  if (!el) return
  el.classList.add('mostra')
  setTimeout(() => el.classList.remove('mostra'), 2500)
})

// ---------------------------------------------------------------------------------------
// Verifica

const SIMBOLI = { ok: '✓', errore: '✗', assente: '–', incerto: '?', facoltativo: '–' }
const CLASSI = { ok: 'ok', errore: 'errore', assente: '', incerto: 'avviso', facoltativo: '' }
const voce = (esito, titolo, testo, messaggi = []) =>
  `<div class="voce ${CLASSI[esito]}"><span class="etichetta">${SIMBOLI[esito]} ${escape(titolo)}</span> ${escape(testo)}
    ${messaggi.length > 0 ? `<ul>${messaggi.map(x => `<li>${escape(x)}</li>`).join('')}</ul>` : ''}</div>`

async function verifica() {
  if (stato.occupato) return
  if (!stato.compilato || modificato()) {
    if (!await accendi()) return
  }
  stato.occupato = true
  aggiornaPulsanti()
  scriviStato('Verifico…')
  try {
    // ogni prova su un distributore nuovo, in un'esecuzione separata
    const esiti = {}
    let metodi = null
    let iniziale = null
    for (const p of PROVE) {
      const r = await compilatore.esegui(inputAzioni(p.azioni))
      const u = leggiOutput(r.output)
      metodi ??= u.metodi
      iniziale ??= u.stati.get(-1)
      const errore = spiegaErroreEsecuzione(r)
      esiti[p.id] = errore
        ? { ok: false, controllabile: true, problema: `il programma si è fermato con un errore (${errore})`, errore: true }
        : confrontaProva(p, u)
    }
    const html = []
    const lista = []
    const aggiungi = (esito, ...resto) => { lista.push(esito); html.push(voce(esito, ...resto)) }
    const m = metodi ?? {}

    // step 1: credito iniziale
    if (!m.credito) aggiungi('incerto', 'Step 1 · credito', 'si controlla quando scrivi getCredito (step 3).')
    else if (iniziale && Math.abs(iniziale.credito) < 0.005) aggiungi('ok', 'Step 1 · credito', 'appena acceso il credito è 0.')
    else aggiungi('errore', 'Step 1 · credito', `appena acceso il credito dovrebbe essere 0, invece è ${iniziale?.credito}.`, ['Controlla di avergli dato il valore 0 nel costruttore.'])

    // step 2: monete
    const monete = esiti.monete
    if (!m.moneta) aggiungi('assente', 'Step 2 · inserisciMoneta', 'non l\'hai ancora scritto.')
    else if (!m.credito) aggiungi('incerto', 'Step 2 · inserisciMoneta', 'c\'è; per controllarlo scrivi getCredito (step 3).')
    else if (monete.ok) aggiungi('ok', 'Step 2 · inserisciMoneta', 'il credito aumenta del valore di ogni moneta.')
    else aggiungi('errore', 'Step 2 · inserisciMoneta', 'non è corretto.', [monete.problema])

    // step 3 e 4: i getter
    if (!m.credito) aggiungi('assente', 'Step 3 · getCredito', 'non l\'hai ancora scritto.')
    else aggiungi(monete.ok || !m.moneta ? 'ok' : 'incerto', 'Step 3 · getCredito', monete.ok || !m.moneta ? 'c\'è e il display funziona.' : 'c\'è; controlla anche inserisciMoneta.')
    if (!m.quantita) aggiungi('assente', 'Step 4 · getQuantita', 'non l\'hai ancora scritto.')
    else {
      const sbagliate = ELEMENTI.map((e, i) => [i, e.quantita, iniziale?.quantita[i]]).filter(([, g, s]) => g !== s)
      if (sbagliate.length === 0) aggiungi('ok', 'Step 4 · getQuantita', 'restituisce le quantità giuste.')
      else aggiungi('errore', 'Step 4 · getQuantita', 'non è corretto.', [`getQuantita(${sbagliate[0][0]}) restituisce ${sbagliate[0][2]}, ma dovrebbe restituire ${sbagliate[0][1]}.`])
    }

    // step 5: erogaElemento, con tutte le sue prove
    if (!m.eroga) {
      aggiungi('assente', 'Step 5 · erogaElemento', 'non l\'hai ancora scritto.')
    } else {
      const prove = PROVE.filter(p => p.step === 5)
      const fallite = prove.filter(p => !esiti[p.id].ok)
      const messaggi = fallite.map(p => `Prova «${p.nome}»: ${esiti[p.id].problema}`)
      if (fallite.some(p => p.id === 'posizione'))
        messaggi.push('Prima di usare elementi[i] controlla che la posizione esista: i deve andare da 0 a 5.')
      if (fallite.length === 1 && fallite[0].id === 'esatto')
        messaggi.push('Attenzione ai double: 0.5 + 0.2 + 0.1 non fa esattamente 0.8, ma 0.7999999…, quindi il credito sembra non bastare. Puoi tenere il credito in centesimi (int) oppure confrontare con una piccola tolleranza, ad esempio credito >= prezzo - 0.001.')
      if (fallite.length === 0 && !controllaPosizione(stato.codiceEseguito)) {
        aggiungi('incerto', 'Step 5 · erogaElemento', 'le prove passano, ma non vedo il controllo della posizione.', ['Prima di usare elementi[i] controlla che i sia tra 0 e 5: con una posizione sbagliata elementi[i] legge memoria che non appartiene al vettore e il risultato è casuale.'])
      } else if (fallite.length === 0) {
        const nota = prove.every(p => esiti[p.id].controllabile) ? 'funziona in tutti i casi provati.' : 'restituisce i valori giusti in tutti i casi provati (scrivi getCredito e getQuantita per controllare anche credito e quantità).'
        aggiungi('ok', 'Step 5 · erogaElemento', nota)
      } else {
        aggiungi('errore', 'Step 5 · erogaElemento', 'non è corretto.', messaggi)
      }
    }

    // extra: resto
    if (!m.resto) aggiungi('facoltativo', 'Extra · resto', scritto(stato.codiceEseguito, 'resto') ? 'c\'è nel codice, ma la pagina non riesce a usarlo: deve essere public, senza parametri, e restituire un double.' : 'non l\'hai scritto (è facoltativo).')
    else if (esiti.resto.ok) aggiungi('ok', 'Extra · resto', 'restituisce il credito e lo azzera.')
    else aggiungi('errore', 'Extra · resto', 'non è corretto.', [esiti.resto.problema])

    const errori = lista.includes('errore')
    const tuttoOk = lista.every(e => e === 'ok' || e === 'facoltativo')
    const conclusione = tuttoOk
      ? (lista.includes('facoltativo') ? 'Perfetto: tutti gli step sono completi e corretti! Se vuoi, prova anche l\'extra.' : 'Perfetto: tutti gli step sono completi e corretti!')
      : errori ? 'Correggi il codice e premi di nuovo ✓ Verifica.'
        : lista.includes('incerto') ? 'Controlla i punti segnati con ?.'
          : 'Quello che hai scritto finora è corretto: continua con lo step successivo.'
    $('risultati-verifica').innerHTML = `<h2>Verifica</h2>${html.join('')}<div>${conclusione}</div>`
    scriviStato(errori ? 'La verifica ha trovato degli errori.' : tuttoOk ? 'Verifica superata.' : 'Finora è tutto corretto.')
  } finally {
    stato.occupato = false
    aggiornaPulsanti()
  }
}

$('avvia').addEventListener('click', accendi)
$('verifica').addEventListener('click', verifica)
editor.tastiera.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    accendi()
  }
})
$('ripristina').addEventListener('click', () => {
  if (confirm('Vuoi cancellare il tuo codice e ripartire dal codice di partenza?')) {
    editor.imposta(CODICE_INIZIALE)
    salvataggio.salva(CODICE_INIZIALE)
  }
})

disegna()
aggiornaPulsanti()
