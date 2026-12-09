// La traiettoria del moto parabolico nel piano x-y, con la stessa scala sui due assi così
// la parabola ha la sua forma vera.

import { colori, freccia, it, prepara, scala, testoCentrato, valoreA } from '../comune/grafici.js'

export function disegnaTraiettoria(canvas, { dati, t, messaggio }) {
  const { ctx, w, h } = prepara(canvas)
  const c = colori()
  const sx = 46, dx = 34, su = 20, giu = 34

  if (!dati || dati.length === 0) {
    testoCentrato(ctx, messaggio ?? '', w / 2, h / 2, c.tenue, w - 40)
    return
  }

  // area da mostrare: tutta la traiettoria, il punto di lancio e il suolo
  const xs = dati.map(d => d.x), ys = dati.map(d => d.y)
  // la gittata calcolata dallo studente (extra), se c'è e non è un valore assurdo
  const gittata = dati[0].gittata
  const conGittata = typeof gittata === 'number' && Number.isFinite(gittata)
    && Math.abs(gittata) <= 3 * Math.max(1, ...xs.map(Math.abs))
  if (conGittata) xs.push(gittata)
  let xMin = Math.min(0, ...xs), xMax = Math.max(1, ...xs)
  let yMin = Math.min(0, ...ys), yMax = Math.max(1, ...ys)
  // un po' di spazio sopra il punto più alto e dopo l'atterraggio
  yMax += (yMax - yMin) * 0.12
  xMax += (xMax - xMin) * 0.05
  // stessa scala (pixel per metro) su x e y
  const larg = w - sx - dx, alt = h - su - giu
  const k = Math.min(larg / (xMax - xMin), alt / (yMax - yMin))
  // allarga l'intervallo sull'asse che avanza, così il disegno riempie lo spazio
  xMax = xMin + larg / k
  yMax = yMin + alt / k
  const px = x => sx + (x - xMin) * k
  const py = y => su + alt - (y - yMin) * k

  // griglia e assi
  const sX = scala(xMin, xMax, Math.max(3, Math.floor(larg / 70)))
  const passo = sX.passo
  ctx.lineWidth = 1
  ctx.fillStyle = c.tenue
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (let v = Math.ceil(xMin / passo) * passo; v <= xMax + 1e-9; v += passo) {
    ctx.strokeStyle = Math.abs(v) < 1e-9 ? c.assi : c.griglia
    ctx.beginPath()
    ctx.moveTo(px(v), su)
    ctx.lineTo(px(v), su + alt)
    ctx.stroke()
    ctx.fillText(it(v), px(v), su + alt + 6)
  }
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  for (let v = Math.ceil(yMin / passo) * passo; v <= yMax + 1e-9; v += passo) {
    ctx.strokeStyle = c.griglia
    ctx.beginPath()
    ctx.moveTo(sx, py(v))
    ctx.lineTo(sx + larg, py(v))
    ctx.stroke()
    ctx.fillText(it(v), sx - 6, py(v))
  }
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText('x (m)', sx + larg + 6, su + alt + 6)
  ctx.textBaseline = 'bottom'
  ctx.fillText('y (m)', 4, su - 4)

  // il suolo
  ctx.fillStyle = c.griglia
  ctx.fillRect(sx, py(0), larg, su + alt - py(0))
  ctx.strokeStyle = c.assi
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(sx, py(0))
  ctx.lineTo(sx + larg, py(0))
  ctx.stroke()

  // bandierina sulla gittata calcolata dallo studente
  if (conGittata) {
    const X = px(gittata), Y = py(0)
    ctx.strokeStyle = c.testo
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(X, Y)
    ctx.lineTo(X, Y - 26)
    ctx.stroke()
    ctx.fillStyle = c.serie[2]
    ctx.beginPath()
    ctx.moveTo(X, Y - 26)
    ctx.lineTo(X + 14, Y - 21)
    ctx.lineTo(X, Y - 16)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = c.testo
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.fillText('gittata', X, Y - 29)
  }

  // tutta la traiettoria (tratteggiata) e la parte già percorsa
  const serieX = c.serie[0]
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = c.assi
  ctx.lineWidth = 1
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  dati.forEach((d, i) => i === 0 ? ctx.moveTo(px(d.x), py(d.y)) : ctx.lineTo(px(d.x), py(d.y)))
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = serieX
  ctx.lineWidth = 2
  ctx.beginPath()
  let primo = true
  for (const d of dati) {
    if (d.t > t) break
    if (primo) { ctx.moveTo(px(d.x), py(d.y)); primo = false } else ctx.lineTo(px(d.x), py(d.y))
  }
  const x = valoreA(dati, 'x', t), y = valoreA(dati, 'y', t)
  ctx.lineTo(px(x), py(y))
  ctx.stroke()

  // posizioni ogni mezzo secondo, come in una foto stroboscopica
  ctx.fillStyle = serieX
  ctx.globalAlpha = 0.45
  for (const d of dati) {
    const mezzi = d.t * 2
    if (Math.abs(mezzi - Math.round(mezzi)) < 1e-6 && d.t <= t + 1e-9) {
      ctx.beginPath()
      ctx.arc(px(d.x), py(d.y), 4, 0, 2 * Math.PI)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1

  // velocità e sue componenti, se lo studente ha scritto velocita(t)
  const vx = valoreA(dati, 'vx', t), vy = valoreA(dati, 'vy', t)
  if (vx !== null && vy !== null) {
    const vMax = Math.max(...dati.map(d => Math.hypot(d.vx, d.vy)), 1e-9)
    const lunghezza = Math.min(80, Math.min(larg, alt) / 3)
    const ax = vx / vMax * lunghezza, ay = -vy / vMax * lunghezza
    const X = px(x), Y = py(y)
    // componenti tratteggiate, con i colori dei grafici (vₓ come x, v_y come y)
    ctx.setLineDash([3, 3])
    ctx.lineWidth = 1.5
    ctx.strokeStyle = c.serie[0]
    ctx.beginPath()
    ctx.moveTo(X, Y)
    ctx.lineTo(X + ax, Y)
    ctx.stroke()
    ctx.strokeStyle = c.serie[1]
    ctx.beginPath()
    ctx.moveTo(X + ax, Y)
    ctx.lineTo(X + ax, Y + ay)
    ctx.stroke()
    ctx.setLineDash([])
    disegnaVettore(ctx, X, Y, X + ax, Y + ay, c.testo)
    ctx.fillStyle = c.testo
    ctx.textAlign = 'left'
    ctx.textBaseline = 'bottom'
    if (Math.hypot(ax, ay) > 4) ctx.fillText('v', X + ax + 4, Y + ay - 2)
  }

  // l'oggetto
  ctx.fillStyle = serieX
  ctx.strokeStyle = c.carta
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(px(x), py(y), 7, 0, 2 * Math.PI)
  ctx.fill()
  ctx.stroke()

  // coordinate attuali
  ctx.fillStyle = c.testo
  ctx.textAlign = 'right'
  ctx.textBaseline = 'top'
  ctx.fillText(`x = ${it(x)} m   y = ${it(y)} m`, sx + larg - 4, su + 4)
}

// freccia in una direzione qualsiasi
function disegnaVettore(ctx, x1, y1, x2, y2, colore) {
  const l = Math.hypot(x2 - x1, y2 - y1)
  if (l < 3) return
  if (y1 === y2) return freccia(ctx, x1, y1, x2, colore)
  const ux = (x2 - x1) / l, uy = (y2 - y1) / l
  ctx.strokeStyle = colore
  ctx.fillStyle = colore
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2 - ux * 6, y2 - uy * 6)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - ux * 9 - uy * 5, y2 - uy * 9 + ux * 5)
  ctx.lineTo(x2 - ux * 9 + uy * 5, y2 - uy * 9 - ux * 5)
  ctx.closePath()
  ctx.fill()
}
