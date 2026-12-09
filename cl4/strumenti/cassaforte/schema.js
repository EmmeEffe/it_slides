// Lo schema della memoria e dei metodi: a sinistra il main (fuori dalla classe), a destra
// l'oggetto c con i metodi public (le porte d'ingresso) e le variabili private con i loro
// valori. Le frecce mostrano la chiamata e quali variabili il metodo legge o modifica.

const escape = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const LUCCHETTO = '<svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7.5" rx="1.5" fill="currentColor"/><path d="M3.2 6V4.2a2.8 2.8 0 0 1 5.6 0V6" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>'
const PORTA = '<svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><rect x="1.5" y="1" width="9" height="12" rx="1" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="8" cy="7.5" r="1" fill="currentColor"/></svg>'

export class Schema {
  constructor(contenitore) {
    this.el = contenitore
    this.sopra = null // metodo sotto il mouse
    this.dati = null
    this.el.addEventListener('pointerover', e => {
      const m = e.target.closest('.metodo[data-nome]')
      const nome = m && !m.classList.contains('mancante') ? m.dataset.nome : null
      if (nome !== this.sopra) { this.sopra = nome; this.frecce() }
    })
    this.el.addEventListener('pointerleave', () => { this.sopra = null; this.frecce() })
    new ResizeObserver(() => this.frecce()).observe(this.el)
  }

  // dati: { analisi, valori, prima, attesi, creazione, chiamata, metodoChiamato }
  disegna(dati) {
    this.dati = dati
    const { analisi, valori, prima, attesi, creazione, chiamata } = dati
    const attributi = analisi?.attributi ?? []
    const metodi = analisi?.metodi ?? []

    const rigaVariabile = (a, i) => {
      const v = valori?.[i]
      const p = prima?.[i]
      const cambiata = v !== undefined && p !== undefined && v !== p
      return `<div class="variabile${cambiata ? ' cambiata' : ''}${a.accesso === 'public' ? ' pubblica-male' : ''}" data-variabile="${escape(a.nome)}">
        <span class="tipo">${escape(a.tipo)}</span><span>${escape(a.nome)}${a.vettore ? '[ ]' : ''}</span>
        <span class="val">${cambiata ? `<span class="vecchio">${escape(p)}</span>` : ''}${escape(v ?? '—')}</span>
      </div>`
    }
    const chipMetodo = m => {
      const segreto = /^get.*(codice|password|segreto)/i.test(m.nome)
      return `<div class="metodo${segreto ? ' pubblica-male' : ''}" data-nome="${escape(m.nome)}" title="${segreto ? 'Attenzione: così chiunque può leggere il codice!' : ''}">${escape(m.firma)}</div>`
    }

    // metodi public: prima quelli richiesti dagli step (anche se mancano), poi gli altri
    const pubblici = metodi.filter(m => m.accesso === 'public')
    const usati = new Set()
    const chipPubblici = attesi.map(a => {
      const m = pubblici.find(x => x.nome === a.nome && !usati.has(x))
      if (m) { usati.add(m); return chipMetodo(m) }
      return `<div class="metodo mancante" data-nome="${escape(a.nome)}">${escape(a.firma)} · da scrivere (${a.step})</div>`
    })
    chipPubblici.push(...pubblici.filter(m => !usati.has(m)).map(chipMetodo))

    const varPrivate = attributi.map((a, i) => [a, i]).filter(([a]) => a.accesso !== 'public')
    const varPubbliche = attributi.map((a, i) => [a, i]).filter(([a]) => a.accesso === 'public')
    const metodiPrivati = metodi.filter(m => m.accesso !== 'public')

    this.el.innerHTML = `
      <div class="fuori">
        <div class="titolo">main <span>(fuori dalla classe)</span></div>
        <code>${escape(creazione)}</code>
        ${chiamata ? `<code class="ultima">${escape(chiamata)}</code>` : ''}
        <div class="vietato"><code>c.${escape(varPrivate[0]?.[0].nome ?? 'codice')} = 0;</code><br>non si può: è private, solo i metodi della classe possono usarla</div>
      </div>
      <div class="oggetto">
        <div class="titolo">c <span>· oggetto di tipo Cassaforte, in memoria</span></div>
        <div class="parti">
          <div class="zona pubblica">
            <div class="etichetta">${PORTA} public: i metodi, le uniche porte d'ingresso</div>
            ${chipPubblici.join('')}
            ${varPubbliche.length ? `<div class="etichetta" style="color: var(--errore)">variabili public: chiunque può leggerle e cambiarle!</div>${varPubbliche.map(([a, i]) => rigaVariabile(a, i)).join('')}` : ''}
          </div>
          <div class="zona privata">
            <div class="etichetta">${LUCCHETTO} private: le variabili, visibili solo ai metodi</div>
            ${varPrivate.length ? varPrivate.map(([a, i]) => rigaVariabile(a, i)).join('') : '<div class="commento" style="font-size:0.85rem">Ancora nessuna variabile (step 1).</div>'}
            ${metodiPrivati.length ? `<div class="etichetta">metodi private, per uso interno</div>${metodiPrivati.map(chipMetodo).join('')}` : ''}
          </div>
        </div>
      </div>
      <svg class="frecce" aria-hidden="true"></svg>`
    requestAnimationFrame(() => this.frecce())
  }

  frecce() {
    const svg = this.el.querySelector('svg.frecce')
    if (!svg || !this.dati) return
    const s = getComputedStyle(document.documentElement)
    const colore = n => s.getPropertyValue(n).trim()
    const base = this.el.getBoundingClientRect()
    const box = el => { const r = el.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height } }
    const curva = (a, b) => {
      const dx = Math.max(30, Math.abs(b.x - a.x) / 2)
      return `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`
    }
    let html = `<defs>
      <marker id="punta-blu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${colore('--primario')}"/></marker>
    </defs>`

    // la chiamata: dal main al metodo chiamato
    const ultima = this.el.querySelector('.fuori code.ultima')
    const nomeChiamato = this.dati.metodoChiamato
    const chipChiamato = nomeChiamato && this.el.querySelector(`.zona.pubblica .metodo[data-nome="${CSS.escape(nomeChiamato)}"]:not(.mancante)`)
    if (ultima && chipChiamato) {
      const a = box(ultima), b = box(chipChiamato)
      if (b.x > a.x + a.w) html += `<path d="${curva({ x: a.x + a.w + 2, y: a.y + a.h / 2 }, { x: b.x - 2, y: b.y + b.h / 2 })}" fill="none" stroke="${colore('--primario')}" stroke-width="2" marker-end="url(#punta-blu)"/>`
      chipChiamato.classList.add('attivo')
    }

    // l'accesso vietato: dal main verso le variabili private, fermato sul bordo dell'oggetto
    const vietato = this.el.querySelector('.fuori .vietato code')
    const oggetto = this.el.querySelector('.oggetto')
    if (vietato && oggetto) {
      const a = box(vietato), b = box(oggetto)
      if (b.x > a.x + a.w) {
        const fine = { x: b.x + 12, y: a.y + a.h / 2 }
        html += `<path d="${curva({ x: a.x + a.w + 2, y: a.y + a.h / 2 }, fine)}" fill="none" stroke="${colore('--errore')}" stroke-width="1.5" stroke-dasharray="5 4"/>`
        html += `<g transform="translate(${fine.x - 14},${fine.y})"><circle r="9" fill="${colore('--carta')}" stroke="${colore('--errore')}" stroke-width="1.5"/><path d="M-4,-4 L4,4 M4,-4 L-4,4" stroke="${colore('--errore')}" stroke-width="2"/></g>`
      }
    }

    // il metodo selezionato (sotto il mouse, o l'ultimo chiamato): cosa legge e cosa modifica
    const nome = this.sopra ?? nomeChiamato
    const metodo = nome && this.dati.analisi?.metodi.find(m => m.nome === nome)
    const chip = nome && this.el.querySelector(`.metodo[data-nome="${CSS.escape(nome)}"]:not(.mancante)`)
    if (metodo && chip) {
      const a = box(chip)
      const usate = [...metodo.scrive.map(v => [v, true]), ...metodo.legge.filter(v => !metodo.scrive.includes(v)).map(v => [v, false])]
      for (const [variabile, scrive] of usate) {
        const riga = this.el.querySelector(`.variabile[data-variabile="${CSS.escape(variabile)}"]`)
        if (!riga) continue
        const b = box(riga)
        const da = { x: a.x + a.w + 2, y: a.y + a.h / 2 }
        const a2 = b.x > a.x + a.w ? { x: b.x - 2, y: b.y + b.h / 2 } : { x: b.x + b.w + 2, y: b.y + b.h / 2 }
        html += scrive
          ? `<path d="${curva(da, a2)}" fill="none" stroke="${colore('--primario')}" stroke-width="2" marker-end="url(#punta-blu)"/>`
          : `<path d="${curva(da, a2)}" fill="none" stroke="${colore('--tenue')}" stroke-width="1.5" stroke-dasharray="4 3"/>`
      }
      for (const el of this.el.querySelectorAll('.metodo.attivo')) if (el !== chip && el !== chipChiamato) el.classList.remove('attivo')
      chip.classList.add('attivo')
    } else {
      for (const el of this.el.querySelectorAll('.metodo.attivo')) if (el !== chipChiamato) el.classList.remove('attivo')
    }
    svg.innerHTML = html
  }
}
