// Disegno su canvas, comune a tutti i simulatori: grafici in funzione del tempo e funzioni
// di aiuto per disegnare le scene (pista, traiettoria...).

export const it = (n, cifre = 2) => n.toLocaleString('it-IT', { maximumFractionDigits: cifre })

export function colori() {
  const s = getComputedStyle(document.documentElement)
  const v = nome => s.getPropertyValue(nome).trim()
  return {
    testo: v('--testo'), tenue: v('--tenue'), griglia: v('--griglia'), assi: v('--assi'),
    carta: v('--carta'), serie: [v('--serie-1'), v('--serie-2'), v('--serie-3')],
  }
}

// prepara la canvas per lo schermo (anche ad alta densità) e restituisce il contesto
export function prepara(canvas) {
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

export function testoCentrato(ctx, testo, x, y, colore, larghezzaMax) {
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

export function freccia(ctx, x1, y, x2, colore) {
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
// Grafici in funzione del tempo
//
// serie: [{ campo, nome, colore }] dove colore è l'indice nella palette (0, 1, 2). Più serie
// nello stesso grafico devono avere la stessa unità di misura (un solo asse y).

export function disegnaGrafico(canvas, { dati, serie, t, titolo, unita, durata, messaggio, puntatore }) {
  const { ctx, w, h } = prepara(canvas)
  const c = colori()
  const sx = 54, dx = 38, giu = 30

  const visibili = serie.filter(s => dati?.some(d => d[s.campo] !== null && d[s.campo] !== undefined))
  const punti = visibili.length > 0 ? dati.filter(d => visibili.every(s => d[s.campo] !== null)) : []
  const valori = punti.length >= 2 ? visibili.map(se => ({ se, v: valoreA(punti, se.campo, t) })) : []
  const lettura = valori.length > 0
    ? `t = ${it(t)} s   ${valori.map(({ se, v }) => `${se.nome} = ${it(v)} ${unita}`).join('   ')}`
    : ''

  // titolo e legenda (solo se le serie sono più di una) a sinistra
  ctx.fillStyle = c.testo
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(titolo, 4, 16)
  let xLegenda = 4 + ctx.measureText(titolo).width + 16
  ctx.font = '12px system-ui, sans-serif'
  if (visibili.length > 1) {
    for (const s of visibili) {
      ctx.strokeStyle = c.serie[s.colore]
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(xLegenda, 12)
      ctx.lineTo(xLegenda + 16, 12)
      ctx.stroke()
      ctx.fillStyle = c.testo
      ctx.fillText(s.nome, xLegenda + 21, 16)
      xLegenda += 21 + ctx.measureText(s.nome).width + 14
    }
  }
  // i valori attuali a destra, oppure su una seconda riga se non c'è posto
  const aCapo = lettura && xLegenda + ctx.measureText(lettura).width > w - dx + 4
  const su = aCapo ? 42 : 26
  const larg = w - sx - dx, alt = h - su - giu
  if (lettura) {
    ctx.fillStyle = c.testo
    ctx.textAlign = 'right'
    ctx.fillText(lettura, sx + larg, aCapo ? 33 : 16)
  }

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

  if (punti.length < 2) {
    ctx.strokeStyle = c.assi
    ctx.strokeRect(sx + 0.5, su + 0.5, larg, alt)
    testoCentrato(ctx, messaggio ?? '', sx + larg / 2, su + alt / 2, c.tenue, larg - 30)
    return null
  }

  const ys = visibili.flatMap(s => punti.map(d => d[s.campo]))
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
  ctx.save()
  ctx.translate(12, su + alt / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.textAlign = 'center'
  ctx.fillText(unita, 0, 0)
  ctx.restore()

  // le curve
  ctx.lineWidth = 2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  for (const se of visibili) {
    ctx.strokeStyle = c.serie[se.colore]
    ctx.beginPath()
    punti.forEach((d, i) => {
      const X = pxT(d.t), Y = pyV(d[se.campo])
      if (i === 0) ctx.moveTo(X, Y)
      else ctx.lineTo(X, Y)
    })
    ctx.stroke()
  }

  // istante dell'animazione
  ctx.strokeStyle = c.tenue
  ctx.setLineDash([4, 4])
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(pxT(t), su)
  ctx.lineTo(pxT(t), su + alt)
  ctx.stroke()
  ctx.setLineDash([])
  for (const { se, v } of valori) {
    ctx.fillStyle = c.serie[se.colore]
    ctx.strokeStyle = c.carta
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(pxT(t), pyV(v), 5, 0, 2 * Math.PI)
    ctx.fill()
    ctx.stroke()
  }

  // mirino sotto il puntatore del mouse
  if (puntatore) {
    const tp = Math.min(durata, Math.max(0, (puntatore.x - sx) / larg * durata))
    const X = pxT(tp)
    ctx.strokeStyle = c.assi
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(X, su)
    ctx.lineTo(X, su + alt)
    ctx.stroke()
    const righe = [`t = ${it(tp)} s`]
    let yMin = Infinity
    for (const se of visibili) {
      const vp = valoreA(punti, se.campo, tp)
      const Y = pyV(vp)
      yMin = Math.min(yMin, Y)
      ctx.fillStyle = c.serie[se.colore]
      ctx.beginPath()
      ctx.arc(X, Y, 4, 0, 2 * Math.PI)
      ctx.fill()
      righe.push(`${se.nome} = ${it(vp)} ${unita}`)
    }
    const etichetta = righe.join('   ')
    const lw = ctx.measureText(etichetta).width + 12
    const bx = Math.min(w - lw - 2, Math.max(sx, X + 8))
    const by = Math.max(su + 2, Math.min(su + alt - 24, yMin - 30))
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
