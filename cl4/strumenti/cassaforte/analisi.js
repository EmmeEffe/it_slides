// Analisi (approssimata) della classe scritta dallo studente, per lo schema della memoria:
// quali variabili ha e se sono private o public, quali metodi ha e quali variabili ognuno
// legge o modifica. Non è un compilatore: guarda il testo, e basta per codice da scuola.

const TIPI_SEMPLICI = /^(?:unsigned\s+|signed\s+|long\s+|short\s+)*(int|double|float|bool|char|long|short|string|std::string|unsigned)$/

function senzaCommentiEStringhe(codice) {
  return codice
    .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/.*$/gm, '')
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
}

// spezza "a = 1, b[3], c" ai livelli più esterni
function dividiVirgole(testo) {
  const parti = []
  let livello = 0, attuale = ''
  for (const ch of testo) {
    if ('([{<'.includes(ch)) livello++
    if (')]}>'.includes(ch)) livello--
    if (ch === ',' && livello === 0) { parti.push(attuale); attuale = '' } else attuale += ch
  }
  if (attuale.trim()) parti.push(attuale)
  return parti
}

function togliEtichette(testo, accesso) {
  let t = testo
  let m
  while ((m = t.match(/^\s*(public|private|protected)\s*:/))) {
    accesso = m[1] === 'public' ? 'public' : 'private'
    t = t.slice(m[0].length)
  }
  return { testo: t.trim(), accesso }
}

// { trovata, attributi: [{ nome, tipo, accesso, vettore, semplice }], metodi: [{ nome, firma,
//   accesso, costruttore, legge: [], scrive: [] }] }
export function analizzaClasse(codice, nomeClasse) {
  const c = senzaCommentiEStringhe(codice)
  const inizio = c.match(new RegExp(`\\b(class|struct)\\s+${nomeClasse}\\b[^{;]*\\{`))
  if (!inizio) return { trovata: false, attributi: [], metodi: [] }
  let accesso = inizio[1] === 'struct' ? 'public' : 'private'
  const attributi = []
  const metodiGrezzi = []
  let i = inizio.index + inizio[0].length
  let testo = ''
  while (i < c.length) {
    const ch = c[i]
    if (ch === '}') break // fine della classe
    if (ch === ';') {
      const e = togliEtichette(testo, accesso)
      accesso = e.accesso
      testo = ''
      i++
      if (!e.testo || e.testo.includes('(')) continue // vuota o prototipo di metodo
      const m = e.testo.match(/^(?:static\s+)?(?:const\s+)?((?:unsigned\s+|signed\s+|long\s+|short\s+)*[\w:]+(?:\s*<[^>]*>)?)\s+([\s\S]+)$/)
      if (!m) continue
      for (const parte of dividiVirgole(m[2])) {
        const n = parte.trim().match(/^\*?\s*(\w+)\s*(\[[^\]]*\])?/)
        if (n) attributi.push({ nome: n[1], tipo: m[1].replace(/\s+/g, ' '), accesso, vettore: Boolean(n[2]), semplice: !n[2] && TIPI_SEMPLICI.test(m[1].trim()) })
      }
      continue
    }
    if (ch === '{') {
      // corpo di un metodo: fino alla graffa che lo chiude
      const e = togliEtichette(testo, accesso)
      accesso = e.accesso
      let livello = 1
      let j = i + 1
      while (j < c.length && livello > 0) {
        if (c[j] === '{') livello++
        if (c[j] === '}') livello--
        j++
      }
      metodiGrezzi.push({ intestazione: e.testo, corpo: c.slice(i + 1, j - 1), accesso })
      testo = ''
      i = j
      continue
    }
    testo += ch
    i++
  }

  const nomi = attributi.map(a => a.nome)
  const metodi = metodiGrezzi.map(({ intestazione, corpo, accesso }) => {
    const nome = intestazione.match(/(~?\w+)\s*\(/)?.[1] ?? '?'
    const costruttore = nome === nomeClasse
    const parentesi = intestazione.indexOf('(')
    // la parentesi che chiude la lista dei parametri (dopo ci può essere ": codice(c), ...")
    let chiusa = parentesi
    for (let livello = 0; chiusa < intestazione.length; chiusa++) {
      if (intestazione[chiusa] === '(') livello++
      if (intestazione[chiusa] === ')' && --livello === 0) break
    }
    const parametri = intestazione.slice(parentesi + 1, chiusa)
    const nomiParametri = dividiVirgole(parametri).map(p => p.trim().match(/(\w+)\s*(=.*)?$/)?.[1]).filter(Boolean)
    // lista di inizializzazione del costruttore: Cassaforte(int c) : codice(c), aperta(false)
    const inizializzati = (intestazione.slice(chiusa + 1).match(/^\s*:(.*)$/s)?.[1] ?? '')
      .split(/,(?![^(]*\))/).map(p => p.trim().match(/^(\w+)\s*[({]/)?.[1]).filter(Boolean)
    const firma = intestazione.slice(0, chiusa + 1).replace(/\s+/g, ' ').trim()
    const scrive = new Set(inizializzati.filter(n => nomi.includes(n)))
    const legge = new Set()
    for (const a of nomi) {
      // un parametro con lo stesso nome nasconde la variabile (a meno di this->)
      const nascosta = nomiParametri.includes(a)
      const rif = nascosta ? `this\\s*->\\s*${a}` : `(?:this\\s*->\\s*)?\\b${a}`
      const scrittura = new RegExp(`${rif}\\s*(?:\\[[^\\]]*\\]\\s*)?(?:=(?!=)|\\+=|-=|\\*=|/=|%=|\\+\\+|--)|(?:\\+\\+|--)\\s*${rif}\\b`, 'g')
      if (scrittura.test(corpo)) scrive.add(a)
      const resto = corpo.replace(scrittura, ' ')
      if (new RegExp(`${rif}\\b`).test(resto)) legge.add(a)
    }
    return { nome, firma, accesso, costruttore, parametri: nomiParametri, legge: [...legge], scrive: [...scrive] }
  })
  return { trovata: true, attributi, metodi }
}
