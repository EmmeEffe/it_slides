// Disegno su canvas: la pista con l'oggetto che si muove e i grafici x(t), v(t), a(t).

const it = (n, cifre = 2) => n.toLocaleString('it-IT', { maximumFractionDigits: cifre })

function colori() {
  const s = getComputedStyle(document.documentElement)
  const v = nome => s.getPropertyValue(nome).trim()
  return {
    testo: v('--testo'), tenue: v('--tenue'), griglia: v('--griglia'), assi: v('--assi'),
    carta: v('--carta'), x: v('--serie-x'), v: v('--serie-v'), a: v('--serie-a'),
  }
}

// prepara la canvas per lo schermo (anche ad alta densità) e restituisce il contesto
function prepara(canvas) {
  const dpr = window.devicePixelRatio || 1
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.font = '12px system-ui, sans-serif'
  return { ctx, w, h }
}

// tacche "belle" (1, 2, 5 × 10^n) che coprono l'intervallo [min, max]
export function scala(min, max, tacche = 5) {
  if (min === max) { min -= 1; max += 1 }
  const grezzo = (max - min) / tacche
  const pot = 10 ** Math.floor(Math.log10(grezzo))
  const passo = [1, 2, 2.5, 5, 10].map(k => k * pot).find(p => p >= grezzo)
  const da = Math.floor(min / passo + 1e-9) * passo
  const a = Math.ceil(max / passo - 1e-9) * passo
  const valori = []
  for (let v = da; v <= a + passo / 2; v += passo) valori.push(Math.abs(v) < passo / 1e6 ? 0 : v)
  return { min: da, max: a, valori, passo }
}

// valore della serie all'istante t, interpolando tra i due punti vicini
export function valoreA(dati, campo, t) {
  if (dati.length === 0) return null
  if (t <= dati[0].t) return dati[0][campo]
  for (let i = 1; i < dati.length; i++) {
    if (t <= dati[i].t) {
      const p = dati[i - 1], q = dati[i]
      if (p[campo] === null || q[campo] === null) return null
      return p[campo] + (q[campo] - p[campo]) * (t - p.t) / (q.t - p.t)
    }
  }
  return dati.at(-1)[campo]
}

function testoCentrato(ctx, testo, x, y, colore, larghezzaMax) {
  ctx.fillStyle = colore
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // va a capo se il testo è più largo dello spazio
  const parole = testo.split(' ')
  const righe = ['']
  for (const p of parole) {
    const prova = righe.at(-1) ? righe.at(-1) + ' ' + p : p
    if (ctx.measureText(prova).width > larghezzaMax && righe.at(-1)) righe.push(p)
    else righe[righe.length - 1] = prova
  }
  righe.forEach((r, i) => ctx.fillText(r, x, y + (i - (righe.length - 1) / 2) * 18))
}

function freccia(ctx, x1, y, x2, colore) {
  const dir = Math.sign(x2 - x1)
  if (Math.abs(x2 - x1) < 2) return
  ctx.strokeStyle = colore
  ctx.fillStyle = colore
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y)
  ctx.lineTo(x2 - dir * 6, y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y)
  ctx.lineTo(x2 - dir * 8, y - 5)
  ctx.lineTo(x2 - dir * 8, y + 5)
  ctx.closePath()
  ctx.fill()
}

// ---------------------------------------------------------------------------------------
// Pista

export function disegnaPista(canvas, { dati, t, messaggio }) {
  const { ctx, w, h } = prepara(canvas)
  const c = colori()
  const margine = 28
  const yPista = h - 38

  if (!dati || dati.length === 0) {
    testoCentrato(ctx, messaggio ?? '', w / 2, h / 2, c.tenue, w - 40)
    return
  }

  const xs = dati.map(d => d.x)
  let min = Math.min(...xs), max = Math.max(...xs)
  if (max - min < 10) { const m = (min + max) / 2; min = m - 5; max = m + 5 }
  const s = scala(min, max, Math.max(3, Math.floor((w - 2 * margine) / 70)))
  const px = x => margine + (x - s.min) / (s.max - s.min) * (w - 2 * margine)

  // asse con le tacche in metri
  ctx.strokeStyle = c.assi
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(margine, yPista)
  ctx.lineTo(w - margine, yPista)
  ctx.stroke()
  ctx.fillStyle = c.tenue
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (const v of s.valori) {
    ctx.beginPath()
    ctx.moveTo(px(v), yPista)
    ctx.lineTo(px(v), yPista + 5)
    ctx.stroke()
    ctx.fillText(it(v), px(v), yPista + 8)
  }
  ctx.textAlign = 'right'
  ctx.fillText('x (m)', w - 4, yPista + 22)

  // posizioni a ogni secondo intero, come in una foto stroboscopica
  ctx.fillStyle = c.x
  ctx.globalAlpha = 0.45
  for (const d of dati) {
    if (Math.abs(d.t - Math.round(d.t)) < 1e-6 && d.t <= t + 1e-9) {
      ctx.beginPath()
      ctx.arc(px(d.x), yPista - 4, 4, 0, 2 * Math.PI)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1

  // il carrello
  const x = valoreA(dati, 'x', t)
  const cx = px(x)
  const larghezza = 34, altezza = 18
  const yCarrello = yPista - 10 - altezza
  ctx.fillStyle = c.x
  ctx.strokeStyle = c.carta
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(cx - larghezza / 2, yCarrello, larghezza, altezza, 4)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = c.testo
  for (const dx of [-9, 9]) {
    ctx.beginPath()
    ctx.arc(cx + dx, yPista - 7, 4, 0, 2 * Math.PI)
    ctx.fill()
  }

  // freccia della velocità, se lo studente ha scritto velocita(t)
  const v = valoreA(dati, 'v', t)
  if (v !== null) {
    const vMax = Math.max(...dati.map(d => Math.abs(d.v)), 1e-9)
    const lunghezza = v / vMax * Math.min(90, w / 4)
    freccia(ctx, cx, yCarrello - 12, cx + lunghezza, c.v)
    ctx.fillStyle = c.testo
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    if (Math.abs(lunghezza) > 2) ctx.fillText('v', cx + lunghezza / 2, yCarrello - 17)
  }
}

// ---------------------------------------------------------------------------------------
// Grafici in funzione del tempo

export function disegnaGrafico(canvas, { dati, campo, simbolo, t, titolo, unita, durata, messaggio, puntatore }) {
  const { ctx, w, h } = prepara(canvas)
  const c = colori()
  const sx = 54, dx = 38, su = 26, giu = 30
  const larg = w - sx - dx, alt = h - su - giu

  ctx.fillStyle = c.testo
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(titolo, 4, 16)
  ctx.font = '12px system-ui, sans-serif'

  const serie = dati?.filter(d => d[campo] !== null) ?? []
  const ts = scala(0, durata, Math.max(2, Math.min(10, Math.floor(larg / 45))))
  const pxT = tt => sx + tt / durata * larg

  // asse del tempo
  ctx.strokeStyle = c.griglia
  ctx.lineWidth = 1
  ctx.fillStyle = c.tenue
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (const v of ts.valori) {
    if (v > durata + 1e-9) continue
    ctx.beginPath()
    ctx.moveTo(pxT(v), su)
    ctx.lineTo(pxT(v), su + alt)
    ctx.stroke()
    ctx.fillText(it(v), pxT(v), su + alt + 6)
  }
  ctx.textAlign = 'left'
  ctx.fillText('t (s)', sx + larg + 10, su + alt + 6)

  if (serie.length < 2) {
    ctx.strokeStyle = c.assi
    ctx.strokeRect(sx + 0.5, su + 0.5, larg, alt)
    testoCentrato(ctx, messaggio ?? '', sx + larg / 2, su + alt / 2, c.tenue, larg - 30)
    return null
  }

  const ys = serie.map(d => d[campo])
  let min = Math.min(0, ...ys), max = Math.max(0, ...ys)
  if (max - min < 1e-9) { min = -1; max = 1 }
  const s = scala(min, max, Math.max(2, Math.floor(alt / 32)))
  const pyV = v => su + alt - (v - s.min) / (s.max - s.min) * alt

  // griglia orizzontale e valori sull'asse y
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  for (const v of s.valori) {
    ctx.strokeStyle = v === 0 ? c.assi : c.griglia
    ctx.beginPath()
    ctx.moveTo(sx, pyV(v))
    ctx.lineTo(sx + larg, pyV(v))
    ctx.stroke()
    ctx.fillStyle = c.tenue
    ctx.fillText(it(v), sx - 6, pyV(v))
  }

  // la curva
  ctx.strokeStyle = c[campo]
  ctx.lineWidth = 2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  serie.forEach((d, i) => {
    const X = pxT(d.t), Y = pyV(d[campo])
    if (i === 0) ctx.moveTo(X, Y)
    else ctx.lineTo(X, Y)
  })
  ctx.stroke()

  // istante dell'animazione
  const valore = valoreA(serie, campo, t)
  ctx.strokeStyle = c.tenue
  ctx.setLineDash([4, 4])
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(pxT(t), su)
  ctx.lineTo(pxT(t), su + alt)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = c[campo]
  ctx.strokeStyle = c.carta
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(pxT(t), pyV(valore), 5, 0, 2 * Math.PI)
  ctx.fill()
  ctx.stroke()

  // valore attuale in alto a destra
  ctx.fillStyle = c.testo
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(`t = ${it(t)} s   ${simbolo} = ${it(valore)} ${unita}`, sx + larg, 16)

  // mirino sotto il puntatore del mouse
  if (puntatore) {
    const tp = Math.min(durata, Math.max(0, (puntatore.x - sx) / larg * durata))
    const vp = valoreA(serie, campo, tp)
    const X = pxT(tp), Y = pyV(vp)
    ctx.strokeStyle = c.assi
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(X, su)
    ctx.lineTo(X, su + alt)
    ctx.stroke()
    ctx.fillStyle = c[campo]
    ctx.beginPath()
    ctx.arc(X, Y, 4, 0, 2 * Math.PI)
    ctx.fill()
    const etichetta = `t = ${it(tp)} s: ${it(vp)} ${unita}`
    const lw = ctx.measureText(etichetta).width + 12
    const bx = Math.min(w - lw - 2, Math.max(sx, X + 8))
    const by = Math.max(su + 2, Math.min(su + alt - 24, Y - 30))
    ctx.fillStyle = c.carta
    ctx.strokeStyle = c.assi
    ctx.beginPath()
    ctx.roundRect(bx, by, lw, 22, 4)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = c.testo
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(etichetta, bx + 6, by + 11)
  }

  return { tempoDaX: x => Math.min(durata, Math.max(0, (x - sx) / larg * durata)) }
}
