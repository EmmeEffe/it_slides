// La pagina della cassaforte: lo studente scrive la classe Cassaforte e la usa dal
// tastierino; ogni azione mostra la chiamata di metodo e lo schema della memoria.

import { Compilatore } from '../comune/compilatore/compilatore.js'
import { scritto, spiegaErroreEsecuzione } from '../comune/cpp.js'
import { creaEditor, memoria } from '../comune/editor.js'
import { compilaConDiagnostica, escape, htmlMessaggi, preparaCompilatore, statoNonCompila } from '../comune/pagina.js'
import { analizzaClasse } from './analisi.js'
import {
  CLASSE, CODICE_INIZIALE, CODICE_PAGINA, DIAGNOSTICA, PROVE, confrontaProva, inputAzioni, leggiOutput,
  sorgenteCompleto,
} from './programma.js'
import { Schema } from './schema.js'

const $ = id => document.getElementById(id)

const METODI_ATTESI = [
  { nome: CLASSE, firma: `${CLASSE}(int codice)`, step: 'step 2' },
  { nome: 'isAperta', firma: 'bool isAperta()', step: 'step 3' },
  { nome: 'apri', firma: 'bool apri(int codice)', step: 'step 4' },
  { nome: 'chiudi', firma: 'void chiudi()', step: 'step 5' },
  { nome: 'isBloccata', firma: 'bool isBloccata()', step: 'step 6' },
  { nome: 'cambiaCodice', firma: 'bool cambiaCodice(int vecchio, int nuovo)', step: 'step 7' },
  { nome: 'getTentativiRimasti', firma: 'int getTentativiRimasti()', step: 'extra' },
]

const stato = {
  occupato: false,
  compilato: false,
  codiceEseguito: null,
  analisi: null,
  azioni: [],
  uscita: null,
  errore: null,
  avvisiCompilazione: [],
  digitato: '',
}

const salvataggio = memoria('it_slides.cl4.cassaforte.classe.v1')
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
const schema = new Schema($('schema'))

$('messaggi').addEventListener('click', e => {
  const b = e.target.closest('button.riga')
  if (b) editor.vaiARiga(Number(b.dataset.riga))
})

const modificato = () => stato.compilato && editor.valore() !== stato.codiceEseguito

function aggiornaPulsanti() {
  $('avvia').disabled = stato.occupato
  $('verifica').disabled = stato.occupato
  $('avvia').classList.toggle('da-rifare', modificato())
  if (!stato.occupato && modificato()) scriviStato('Hai modificato il codice: premi ▶ Crea la cassaforte per provarlo.')
}

// ---------------------------------------------------------------------------------------
// Esecuzione: il programma riparte da capo con tutte le azioni fatte finora

async function esegui() {
  const r = await compilatore.esegui(inputAzioni([CODICE_PAGINA], stato.azioni))
  stato.errore = spiegaErroreEsecuzione(r)
  stato.uscita = leggiOutput(r.output)
  const voci = [...stato.avvisiCompilazione]
  if (stato.errore) voci.push({ tipo: 'errore', etichetta: 'Errore durante l\'esecuzione:', testo: stato.errore })
  voci.push(...avvisiClasse())
  mostraMessaggi(voci, stato.uscita.altro)
  disegna()
}

function avvisiClasse() {
  const voci = []
  const avviso = testo => voci.push({ tipo: 'avviso', etichetta: 'Attenzione:', testo })
  const m = stato.uscita?.metodi
  if (m) {
    for (const a of METODI_ATTESI.slice(1)) {
      if (!m[a.nome] && scritto(stato.codiceEseguito, a.nome))
        avviso(`Hai scritto ${a.nome}, ma la pagina non riesce a usarlo: deve essere public e avere la forma ${a.firma}.`)
    }
  }
  if (stato.uscita && !stato.uscita.costruttore)
    avviso(`Manca il costruttore ${CLASSE}(int codice) (step 2): per ora la cassaforte viene creata senza codice e le variabili non hanno un valore deciso da te.`)
  for (const a of stato.analisi?.attributi ?? []) {
    if (a.accesso === 'public') avviso(`La variabile ${a.nome} è public: chiunque potrebbe leggerla o cambiarla da fuori. Spostala nella parte private.`)
  }
  for (const me of stato.analisi?.metodi ?? []) {
    if (me.accesso === 'public' && /^get.*(codice|password|segreto)/i.test(me.nome))
      avviso(`Con ${me.nome} chiunque può leggere il codice segreto: una cassaforte non dovrebbe averlo.`)
  }
  return voci
}

async function crea() {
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
    stato.analisi = analizzaClasse(codice, CLASSE)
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
    stato.digitato = ''
    await esegui()
    scriviStato(stato.errore ? 'La cassaforte si è bloccata con un errore: leggi il messaggio qui sotto.' : `Cassaforte creata. ${prossimoStep()}`)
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
  const u = stato.uscita
  const m = u?.metodi
  if (!m) return ''
  if (!stato.analisi?.attributi.length) return 'Inizia dichiarando le variabili (step 1).'
  if (!u.costruttore) return `Ora scrivi il costruttore ${CLASSE}(int codice) (step 2).`
  if (!m.isAperta) return 'Ora scrivi isAperta (step 3).'
  if (!m.apri) return 'Ora scrivi apri (step 4): si attiva il tastierino.'
  if (!m.chiudi) return 'Ora scrivi chiudi (step 5).'
  if (!m.isBloccata) return 'Ora fai il blocco e scrivi isBloccata (step 6).'
  if (!m.cambiaCodice) return 'Ora scrivi cambiaCodice (step 7).'
  if (!m.getTentativiRimasti) return 'Prova la cassaforte e premi ✓ Verifica. Se vuoi, fai l\'extra: getTentativiRimasti().'
  return 'Prova la cassaforte e premi ✓ Verifica.'
}

let inCoda = Promise.resolve()
function azione(a) {
  if (!stato.compilato || stato.occupato) return
  stato.azioni.push({ k: 0, ...a })
  inCoda = inCoda.then(esegui).catch(e => mostraMessaggi([{ tipo: 'errore', etichetta: 'Qualcosa è andato storto:', testo: e.message }]))
}

// ---------------------------------------------------------------------------------------
// Disegno

const SPENTA = 'Prima premi ▶ Crea la cassaforte.'

function blocca(el, attivo, suggerimento) {
  el.classList.toggle('inattivo', !attivo)
  el.dataset.suggerimento = suggerimento
  for (const x of el.querySelectorAll('button, input')) x.disabled = !attivo
}

function testoChiamata(a) {
  return a.tipo === 'apri' ? `c.apri(${a.codice})` : a.tipo === 'chiudi' ? 'c.chiudi()' : `c.cambiaCodice(${a.vecchio}, ${a.nuovo})`
}

function htmlChiamata(a, r, nuova = false) {
  const valore = typeof r === 'boolean' ? ` <span class="freccia">→</span> <span class="valore-${r}">${r}</span>` : ''
  return `<span class="${nuova ? 'nuova' : ''}">${escape(testoChiamata(a))}${a.tipo === 'chiudi' || typeof r !== 'boolean' ? ';' : ''}</span>${valore}`
}

function disegna() {
  const u = stato.compilato ? stato.uscita : null
  const m = u?.metodi ?? null
  const ultimo = stato.azioni.length - 1
  const s = u?.stati.get(`0 ${ultimo}`)

  // la cassaforte e le spie
  const aperta = m?.isAperta ? s?.aperta : null
  const bloccata = m?.isBloccata ? s?.bloccata : null
  $('cassa').classList.toggle('aperta', aperta === true)
  $('cassa').classList.toggle('ignota', aperta === null || aperta === undefined)
  blocca($('blocco-porta'), aperta !== null && aperta !== undefined, !u ? SPENTA : 'Scrivi isAperta (step 3) per vedere se è aperta.')
  blocca($('blocco-spia-aperta'), aperta !== null && aperta !== undefined, !u ? SPENTA : 'Scrivi isAperta (step 3).')
  $('spia-aperta').classList.toggle('accesa', aperta === true)
  blocca($('blocco-spia-bloccata'), bloccata !== null && bloccata !== undefined, !u ? SPENTA : 'Scrivi isBloccata (step 6).')
  $('spia-bloccata').classList.toggle('accesa', bloccata === true)
  const rimasti = m?.getTentativiRimasti ? s?.rimasti : null
  blocca($('blocco-tentativi'), rimasti !== null && rimasti !== undefined, !u ? SPENTA : 'Extra: scrivi getTentativiRimasti().')
  $('tentativi').textContent = `Tentativi rimasti: ${rimasti ?? '?'}`

  // comandi
  blocca($('blocco-tastierino'), Boolean(m?.apri), !u ? SPENTA : 'Scrivi apri (step 4) per usare il tastierino.')
  blocca($('blocco-chiudi'), Boolean(m?.chiudi), !u ? SPENTA : 'Scrivi chiudi (step 5).')
  blocca($('blocco-cambia'), Boolean(m?.cambiaCodice), !u ? SPENTA : 'Scrivi cambiaCodice (step 7).')
  $('digitato').textContent = stato.digitato

  // chiamata e storia
  const creazione = u && !u.costruttore ? `${CLASSE} c;` : `${CLASSE} c(${CODICE_PAGINA});`
  const ultima = stato.azioni.at(-1)
  const r = u?.risultati.get(`0 ${ultimo}`)
  $('chiamata').innerHTML = ultima && u
    ? htmlChiamata(ultima, r, true)
    : `<span class="commento">${u ? `${escape(creazione)}  // creata: usa il tastierino` : 'Quando usi la cassaforte, qui vedi il metodo che viene chiamato.'}</span>`
  const righe = u ? [`<li>${escape(creazione)} <span class="commento">// creata</span></li>`] : []
  stato.azioni.forEach((a, j) => {
    const sj = u?.stati.get(`0 ${j}`)
    const nota = m?.isAperta && sj?.aperta !== null && sj?.aperta !== undefined
      ? ` <span class="commento">// ${sj.bloccata ? 'bloccata' : sj.aperta ? 'aperta' : 'chiusa'}</span>` : ''
    righe.push(`<li>${htmlChiamata(a, u?.risultati.get(`0 ${j}`))}${nota}</li>`)
  })
  $('storia').innerHTML = righe.reverse().join('')

  // schema della memoria
  schema.disegna({
    analisi: stato.analisi,
    valori: u?.memoria.get(`0 ${ultimo}`) ?? null,
    prima: ultimo >= 0 ? u?.memoria.get(`0 ${ultimo - 1}`) ?? null : null,
    attesi: METODI_ATTESI,
    creazione,
    chiamata: ultima && u ? testoChiamata(ultima) + ';' : null,
    metodoChiamato: ultima && u ? { apri: 'apri', chiudi: 'chiudi', cambia: 'cambiaCodice' }[ultima.tipo] : (u ? CLASSE : null),
  })
}

// tastierino
$('tastierino').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'C']
  .map(t => `<button type="button" data-tasto="${t}" disabled>${t}</button>`).join('') +
  '<button type="button" class="primario apri" data-tasto="apri" disabled>Apri</button>'
$('tastierino').addEventListener('click', e => {
  const t = e.target.closest('button[data-tasto]')?.dataset.tasto
  if (!t) return
  if (t === 'apri') {
    azione({ tipo: 'apri', codice: Number(stato.digitato || 0) })
    stato.digitato = ''
  } else if (t === '⌫') stato.digitato = stato.digitato.slice(0, -1)
  else if (t === 'C') stato.digitato = ''
  else if (stato.digitato.length < 6) stato.digitato += t
  $('digitato').textContent = stato.digitato
})
document.addEventListener('keydown', e => {
  // si può scrivere il codice anche con la tastiera, se non si sta scrivendo altrove
  if (!stato.compilato || !stato.uscita?.metodi?.apri) return
  if (e.target.closest('.CodeMirror, textarea, input')) return
  if (/^\d$/.test(e.key) && stato.digitato.length < 6) stato.digitato += e.key
  else if (e.key === 'Backspace') stato.digitato = stato.digitato.slice(0, -1)
  else if (e.key === 'Enter' && stato.digitato) { azione({ tipo: 'apri', codice: Number(stato.digitato) }); stato.digitato = '' }
  else return
  $('digitato').textContent = stato.digitato
})
$('chiudi').addEventListener('click', () => azione({ tipo: 'chiudi' }))
$('cambia').addEventListener('click', () => {
  const vecchio = Number($('vecchio').value || 0)
  const nuovo = Number($('nuovo').value || 0)
  azione({ tipo: 'cambia', vecchio, nuovo })
})
$('ricrea').addEventListener('click', () => {
  if (!stato.compilato) return
  stato.azioni = []
  stato.digitato = ''
  inCoda = inCoda.then(esegui)
})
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
    if (!await crea()) return
  }
  stato.occupato = true
  aggiornaPulsanti()
  scriviStato('Verifico…')
  try {
    const esiti = {}
    const rimasti = {}
    let m = null
    let costruttore = false
    for (const p of PROVE) {
      const r = await compilatore.esegui(inputAzioni(p.codici, p.azioni))
      const u = leggiOutput(r.output)
      m ??= u.metodi
      costruttore = u.costruttore
      const errore = spiegaErroreEsecuzione(r)
      esiti[p.id] = errore ? { ok: false, problema: `il programma si è fermato con un errore (${errore})` } : confrontaProva(p, u)
      rimasti[p.id] = errore ? esiti[p.id] : confrontaProva(p, u, { soloRimasti: true })
    }
    m ??= {}
    const html = []
    const lista = []
    const aggiungi = (esito, ...resto) => { lista.push(esito); html.push(voce(esito, ...resto)) }
    const fallite = step => PROVE.filter(p => p.step === step && !esiti[p.id].ok).map(p => `Prova «${p.nome}»: ${esiti[p.id].problema}`)

    // step 1
    const attributi = stato.analisi?.attributi ?? []
    const pubbliche = attributi.filter(a => a.accesso === 'public')
    const prima = stato.codiceEseguito.split(new RegExp(`\\b(class|struct)\\s+${CLASSE}\\b`))[0].replace(/\/\/.*$/gm, '')
    if (attributi.length === 0 && /\b(int|bool|double|string)\s+\w+\s*[;=,]/.test(prima))
      aggiungi('errore', 'Step 1 · le variabili', 'sono dichiarate fuori dalla classe.', ['Così non appartengono a nessuna cassaforte e tutte le casseforti le condividono: spostale dentro la classe, nella parte private.'])
    else if (attributi.length === 0) aggiungi('assente', 'Step 1 · le variabili', 'non ne vedo ancora.')
    else if (pubbliche.length) aggiungi('errore', 'Step 1 · le variabili', `${pubbliche.map(a => a.nome).join(', ')} ${pubbliche.length === 1 ? 'è public' : 'sono public'}: chiunque potrebbe leggere o cambiare il codice da fuori.`, ['Sposta le variabili nella parte private.'])
    else aggiungi('ok', 'Step 1 · le variabili', 'sono tutte private.')

    // step 2
    if (!costruttore) aggiungi('assente', 'Step 2 · costruttore', `manca ${CLASSE}(int codice).`)
    else if (!m.isAperta && !m.isBloccata) aggiungi('incerto', 'Step 2 · costruttore', 'c\'è; si controlla quando scrivi isAperta (step 3).')
    else if (esiti.creata.ok) aggiungi('ok', 'Step 2 · costruttore', 'la cassaforte parte chiusa e non bloccata.')
    else aggiungi('errore', 'Step 2 · costruttore', 'i valori iniziali non sono giusti.', fallite(2))

    // step 3
    aggiungi(m.isAperta ? 'ok' : 'assente', 'Step 3 · isAperta', m.isAperta ? 'c\'è.' : 'non l\'hai ancora scritto.')

    // step 4-7: ognuno con le sue prove
    const passi = [
      [4, 'apri', 'apre solo con il codice giusto.'],
      [5, 'chiudi', 'chiude la cassaforte.'],
      [6, 'isBloccata', 'si blocca dopo 3 tentativi sbagliati di fila.'],
      [7, 'cambiaCodice', 'cambia il codice solo quando deve.'],
    ]
    for (const [step, nome, bene] of passi) {
      const titolo = `Step ${step} · ${nome}`
      if (!m[nome]) { aggiungi('assente', titolo, 'non l\'hai ancora scritto.'); continue }
      const f = fallite(step)
      if (f.length === 0) aggiungi(m.isAperta ? 'ok' : 'incerto', titolo, m.isAperta ? bene : 'restituisce i valori giusti; scrivi isAperta per controllare anche se apre davvero.')
      else {
        if (step === 6 && fallite(6).some(x => x.includes('azzerano')))
          f.push('Quando la cassaforte si apre con il codice giusto, il conteggio dei tentativi sbagliati deve tornare a 0: il blocco scatta dopo 3 errori di fila.')
        aggiungi('errore', titolo, 'non è corretto.', f)
      }
    }

    // più oggetti: ognuno con il suo stato
    if (m.apri && m.isAperta) {
      const f = fallite('oggetti')
      if (f.length === 0) aggiungi('ok', 'Due casseforti', 'ognuna ha il suo codice e il suo stato.')
      else aggiungi('errore', 'Due casseforti', 'aprendone una succede qualcosa anche all\'altra.', [...f, 'Le variabili devono stare dentro la classe: se sono fuori, tutte le casseforti le condividono.'])
    }

    // extra
    if (!m.getTentativiRimasti) aggiungi('facoltativo', 'Extra · getTentativiRimasti', 'non l\'hai scritto (è facoltativo).')
    else {
      // conta solo nelle prove in cui il resto della cassaforte funziona
      const buone = PROVE.filter(p => esiti[p.id].ok)
      const f = buone.filter(p => !rimasti[p.id].ok).slice(0, 2).map(p => `Prova «${p.nome}»: ${rimasti[p.id].problema}`)
      if (buone.length === 0) aggiungi('incerto', 'Extra · getTentativiRimasti', 'da controllare dopo aver corretto gli step precedenti.')
      else aggiungi(f.length ? 'errore' : 'ok', 'Extra · getTentativiRimasti', f.length ? 'non è corretto.' : 'è corretto.', f)
    }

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

$('avvia').addEventListener('click', crea)
$('verifica').addEventListener('click', verifica)
editor.tastiera.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    crea()
  }
})
$('ripristina').addEventListener('click', () => {
  if (confirm('Vuoi cancellare il tuo codice e ripartire dalla classe vuota?')) {
    editor.imposta(CODICE_INIZIALE)
    salvataggio.salva(CODICE_INIZIALE)
  }
})

stato.analisi = analizzaClasse(editor.valore(), CLASSE)
disegna()
aggiornaPulsanti()
