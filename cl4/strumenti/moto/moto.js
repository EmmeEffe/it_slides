// La pagina del simulatore: editor, compilazione, slider, animazione e verifica.

import { Compilatore } from './compilatore/compilatore.js'
import { disegnaGrafico, disegnaPista } from './grafici.js'
import {
  CODICE_INIZIALE, DURATA, SETTER, VALORI_COSTRUTTORE, casiVerifica, inputSimulazione, inputVerifica,
  leggiDiagnostica, leggiOutput, scritto, sorgenteCompleto, spiegaErroreEsecuzione, verificaMetodo,
} from './programma.js'

const $ = id => document.getElementById(id)
const it = (n, cifre = 2) => n.toLocaleString('it-IT', { maximumFractionDigits: cifre })
const escape = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// ---------------------------------------------------------------------------------------
// Editor: CodeMirror se la CDN risponde, altrimenti una semplice textarea

const CHIAVE = 'it_slides.cl4.moto.classe.v2'
const leggiSalvato = () => { try { return localStorage.getItem(CHIAVE) } catch { return null } }
const salva = testo => { try { localStorage.setItem(CHIAVE, testo) } catch { /* niente */ } }

function creaEditor(contenitore, testo, suModifica) {
  if (window.CodeMirror) {
    const cm = window.CodeMirror(contenitore, {
      value: testo,
      mode: 'text/x-c++src',
      lineNumbers: true,
      indentUnit: 4,
      tabSize: 4,
      matchBrackets: true,
      autoCloseBrackets: true,
      viewportMargin: Infinity,
      lineWrapping: true,
      extraKeys: { Tab: c => c.execCommand('insertSoftTab') },
    })
    let segnate = []
    cm.on('change', () => suModifica(cm.getValue()))
    return {
      valore: () => cm.getValue(),
      imposta: v => cm.setValue(v),
      segnaRighe(righe) {
        for (const [r, classe] of segnate) cm.removeLineClass(r, 'background', classe)
        segnate = righe.filter(([r]) => r >= 1 && r <= cm.lineCount()).map(([r, classe]) => [r - 1, classe])
        for (const [r, classe] of segnate) cm.addLineClass(r, 'background', classe)
      },
      vaiARiga(r) {
        cm.focus()
        cm.setCursor({ line: r - 1, ch: 0 })
        cm.scrollIntoView({ line: r - 1, ch: 0 }, 80)
      },
      tastiera: cm.getWrapperElement(),
    }
  }
  const ta = document.createElement('textarea')
  ta.className = 'editor-semplice'
  ta.spellcheck = false
  ta.value = testo
  contenitore.append(ta)
  ta.addEventListener('input', () => suModifica(ta.value))
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end')
      suModifica(ta.value)
    }
  })
  return {
    valore: () => ta.value,
    imposta: v => { ta.value = v },
    segnaRighe() {},
    vaiARiga(r) {
      const righe = ta.value.split('\n')
      const inizio = righe.slice(0, r - 1).reduce((s, l) => s + l.length + 1, 0)
      ta.focus()
      ta.setSelectionRange(inizio, inizio + (righe[r - 1]?.length ?? 0))
    },
    tastiera: ta,
  }
}

// ---------------------------------------------------------------------------------------
// Stato

const stato = {
  compilato: false,       // c'è un programma compilato pronto da eseguire
  codiceCompilato: null,  // il codice di quel programma
  dati: null,             // [{ t, x, v, a }] dell'ultima simulazione
  messaggioPista: 'Completa la classe e premi ▶ Avvia simulazione.',
  t: 0,
  inRiproduzione: false,
  occupato: false,        // compilazione o verifica in corso
  avvisiCompilazione: [], // avvisi dell'ultima compilazione, restano visibili
  setter: null,           // { x0, v0, a }: quali setter ha scritto lo studente
}

const editor = creaEditor($('editor'), leggiSalvato() ?? CODICE_INIZIALE, testo => {
  salva(testo)
  editor.segnaRighe([])
  aggiornaPulsanti()
})

const compilatore = new Compilatore('compilatore/')

// ---------------------------------------------------------------------------------------
// Preparazione del compilatore (la prima volta scarica circa 60 MB)

const barra = $('avanzamento')
const MB = n => it(n / 1e6, 0)
let compilatorePronto = false

const preparazione = compilatore.prepara(({ arrivati, totale }) => {
  barra.hidden = false
  barra.firstElementChild.style.width = `${Math.min(100, arrivati / totale * 100)}%`
  if (!stato.occupato) scriviStato(`Preparo il compilatore C++: ${MB(arrivati)} di ${MB(totale)} MB (solo la prima volta)…`)
}).then(() => {
  compilatorePronto = true
  barra.hidden = true
  if (!stato.occupato) scriviStato('Compilatore pronto.')
}, errore => {
  barra.hidden = true
  scriviStato('')
  mostraMessaggi([{ tipo: 'errore', etichetta: 'Il compilatore non è disponibile', testo: errore.message }])
  throw errore
})
preparazione.catch(() => {})

function scriviStato(testo) { $('stato').textContent = testo }

// ---------------------------------------------------------------------------------------
// Messaggi

function mostraMessaggi(voci, output = []) {
  const html = voci.map(v => `
    <div class="voce ${v.tipo}">
      ${v.riga ? `<button type="button" class="riga" data-riga="${v.riga}">riga ${v.riga}</button>` : ''}<span class="etichetta">${escape(v.etichetta)}</span>
      ${escape(v.testo)}
      ${v.originale ? `<small>${escape(v.originale)}</small>` : ''}
    </div>`)
  if (output.length > 0) {
    const mostrate = output.slice(0, 60)
    html.push(`
    <div class="voce">
      <span class="etichetta">Il tuo codice ha stampato:</span>
      <pre class="output">${escape(mostrate.join('\n'))}${output.length > mostrate.length ? `\n… (altre ${output.length - mostrate.length} righe)` : ''}</pre>
    </div>`)
  }
  $('messaggi').innerHTML = html.join('')
}

$('messaggi').addEventListener('click', e => {
  const b = e.target.closest('button.riga')
  if (b) editor.vaiARiga(Number(b.dataset.riga))
})

// ---------------------------------------------------------------------------------------
// Compilazione ed esecuzione

const modificato = () => stato.compilato && editor.valore() !== stato.codiceCompilato

function aggiornaPulsanti() {
  $('avvia').disabled = stato.occupato
  $('verifica').disabled = stato.occupato
  $('avvia').classList.toggle('da-rifare', modificato())
  if (!stato.occupato && modificato())
    scriviStato('Hai modificato il codice: premi ▶ Avvia simulazione per provarlo.')
}

async function compila() {
  const codice = editor.valore()
  if (!compilatorePronto) scriviStato('Aspetto che il compilatore sia pronto…')
  await preparazione
  scriviStato('Compilo…')
  const r = await compilatore.compila(sorgenteCompleto(codice))
  const { errori, avvisi } = leggiDiagnostica(r.diagnostica)
  editor.segnaRighe([
    ...avvisi.filter(a => a.riga).map(a => [a.riga, 'riga-avviso']),
    ...errori.filter(e => e.riga && !e.nota).map(e => [e.riga, 'riga-errore']),
  ])
  const voci = [
    ...errori.map(e => ({ ...e, tipo: e.nota ? 'avviso' : 'errore', etichetta: e.nota ? 'Nota:' : 'Errore:' })),
    ...avvisi.map(a => ({ ...a, tipo: 'avviso', etichetta: 'Attenzione:' })),
  ]
  mostraMessaggi(voci)
  if (!r.ok) {
    stato.compilato = false
    scriviStato(`Il codice non compila: ${errori.filter(e => !e.nota).length === 1 ? 'c\'è un errore' : 'ci sono degli errori'} da correggere.`)
    return { ok: false, voci }
  }
  stato.compilato = true
  stato.codiceCompilato = codice
  return { ok: true, voci }
}

function valoriCursori() {
  return { x0: Number($('x0').value), v0: Number($('v0').value), a: Number($('a').value) }
}

// un'esecuzione alla volta: se nel frattempo cambiano gli slider ne parte un'altra alla fine
let simulazioneInCorso = null
let simulazioneDaRifare = false

async function simula() {
  if (simulazioneInCorso) {
    simulazioneDaRifare = true
    return simulazioneInCorso
  }
  simulazioneInCorso = (async () => {
    do {
      simulazioneDaRifare = false
      const r = await compilatore.esegui(inputSimulazione(valoriCursori()))
      const problema = spiegaErroreEsecuzione(r)
      const { casi, altro, setter } = leggiOutput(r.output)
      const voci = [...stato.avvisiCompilazione]
      if (setter) aggiornaCursori(setter)
      stato.ultimoErrore = problema
      if (problema) {
        voci.push({ tipo: 'errore', etichetta: 'Errore durante l\'esecuzione:', testo: problema })
        stato.dati = null
        stato.messaggioPista = 'Il programma si è fermato con un errore: leggi il messaggio a sinistra.'
      } else if (!casi[0] || casi[0][0].x === null) {
        stato.dati = null
        stato.messaggioPista = 'Step 3: scrivi il metodo double posizione(double t) per vedere l\'oggetto muoversi.'
      } else {
        stato.dati = casi[0]
      }
      if (!problema) voci.push(...metodiNonUsabili(casi[0]?.[0], setter))
      mostraMessaggi(voci, altro)
      ridisegna()
    } while (simulazioneDaRifare)
  })()
  try { await simulazioneInCorso } finally { simulazioneInCorso = null }
}

// metodi scritti nel codice che la pagina però non riesce a chiamare (es. private o con un
// parametro sbagliato)
function metodiNonUsabili(riga, setter) {
  const codice = stato.codiceCompilato
  const voci = []
  const avviso = testo => voci.push({ tipo: 'avviso', etichetta: 'Attenzione:', testo })
  for (const [metodo, campo] of [['posizione', 'x'], ['velocita', 'v'], ['accelerazione', 'a']]) {
    if (riga && riga[campo] === null && scritto(codice, metodo))
      avviso(`Hai scritto ${metodo}, ma la pagina non riesce a usarlo: deve essere public, ricevere un double (l'istante t) e restituire un double.`)
  }
  for (const [chiave, nome] of Object.entries(SETTER)) {
    if (setter && !setter[chiave] && scritto(codice, nome))
      avviso(`Hai scritto ${nome}, ma la pagina non riesce a usarlo: deve essere public e ricevere un double.`)
  }
  return voci
}

// il prossimo step da fare, per quello che la pagina riesce a capire
function prossimoStep(riga, setter) {
  if (!riga || riga.x === null) return 'Ora scrivi posizione(t) (step 3).'
  if (!setter || !setter.x0 || !setter.v0 || !setter.a) return 'Ora scrivi i setter (step 4): con quelli si attivano gli slider.'
  if (riga.v === null || riga.a === null) return 'Ora scrivi velocita(t) e accelerazione(t) (step 5).'
  return 'Hai scritto tutti i metodi: cambia le condizioni iniziali con gli slider e premi ✓ Verifica.'
}

async function avvia() {
  if (stato.occupato) return
  stato.occupato = true
  aggiornaPulsanti()
  $('risultati-verifica').innerHTML = ''
  try {
    const { ok, voci } = await compila()
    if (!ok) {
      stato.dati = null
      stato.t = 0
      stato.messaggioPista = 'Il codice non compila: correggi gli errori e premi di nuovo ▶ Avvia simulazione.'
      fermaAnimazione()
      ridisegna()
      return false
    }
    stato.avvisiCompilazione = voci.filter(v => v.tipo === 'avviso')
    await simula()
    scriviStato(stato.ultimoErrore
      ? 'La simulazione non è partita: leggi il messaggio qui sotto.'
      : `Il codice compila. ${prossimoStep(stato.dati?.[0] ?? null, stato.setter)}`)
    stato.t = 0
    if (stato.dati) avviaAnimazione()
    return true
  } catch (e) {
    mostraMessaggi([{ tipo: 'errore', etichetta: 'Qualcosa è andato storto:', testo: e.message }])
    scriviStato('')
    return false
  } finally {
    stato.occupato = false
    aggiornaPulsanti()
  }
}

// ---------------------------------------------------------------------------------------
// Verifica

const SIMBOLI = { ok: '✓', errore: '✗', assente: '–', incerto: '?' }

function voceVerifica(esito, titolo, testo, messaggi = []) {
  const classe = { ok: 'ok', errore: 'errore', assente: '', incerto: 'avviso' }[esito]
  return `<div class="voce ${classe}"><span class="etichetta">${SIMBOLI[esito]} ${escape(titolo)}</span> ${escape(testo)}
    ${messaggi.length > 0 ? `<ul>${messaggi.map(m => `<li>${escape(m)}</li>`).join('')}</ul>` : ''}</div>`
}

async function verifica() {
  if (stato.occupato) return
  if (!stato.compilato || modificato()) {
    if (!await avvia()) return
  }
  stato.occupato = true
  aggiornaPulsanti()
  scriviStato('Verifico…')
  try {
    const casi = casiVerifica(stato.setter)
    const r = await compilatore.esegui(inputVerifica(casi))
    const problema = spiegaErroreEsecuzione(r)
    if (problema) {
      $('risultati-verifica').innerHTML = `<h2>Verifica</h2>${voceVerifica('errore', 'Errore:', problema)}`
      return
    }
    const { casi: output, setter } = leggiOutput(r.output)
    const codice = stato.codiceCompilato
    const pos = verificaMetodo('posizione', casi, output)
    const vel = verificaMetodo('velocita', casi, output)
    const acc = verificaMetodo('accelerazione', casi, output)
    const voci = []
    const esiti = []
    const aggiungi = (esito, ...resto) => { esiti.push(esito); voci.push(voceVerifica(esito, ...resto)) }
    const nonUsabile = () => `c'è nel codice, ma la pagina non riesce a usarlo: deve essere public e avere il tipo giusto.`

    // step 2: il costruttore si controlla attraverso posizione(t). Senza setter c'è solo il
    // caso con i valori del costruttore, e non si può capire se l'errore è lì o in posizione
    const soloCostruttore = casi.length === 1
    if (pos.stato === 'assente') aggiungi('incerto', 'Step 2 · costruttore', 'per controllarlo scrivi prima posizione(t).')
    else if (pos.colpa === 'costruttore') aggiungi('errore', 'Step 2 · costruttore', 'i valori iniziali non sono giusti.', pos.messaggi)
    else if (pos.stato === 'ok' || pos.colpa === 'setter') aggiungi('ok', 'Step 2 · costruttore', 'l\'oggetto parte da fermo nell\'origine con a = 1 m/s².')
    else if (soloCostruttore) aggiungi('errore', 'Step 2 e 3 · costruttore e posizione(t)', 'qualcosa non torna, ma l\'errore può essere nel costruttore o in posizione(t): ricontrolla entrambi. Quando avrai scritto i setter (step 4) la verifica saprà dirti dov\'è.', pos.messaggi)
    else aggiungi('incerto', 'Step 2 · costruttore', 'da ricontrollare dopo aver corretto posizione(t).')

    // step 3
    if (pos.stato === 'assente') aggiungi('assente', 'Step 3 · posizione(t)', scritto(codice, 'posizione') ? nonUsabile() : 'non l\'hai ancora scritto.')
    else if (pos.stato === 'ok' || pos.colpa) aggiungi('ok', 'Step 3 · posizione(t)', 'è corretto.')
    else if (!soloCostruttore) aggiungi('errore', 'Step 3 · posizione(t)', 'non è corretto.', pos.messaggi)

    // step 4
    const presenti = Object.entries(SETTER).filter(([k]) => setter?.[k]).map(([, n]) => n)
    const mancanti = Object.entries(SETTER).filter(([k]) => !setter?.[k]).map(([, n]) => n)
    const colpaSetter = [pos, vel, acc].find(m => m.colpa === 'setter')
    const posGiusta = pos.stato === 'ok' || pos.colpa === 'costruttore'
    if (presenti.length === 0) aggiungi('assente', 'Step 4 · setter', 'non li hai ancora scritti: gli slider restano bloccati.')
    else if (colpaSetter) aggiungi('errore', 'Step 4 · setter', 'qualcosa non va.', colpaSetter.messaggi)
    else if (posGiusta && mancanti.length === 0) aggiungi('ok', 'Step 4 · setter', 'funzionano tutti e tre.')
    else if (posGiusta) aggiungi('assente', 'Step 4 · setter', `quelli che hai scritto funzionano; mancano ${mancanti.join(' e ')}.`)
    else aggiungi('incerto', 'Step 4 · setter', 'da controllare dopo aver corretto gli step precedenti.')

    // step 5
    for (const [nome, ris] of [['velocita', vel], ['accelerazione', acc]]) {
      const titolo = `Step 5 · ${nome}(t)`
      if (ris.stato === 'assente') aggiungi('assente', titolo, scritto(codice, nome) ? nonUsabile() : 'non l\'hai ancora scritto.')
      else if (ris.stato === 'ok' || ris.colpa) aggiungi('ok', titolo, 'è corretto.')
      else aggiungi('errore', titolo, 'non è corretto.', ris.messaggi)
    }

    const errori = esiti.includes('errore')
    const conclusione = esiti.every(e => e === 'ok')
      ? 'Perfetto: tutti gli step sono completi e corretti!'
      : errori
        ? 'Correggi il codice e premi di nuovo ✓ Verifica.'
        : 'Quello che hai scritto finora è corretto: continua con lo step successivo.'
    $('risultati-verifica').innerHTML = `<h2>Verifica</h2>${voci.join('')}<div>${conclusione}</div>`
    scriviStato(errori
      ? 'La verifica ha trovato degli errori.'
      : esiti.every(e => e === 'ok') ? 'Verifica superata.' : 'Finora è tutto corretto.')
  } finally {
    stato.occupato = false
    aggiornaPulsanti()
  }
}

// ---------------------------------------------------------------------------------------
// Disegno e animazione

const puntatori = { x: null, v: null, a: null }
const conversioni = {}

const GRAFICI = [
  { campo: 'x', simbolo: 'x', titolo: 'Posizione x(t)', unita: 'm' },
  { campo: 'v', simbolo: 'v', titolo: 'Velocità v(t)', unita: 'm/s', metodo: 'velocita' },
  { campo: 'a', simbolo: 'a', titolo: 'Accelerazione a(t)', unita: 'm/s²', metodo: 'accelerazione' },
]

function messaggioGrafico(g) {
  if (!stato.dati) return g.campo === 'x' ? stato.messaggioPista : ''
  if (!g.metodo) return ''
  if (stato.codiceCompilato && scritto(stato.codiceCompilato, g.metodo))
    return `Hai scritto ${g.metodo}, ma la pagina non riesce a usarlo: controlla che sia public e che sia double ${g.metodo}(double t).`
  return `Step 5: scrivi il metodo double ${g.metodo}(double t) per vedere questo grafico.`
}

function ridisegna() {
  disegnaPista($('pista'), { dati: stato.dati, t: stato.t, messaggio: stato.messaggioPista })
  for (const g of GRAFICI) {
    conversioni[g.campo] = disegnaGrafico($(`grafico-${g.campo}`), {
      ...g, dati: stato.dati, t: stato.t, durata: DURATA,
      messaggio: messaggioGrafico(g), puntatore: puntatori[g.campo],
    })
  }
  $('tempo').value = stato.t
  $('val-t').textContent = `t = ${it(stato.t, 1)} s`
  $('play').textContent = stato.inRiproduzione ? '⏸' : '▶'
}

let ultimoFotogramma = null
function fotogramma(ora) {
  if (!stato.inRiproduzione) return
  if (ultimoFotogramma !== null) stato.t = Math.min(DURATA, stato.t + (ora - ultimoFotogramma) / 1000)
  ultimoFotogramma = ora
  if (stato.t >= DURATA) stato.inRiproduzione = false
  ridisegna()
  if (stato.inRiproduzione) requestAnimationFrame(fotogramma)
}

function avviaAnimazione() {
  if (!stato.dati) return
  if (stato.t >= DURATA) stato.t = 0
  stato.inRiproduzione = true
  ultimoFotogramma = null
  requestAnimationFrame(fotogramma)
}

function fermaAnimazione() {
  stato.inRiproduzione = false
  ridisegna()
}

// ---------------------------------------------------------------------------------------
// Eventi

$('avvia').addEventListener('click', avvia)
$('verifica').addEventListener('click', verifica)
editor.tastiera.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    avvia()
  }
})

$('ripristina').addEventListener('click', () => {
  if (confirm('Vuoi cancellare il tuo codice e ripartire dalla classe vuota?')) {
    editor.imposta(CODICE_INIZIALE)
    salva(CODICE_INIZIALE)
  }
})

$('play').addEventListener('click', () => stato.inRiproduzione ? fermaAnimazione() : avviaAnimazione())
$('tempo').addEventListener('input', () => {
  stato.inRiproduzione = false
  stato.t = Number($('tempo').value)
  ridisegna()
})

const UNITA = { x0: 'm', v0: 'm/s', a: 'm/s²' }
const mostraValore = id => { $(`val-${id}`).textContent = `${it(Number($(id).value), 1)} ${UNITA[id]}` }

// gli slider funzionano solo per i setter che lo studente ha scritto (step 4)
function aggiornaCursori(setter) {
  stato.setter = setter
  for (const id of ['x0', 'v0', 'a']) {
    const attivo = Boolean(setter?.[id])
    const cursore = $(id)
    const contenitore = cursore.closest('.cursore')
    if (!attivo && !cursore.disabled) {
      cursore.value = VALORI_COSTRUTTORE[id]
      mostraValore(id)
    }
    cursore.disabled = !attivo
    contenitore.classList.toggle('inattivo', !attivo)
    contenitore.dataset.suggerimento = setter
      ? `Scrivi prima i setter: manca ${SETTER[id]} (step 4).`
      : 'Scrivi prima i setter (step 4), poi premi ▶ Avvia simulazione.'
  }
  const tutti = setter && setter.x0 && setter.v0 && setter.a
  $('nota-cursori').textContent = tutti ? '' : 'Gli slider si attivano quando scrivi i setter (step 4).'
}

for (const id of ['x0', 'v0', 'a']) {
  mostraValore(id)
  $(id).addEventListener('input', () => {
    mostraValore(id)
    if (stato.compilato) simula()
  })
  // sul telefono il suggerimento compare toccando lo slider bloccato
  $(id).closest('.cursore').addEventListener('click', e => {
    const c = e.currentTarget
    if (!c.classList.contains('inattivo')) return
    c.classList.add('mostra')
    setTimeout(() => c.classList.remove('mostra'), 2500)
  })
}
aggiornaCursori(null)

for (const g of GRAFICI) {
  const canvas = $(`grafico-${g.campo}`)
  const posizione = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  canvas.addEventListener('pointermove', e => {
    puntatori[g.campo] = posizione(e)
    if (e.buttons === 1 && conversioni[g.campo]) {
      stato.inRiproduzione = false
      stato.t = conversioni[g.campo].tempoDaX(puntatori[g.campo].x)
    }
    if (!stato.inRiproduzione) ridisegna()
  })
  canvas.addEventListener('pointerleave', () => {
    puntatori[g.campo] = null
    if (!stato.inRiproduzione) ridisegna()
  })
  canvas.addEventListener('pointerdown', e => {
    if (!conversioni[g.campo]) return
    stato.inRiproduzione = false
    stato.t = conversioni[g.campo].tempoDaX(posizione(e).x)
    ridisegna()
  })
}

new ResizeObserver(() => ridisegna()).observe(document.querySelector('main'))
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ridisegna)
ridisegna()
aggiornaPulsanti()
