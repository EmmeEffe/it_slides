// La pista del moto rettilineo: l'oggetto che si muove lungo l'asse x.

import { colori, freccia, it, prepara, scala, testoCentrato, valoreA } from '../comune/grafici.js'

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
  ctx.fillStyle = c.serie[0]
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
  ctx.fillStyle = c.serie[0]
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
    freccia(ctx, cx, yCarrello - 12, cx + lunghezza, c.serie[1])
    ctx.fillStyle = c.testo
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    if (Math.abs(lunghezza) > 2) ctx.fillText('v', cx + lunghezza / 2, yCarrello - 17)
  }
}

