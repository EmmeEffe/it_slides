// Il foglio della tartaruga: disegna e anima i comandi letti dall'output del programma.
// Il foglio va da -300 a 300 in orizzontale e in verticale, con la y verso l'alto, ed è
// sempre bianco (anche in modalità scura), come un vero foglio.

const LATO = 600
const SFONDO = '#ffffff', GRIGLIA = '#eef0f3', ASSI = '#c9ced6', NUMERI = '#9ca3af'
const SAGOMA = '#93c5fd', MANCANTE = '#dc2626', EXTRA = '#ea580c', TARTARUGA = '#16a34a'

export const VELOCITA = [
  { nome: 'lenta', passi: 120, gradi: 180 },
  { nome: 'normale', passi: 350, gradi: 540 },
  { nome: 'veloce', passi: 1200, gradi: 1800 },
  { nome: 'velocissima', passi: 5000, gradi: 7200 },
  { nome: 'istantanea', passi: Infinity, gradi: Infinity },
]

export class Foglio {
  constructor(canvas, { suAggiorna } = {}) {
    this.canvas = canvas
    this.suAggiorna = suAggiorna ?? (() => {})
    this.sotto = document.createElement('canvas')   // foglio, griglia e sagoma
    this.inchiostro = document.createElement('canvas') // linee già disegnate
    this.azioni = []
    this.sagoma = null
    this.confronto = null
    this.velocita = VELOCITA[2]
    this.inRiproduzione = false
    this.riparti()
    new ResizeObserver(() => this.ridimensiona()).observe(canvas)
  }

  // --- coordinate: dal foglio (unità della tartaruga) ai pixel della canvas
  get scala() { return this.dimensione / LATO }
  px(x) { return (x + LATO / 2) * this.scala }
  py(y) { return (LATO / 2 - y) * this.scala }

  ridimensiona() {
    const dpr = window.devicePixelRatio || 1
    this.dimensione = this.canvas.clientWidth
    for (const c of [this.canvas, this.sotto, this.inchiostro]) {
      c.width = Math.round(this.dimensione * dpr)
      c.height = Math.round(this.dimensione * dpr)
      c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    this.disegnaSotto()
    this.ridisegnaInchiostro()
    this.disegna()
  }

  // --- dati

  // trasforma gli eventi del programma in azioni da animare, una dopo l'altra
  imposta(eventi) {
    const stati = new Map()
    const azioni = []
    const copie = new Set()
    for (const e of eventi) {
      // le copie spariscono quando finisce la funzione che le ha ricevute; la tartaruga del
      // main invece resta sul foglio anche dopo la fine del programma
      if (e.tipo === 'copia') { copie.add(e.id); continue }
      if (e.tipo === 'x') { if (copie.has(e.id)) azioni.push({ tipo: 'x', id: e.id }); continue }
      if (e.tipo === 't') {
        const prima = stati.get(e.id)
        const s = { x: e.x, y: e.y, dir: e.dir, penna: prima?.penna ?? true, colore: prima?.colore ?? '#111827', spessore: prima?.spessore ?? 2 }
        stati.set(e.id, s)
        azioni.push({ tipo: 't', id: e.id, x: e.x, y: e.y, dir: e.dir })
        continue
      }
      const s = stati.get(e.id)
      if (!s) continue
      if (e.tipo === 'v') {
        azioni.push({ tipo: 'v', id: e.id, x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, disegna: e.penna, colore: s.colore, spessore: s.spessore, dir: s.dir })
        s.x = e.x2
        s.y = e.y2
      } else if (e.tipo === 'r') {
        azioni.push({ tipo: 'r', id: e.id, x: s.x, y: s.y, da: s.dir, a: s.dir + e.gradi })
        s.dir += e.gradi
      } else if (e.tipo === 'p') {
        s.penna = e.penna
        azioni.push({ tipo: 'p', id: e.id, penna: e.penna })
      } else if (e.tipo === 'c') {
        s.colore = e.colore
        azioni.push({ tipo: 'c', id: e.id, colore: e.colore })
      } else if (e.tipo === 'w') {
        s.spessore = e.spessore
      } else if (e.tipo === 'o') {
        azioni.push({ tipo: 'o', id: e.id, x: e.x, y: e.y, raggio: e.raggio, disegna: e.penna, colore: s.colore, spessore: s.spessore, dir: s.dir })
      }
    }
    this.azioni = azioni
    this.confronto = null
    this.riparti()
  }

  impostaSagoma(sagoma) {
    this.sagoma = sagoma
    this.disegnaSotto()
    this.disegna()
  }

  impostaConfronto(confronto) {
    this.confronto = confronto
    this.disegna()
  }

  durata(a) {
    if (a.tipo === 'v') return Math.hypot(a.x2 - a.x1, a.y2 - a.y1) / this.velocita.passi
    if (a.tipo === 'r') return Math.abs(a.a - a.da) / this.velocita.gradi
    if (a.tipo === 'o') return a.disegna ? 2 * Math.PI * a.raggio / this.velocita.passi : 0
    return 0
  }

  // --- riproduzione

  riparti() {
    this.fatte = 0        // azioni completate
    this.frazione = 0     // avanzamento dell'azione in corso (da 0 a 1)
    this.tartarughe = new Map()
    this.inchiostrate = 0
    if (this.dimensione) {
      this.inchiostro.getContext('2d').clearRect(0, 0, this.dimensione, this.dimensione)
      this.disegna()
    }
  }

  completa(a) {
    if (a.tipo === 't') {
      const prima = this.tartarughe.get(a.id)
      this.tartarughe.set(a.id, { x: a.x, y: a.y, dir: a.dir, penna: prima?.penna ?? true, colore: prima?.colore ?? '#111827' })
      return
    }
    if (a.tipo === 'x') { this.tartarughe.delete(a.id); return }
    const t = this.tartarughe.get(a.id)
    if (!t) return
    if (a.tipo === 'v') { t.x = a.x2; t.y = a.y2 }
    if (a.tipo === 'r') t.dir = a.a
    if (a.tipo === 'p') t.penna = a.penna
    if (a.tipo === 'c') t.colore = a.colore
  }

  // fa avanzare la riproduzione di "secondi"; restituisce true se non è finita
  avanza(secondi) {
    while (this.fatte < this.azioni.length) {
      const a = this.azioni[this.fatte]
      const d = this.durata(a)
      const resto = d * (1 - this.frazione)
      if (secondi < resto && Number.isFinite(d)) {
        this.frazione += secondi / d
        return true
      }
      secondi -= Number.isFinite(resto) ? resto : 0
      this.completa(a)
      this.fatte++
      this.frazione = 0
    }
    return false
  }

  vaiAllaFine() {
    this.inRiproduzione = false
    this.avanza(Infinity)
    for (; this.fatte < this.azioni.length; this.fatte++) this.completa(this.azioni[this.fatte])
    this.disegna()
  }

  play() {
    if (this.fatte >= this.azioni.length) this.riparti()
    this.inRiproduzione = true
    let ultimo = null
    const fotogramma = ora => {
      if (!this.inRiproduzione) return
      const dt = ultimo === null ? 0 : (ora - ultimo) / 1000
      ultimo = ora
      const continua = !Number.isFinite(this.velocita.passi) ? this.avanza(Infinity) : this.avanza(Math.min(dt, 0.1))
      if (!continua) this.inRiproduzione = false
      this.disegna()
      if (this.inRiproduzione) requestAnimationFrame(fotogramma)
    }
    requestAnimationFrame(fotogramma)
  }

  pausa() {
    this.inRiproduzione = false
    this.disegna()
  }

  get finito() { return this.fatte >= this.azioni.length }

  // --- disegno

  disegnaSotto() {
    if (!this.dimensione) return
    const ctx = this.sotto.getContext('2d')
    const S = this.dimensione
    ctx.fillStyle = SFONDO
    ctx.fillRect(0, 0, S, S)
    ctx.lineWidth = 1
    for (let v = -LATO / 2; v <= LATO / 2; v += 50) {
      ctx.strokeStyle = v === 0 ? ASSI : GRIGLIA
      ctx.beginPath()
      ctx.moveTo(this.px(v), 0); ctx.lineTo(this.px(v), S)
      ctx.moveTo(0, this.py(v)); ctx.lineTo(S, this.py(v))
      ctx.stroke()
    }
    ctx.fillStyle = NUMERI
    ctx.font = '11px system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    for (let v = -200; v <= 200; v += 100) {
      if (v === 0) continue
      ctx.fillText(String(v), this.px(v) + 3, this.py(0) + 3)
      ctx.fillText(String(v), this.px(0) + 3, this.py(v) + 3)
    }
    ctx.fillText('0', this.px(0) + 3, this.py(0) + 3)

    // la sagoma della sfida, azzurra e tratteggiata
    if (this.sagoma) {
      ctx.strokeStyle = SAGOMA
      ctx.lineWidth = Math.max(2, 4 * this.scala)
      ctx.lineCap = 'round'
      ctx.setLineDash([6, 5])
      ctx.beginPath()
      for (const l of this.sagoma.linee) { ctx.moveTo(this.px(l.x1), this.py(l.y1)); ctx.lineTo(this.px(l.x2), this.py(l.y2)) }
      ctx.stroke()
      for (const c of this.sagoma.cerchi) {
        ctx.beginPath()
        ctx.arc(this.px(c.x), this.py(c.y), c.raggio * this.scala, 0, 2 * Math.PI)
        ctx.stroke()
      }
      ctx.setLineDash([])
    }
  }

  // linea o cerchio completo o fino a "frazione"
  traccia(ctx, a, frazione = 1) {
    if (!a.disegna) return
    ctx.strokeStyle = a.colore
    ctx.lineWidth = Math.max(1, a.spessore * this.scala)
    ctx.lineCap = 'round'
    ctx.beginPath()
    if (a.tipo === 'v') {
      ctx.moveTo(this.px(a.x1), this.py(a.y1))
      ctx.lineTo(this.px(a.x1 + (a.x2 - a.x1) * frazione), this.py(a.y1 + (a.y2 - a.y1) * frazione))
    } else {
      // il cerchio parte dalla direzione della tartaruga; in canvas gli angoli girano al contrario
      const inizio = -a.dir * Math.PI / 180
      ctx.arc(this.px(a.x), this.py(a.y), a.raggio * this.scala, inizio, inizio - 2 * Math.PI * frazione, true)
    }
    ctx.stroke()
  }

  ridisegnaInchiostro() {
    this.inchiostrate = 0
    if (!this.dimensione) return
    this.inchiostro.getContext('2d').clearRect(0, 0, this.dimensione, this.dimensione)
  }

  disegna() {
    if (!this.dimensione) return
    const ctx = this.canvas.getContext('2d')
    const S = this.dimensione

    // aggiunge all'inchiostro le azioni completate dall'ultima volta
    const ink = this.inchiostro.getContext('2d')
    for (; this.inchiostrate < this.fatte; this.inchiostrate++) {
      const a = this.azioni[this.inchiostrate]
      if (a.tipo === 'v' || a.tipo === 'o') this.traccia(ink, a)
    }

    ctx.clearRect(0, 0, S, S)
    ctx.drawImage(this.sotto, 0, 0, S, S)
    ctx.drawImage(this.inchiostro, 0, 0, S, S)

    // l'azione in corso, a metà
    const corrente = this.azioni[this.fatte]
    const posizioni = new Map([...this.tartarughe].map(([id, t]) => [id, { ...t }]))
    if (corrente && this.frazione > 0) {
      const t = posizioni.get(corrente.id)
      if (corrente.tipo === 'v') {
        this.traccia(ctx, corrente, this.frazione)
        if (t) { t.x = corrente.x1 + (corrente.x2 - corrente.x1) * this.frazione; t.y = corrente.y1 + (corrente.y2 - corrente.y1) * this.frazione }
      } else if (corrente.tipo === 'r' && t) {
        t.dir = corrente.da + (corrente.a - corrente.da) * this.frazione
      } else if (corrente.tipo === 'o') {
        this.traccia(ctx, corrente, this.frazione)
      }
    }

    // risultato del controllo della sfida: in rosso ciò che manca, in arancione ciò che è in più
    if (this.confronto) {
      ctx.globalAlpha = 0.75
      for (const [punti, colore] of [[this.confronto.mancanti, MANCANTE], [this.confronto.extra, EXTRA]]) {
        ctx.fillStyle = colore
        for (const p of punti) {
          ctx.beginPath()
          ctx.arc(this.px(p.x), this.py(p.y), 2, 0, 2 * Math.PI)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    for (const t of posizioni.values()) this.disegnaTartaruga(ctx, t)
    this.suAggiorna(this.statoAttuale(posizioni))
  }

  disegnaTartaruga(ctx, t) {
    const X = this.px(t.x), Y = this.py(t.y)
    const r = -t.dir * Math.PI / 180
    const punta = 13, lato = 8
    ctx.save()
    ctx.translate(X, Y)
    ctx.rotate(r)
    ctx.beginPath()
    ctx.moveTo(punta, 0)
    ctx.lineTo(-lato, lato)
    ctx.lineTo(-lato / 2, 0)
    ctx.lineTo(-lato, -lato)
    ctx.closePath()
    ctx.lineWidth = 2
    ctx.strokeStyle = '#14532d'
    ctx.fillStyle = t.penna ? TARTARUGA : '#ffffff'
    ctx.fill()
    ctx.stroke()
    // un puntino del colore della penna
    ctx.fillStyle = t.colore
    ctx.beginPath()
    ctx.arc(-1, 0, 2.5, 0, 2 * Math.PI)
    ctx.fill()
    ctx.restore()
  }

  statoAttuale(posizioni) {
    const corrente = this.azioni[Math.min(this.fatte, this.azioni.length - 1)]
    const id = corrente?.id ?? 0
    const t = posizioni.get(id) ?? posizioni.values().next().value
    return {
      tartaruga: t ? { ...t, dir: ((t.dir % 360) + 360) % 360 } : null,
      quante: posizioni.size,
      fatte: this.fatte,
      totale: this.azioni.length,
      inRiproduzione: this.inRiproduzione,
    }
  }
}
