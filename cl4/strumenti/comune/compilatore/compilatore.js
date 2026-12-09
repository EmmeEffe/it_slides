// Interfaccia per la pagina: compila ed esegue C++ nel browser usando due worker.
//
//   const c = new Compilatore('compilatore/')
//   await c.prepara(({ arrivati, totale }) => ...)
//   const { ok, diagnostica } = await c.compila(sorgente)
//   const { codice, output, errore } = await c.esegui('1 2 3\n')

export class Compilatore {
  constructor(cartella, { tempoMassimo = 3000 } = {}) {
    this.cartella = cartella
    this.tempoMassimo = tempoMassimo
    this.prossimoId = 0
    this.attese = new Map()
    this.wasm = null
    this.compilatore = new Worker(cartella + 'compilatore.worker.js')
    this.compilatore.onmessage = e => this.ricevi(e.data)
    this.creaEsecutore()
  }

  creaEsecutore() {
    this.esecutore = new Worker(this.cartella + 'esecutore.worker.js')
    this.esecutore.onmessage = e => this.ricevi(e.data)
    if (this.wasm) this.esecutore.postMessage({ tipo: 'carica', wasm: this.wasm })
  }

  ricevi(m) {
    if (m.tipo === 'progresso') return this.suProgresso?.(m)
    if (m.tipo === 'pronto') return this.suPronto?.()
    if (m.tipo === 'errore' && m.id === undefined) return this.suErrore?.(new Error(m.messaggio))
    const attesa = this.attese.get(m.id)
    if (!attesa) return
    this.attese.delete(m.id)
    attesa(m)
  }

  aspetta(id, tempoMassimo) {
    return new Promise(risolvi => {
      let timer
      if (tempoMassimo) {
        timer = setTimeout(() => {
          this.attese.delete(id)
          risolvi({ tipo: 'scaduto' })
        }, tempoMassimo)
      }
      this.attese.set(id, m => { clearTimeout(timer); risolvi(m) })
    })
  }

  prepara(suProgresso) {
    this.suProgresso = suProgresso
    return new Promise((risolvi, rifiuta) => {
      this.suPronto = risolvi
      this.suErrore = rifiuta
      this.compilatore.postMessage({ tipo: 'prepara' })
    })
  }

  async compila(sorgente) {
    const id = this.prossimoId++
    const risposta = this.aspetta(id)
    this.compilatore.postMessage({ tipo: 'compila', id, sorgente })
    const m = await risposta
    if (m.tipo === 'errore') throw new Error(m.messaggio)
    if (m.ok) {
      this.wasm = m.wasm
      this.esecutore.postMessage({ tipo: 'carica', wasm: m.wasm })
    }
    return { ok: m.ok, diagnostica: m.diagnostica }
  }

  // Esegue l'ultimo programma compilato. Se non termina entro tempoMassimo millisecondi
  // lo interrompe e restituisce { scaduto: true }.
  async esegui(stdin) {
    const id = this.prossimoId++
    const risposta = this.aspetta(id, this.tempoMassimo)
    this.esecutore.postMessage({ tipo: 'esegui', id, stdin })
    const m = await risposta
    if (m.tipo === 'scaduto') {
      this.esecutore.terminate()
      this.creaEsecutore()
      return { scaduto: true, output: '' }
    }
    if (m.tipo === 'errore') return { errore: m.messaggio, output: m.output }
    return { codice: m.codice, output: m.output }
  }
}
