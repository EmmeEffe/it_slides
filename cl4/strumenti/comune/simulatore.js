// La logica comune delle pagine dei simulatori: editor, compilazione, esecuzione, slider
// legati ai setter, animazione, grafici e verifica. Ogni simulatore passa una configurazione
// (vedi moto/moto.js e parabolico/parabolico.js) e una pagina HTML con gli stessi id.
//
// Configurazione:
//   chiaveMemoria        dove salvare il codice nel browser
//   codiceIniziale       la classe vuota con i commenti degli step
//   sorgenteCompleto(c)  il programma completo (include + classe + main nascosto)
//   diagnostica          { classe, requisiti, problemi } per tradurre gli errori
//   cursori              [{ id, setter, iniziale, unita, cifre, step }] gli slider
//   inputSimulazione(v)  l'input del programma per i valori degli slider { id: numero }
//   leggiOutput(o)       → { casi, altro, setter }
//   messaggioIniziale    cosa mostrare nella scena prima di compilare
//   datiSimulazione(c)   dal primo caso → { dati, durata } oppure { dati: null, messaggio }
//   disegnaScena(canvas, { dati, t, messaggio })
//   grafici              [{ id, titolo, unita, serie: [{ campo, nome, colore }], messaggio(stato) }]
//   metodi               [{ nome, presente(riga), descrizione }] per avvisare se un metodo
//                        scritto non si riesce a usare
//   prossimoStep(riga, setter, codice)
//   verifica({ esegui, codice, setter }) → [{ esito, titolo, testo, messaggi }], esito tra
//                        ok, errore, assente, incerto e facoltativo (extra non fatto: va bene)
//   dopoSimulazione(stato)  facoltativo: aggiorna altre parti della pagina (es. un display)

import { Compilatore } from './compilatore/compilatore.js'
import { leggiDiagnostica, scritto, spiegaErroreEsecuzione } from './cpp.js'
import { creaEditor, memoria } from './editor.js'
import { disegnaGrafico, it } from './grafici.js'

const $ = id => document.getElementById(id)
const escape = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export function avviaSimulatore(cfg) {
  const stato = {
    compilato: false,       // c'è un programma compilato pronto da eseguire
    codiceCompilato: null,  // il codice di quel programma
    dati: null,             // righe dell'ultima simulazione
    durata: 10,             // secondi da animare
    messaggio: cfg.messaggioIniziale ?? 'Scrivi la classe e premi ▶ Avvia simulazione.',
    t: 0,
    inRiproduzione: false,
    occupato: false,        // compilazione o verifica in corso
    avvisiCompilazione: [], // avvisi dell'ultima compilazione, restano visibili
    setter: null,           // { id: true/false }: quali setter ha scritto lo studente
    ultimoErrore: null,
  }

  const salvataggio = memoria(cfg.chiaveMemoria)
  const editor = creaEditor($('editor'), salvataggio.leggi() ?? cfg.codiceIniziale, testo => {
    salvataggio.salva(testo)
    editor.segnaRighe([])
    aggiornaPulsanti()
  })

  const compilatore = new Compilatore(cfg.cartellaCompilatore ?? '../comune/compilatore/')

  // -------------------------------------------------------------------------------------
  // Preparazione del compilatore (la prima volta scarica circa 60 MB)

  const barra = $('avanzamento')
  const MB = n => it(n / 1e6, 0)
  let compilatorePronto = false
  const scriviStato = testo => { $('stato').textContent = testo }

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

  // -------------------------------------------------------------------------------------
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

  // -------------------------------------------------------------------------------------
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
    const r = await compilatore.compila(cfg.sorgenteCompleto(codice))
    const { errori, avvisi } = leggiDiagnostica(r.diagnostica, cfg.diagnostica)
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

  const valoriCursori = () => Object.fromEntries(cfg.cursori.map(c => [c.id, Number($(c.id).value)]))

  // metodi scritti nel codice che la pagina però non riesce a chiamare (es. private o con un
  // tipo sbagliato)
  function metodiNonUsabili(riga, setter) {
    const codice = stato.codiceCompilato
    const voci = []
    const avviso = testo => voci.push({ tipo: 'avviso', etichetta: 'Attenzione:', testo })
    for (const m of cfg.metodi) {
      if (riga && !m.presente(riga) && scritto(codice, m.nome))
        avviso(`Hai scritto ${m.nome}, ma la pagina non riesce a usarlo: ${m.descrizione}`)
    }
    for (const c of cfg.cursori) {
      if (setter && !setter[c.id] && scritto(codice, c.setter))
        avviso(`Hai scritto ${c.setter}, ma la pagina non riesce a usarlo: deve essere public e ricevere un double.`)
    }
    return voci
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
        const r = await compilatore.esegui(cfg.inputSimulazione(valoriCursori()))
        const problema = spiegaErroreEsecuzione(r)
        const { casi, altro, setter } = cfg.leggiOutput(r.output)
        const voci = [...stato.avvisiCompilazione]
        if (setter) aggiornaCursori(setter)
        stato.ultimoErrore = problema
        if (problema) {
          voci.push({ tipo: 'errore', etichetta: 'Errore durante l\'esecuzione:', testo: problema })
          stato.dati = null
          stato.messaggio = 'Il programma si è fermato con un errore: leggi il messaggio a sinistra.'
        } else {
          const d = cfg.datiSimulazione(casi[0] ?? [])
          stato.dati = d.dati
          if (d.dati) {
            stato.durata = d.durata
            stato.t = Math.min(stato.t, stato.durata)
          } else {
            stato.messaggio = d.messaggio
          }
          voci.push(...metodiNonUsabili(casi[0]?.[0], setter))
        }
        stato.primaRiga = casi[0]?.[0] ?? null
        cfg.dopoSimulazione?.(stato)
        mostraMessaggi(voci, altro)
        ridisegna()
      } while (simulazioneDaRifare)
    })()
    try { await simulazioneInCorso } finally { simulazioneInCorso = null }
  }

  async function avvia() {
    if (stato.occupato) return false
    stato.occupato = true
    aggiornaPulsanti()
    $('risultati-verifica').innerHTML = ''
    try {
      const { ok, voci } = await compila()
      if (!ok) {
        stato.dati = null
        stato.t = 0
        stato.messaggio = 'Il codice non compila: correggi gli errori e premi di nuovo ▶ Avvia simulazione.'
        fermaAnimazione()
        ridisegna()
        return false
      }
      stato.avvisiCompilazione = voci.filter(v => v.tipo === 'avviso')
      stato.t = 0
      await simula()
      scriviStato(stato.ultimoErrore
        ? 'La simulazione non è partita: leggi il messaggio qui sotto.'
        : `Il codice compila. ${cfg.prossimoStep(stato.primaRiga, stato.setter, stato.codiceCompilato)}`)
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

  // -------------------------------------------------------------------------------------
  // Verifica

  const SIMBOLI = { ok: '✓', errore: '✗', assente: '–', incerto: '?', facoltativo: '–' }
  const CLASSI = { ok: 'ok', errore: 'errore', assente: '', incerto: 'avviso', facoltativo: '' }

  const voceVerifica = ({ esito, titolo, testo, messaggi = [] }) =>
    `<div class="voce ${CLASSI[esito]}"><span class="etichetta">${SIMBOLI[esito]} ${escape(titolo)}</span> ${escape(testo)}
      ${messaggi.length > 0 ? `<ul>${messaggi.map(m => `<li>${escape(m)}</li>`).join('')}</ul>` : ''}</div>`

  async function verifica() {
    if (stato.occupato) return
    if (!stato.compilato || modificato()) {
      if (!await avvia()) return
    }
    stato.occupato = true
    aggiornaPulsanti()
    scriviStato('Verifico…')
    try {
      let erroreEsecuzione = null
      const esegui = async input => {
        const r = await compilatore.esegui(input)
        erroreEsecuzione ??= spiegaErroreEsecuzione(r)
        return cfg.leggiOutput(r.output)
      }
      const voci = await cfg.verifica({ esegui, codice: stato.codiceCompilato, setter: stato.setter })
      if (erroreEsecuzione) {
        $('risultati-verifica').innerHTML = `<h2>Verifica</h2>${voceVerifica({ esito: 'errore', titolo: 'Errore:', testo: erroreEsecuzione })}`
        scriviStato('La verifica ha trovato degli errori.')
        return
      }
      const esiti = voci.map(v => v.esito)
      const errori = esiti.includes('errore')
      const tuttoOk = esiti.every(e => e === 'ok' || e === 'facoltativo')
      const conclusione = tuttoOk
        ? (esiti.includes('facoltativo')
          ? 'Perfetto: tutti gli step sono completi e corretti! Se vuoi, prova anche l\'extra.'
          : 'Perfetto: tutti gli step sono completi e corretti!')
        : errori
          ? 'Correggi il codice e premi di nuovo ✓ Verifica.'
          : 'Quello che hai scritto finora è corretto: continua con lo step successivo.'
      $('risultati-verifica').innerHTML = `<h2>Verifica</h2>${voci.map(voceVerifica).join('')}<div>${conclusione}</div>`
      scriviStato(errori ? 'La verifica ha trovato degli errori.' : tuttoOk ? 'Verifica superata.' : 'Finora è tutto corretto.')
    } finally {
      stato.occupato = false
      aggiornaPulsanti()
    }
  }

  // -------------------------------------------------------------------------------------
  // Disegno e animazione

  const puntatori = {}
  const conversioni = {}

  function ridisegna() {
    cfg.disegnaScena($('scena'), { dati: stato.dati, t: stato.t, messaggio: stato.messaggio })
    for (const g of cfg.grafici) {
      conversioni[g.id] = disegnaGrafico($(g.id), {
        ...g, dati: stato.dati, t: stato.t, durata: stato.durata,
        messaggio: stato.dati ? g.messaggio(stato) : (g.principale ? stato.messaggio : ''),
        puntatore: puntatori[g.id],
      })
    }
    $('tempo').max = stato.durata
    $('tempo').value = stato.t
    $('val-t').textContent = `t = ${it(stato.t, stato.durata < 5 ? 2 : 1)} s`
    $('play').textContent = stato.inRiproduzione ? '⏸' : '▶'
  }

  let ultimoFotogramma = null
  function fotogramma(ora) {
    if (!stato.inRiproduzione) return
    if (ultimoFotogramma !== null) stato.t = Math.min(stato.durata, stato.t + (ora - ultimoFotogramma) / 1000)
    ultimoFotogramma = ora
    if (stato.t >= stato.durata) stato.inRiproduzione = false
    ridisegna()
    if (stato.inRiproduzione) requestAnimationFrame(fotogramma)
  }

  function avviaAnimazione() {
    if (!stato.dati) return
    if (stato.t >= stato.durata) stato.t = 0
    stato.inRiproduzione = true
    ultimoFotogramma = null
    requestAnimationFrame(fotogramma)
  }

  function fermaAnimazione() {
    stato.inRiproduzione = false
    ridisegna()
  }

  // -------------------------------------------------------------------------------------
  // Slider: funzionano solo per i setter che lo studente ha scritto

  const mostraValore = c => { $(`val-${c.id}`).textContent = `${it(Number($(c.id).value), c.cifre ?? 1)} ${c.unita}` }

  function aggiornaCursori(setter) {
    stato.setter = setter
    for (const c of cfg.cursori) {
      const attivo = Boolean(setter?.[c.id])
      const cursore = $(c.id)
      const contenitore = cursore.closest('.cursore')
      if (!attivo && !cursore.disabled) {
        cursore.value = c.iniziale
        mostraValore(c)
      }
      cursore.disabled = !attivo
      contenitore.classList.toggle('inattivo', !attivo)
      contenitore.dataset.suggerimento = setter
        ? `Scrivi prima i setter: manca ${c.setter} (step ${c.step}).`
        : `Scrivi prima i setter (step ${c.step}), poi premi ▶ Avvia simulazione.`
    }
    const tutti = setter && cfg.cursori.every(c => setter[c.id])
    $('nota-cursori').textContent = tutti ? '' : `Gli slider si attivano quando scrivi i setter (step ${cfg.cursori[0].step}).`
  }

  for (const c of cfg.cursori) {
    mostraValore(c)
    $(c.id).addEventListener('input', () => {
      mostraValore(c)
      if (stato.compilato) simula()
    })
    // sul telefono il suggerimento compare toccando lo slider bloccato
    $(c.id).closest('.cursore').addEventListener('click', e => {
      const el = e.currentTarget
      if (!el.classList.contains('inattivo')) return
      el.classList.add('mostra')
      setTimeout(() => el.classList.remove('mostra'), 2500)
    })
  }
  aggiornaCursori(null)

  // -------------------------------------------------------------------------------------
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
      editor.imposta(cfg.codiceIniziale)
      salvataggio.salva(cfg.codiceIniziale)
    }
  })

  $('play').addEventListener('click', () => stato.inRiproduzione ? fermaAnimazione() : avviaAnimazione())
  $('tempo').addEventListener('input', () => {
    stato.inRiproduzione = false
    stato.t = Number($('tempo').value)
    ridisegna()
  })

  for (const g of cfg.grafici) {
    const canvas = $(g.id)
    const posizione = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    canvas.addEventListener('pointermove', e => {
      puntatori[g.id] = posizione(e)
      if (e.buttons === 1 && conversioni[g.id]) {
        stato.inRiproduzione = false
        stato.t = conversioni[g.id].tempoDaX(puntatori[g.id].x)
      }
      if (!stato.inRiproduzione) ridisegna()
    })
    canvas.addEventListener('pointerleave', () => {
      puntatori[g.id] = null
      if (!stato.inRiproduzione) ridisegna()
    })
    canvas.addEventListener('pointerdown', e => {
      if (!conversioni[g.id]) return
      stato.inRiproduzione = false
      stato.t = conversioni[g.id].tempoDaX(posizione(e).x)
      ridisegna()
    })
  }

  new ResizeObserver(() => ridisegna()).observe(document.querySelector('main'))
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ridisegna)
  ridisegna()
  aggiornaPulsanti()
}
