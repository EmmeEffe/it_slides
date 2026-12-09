// Scarica i file del compilatore (clang.wasm, lld.wasm, ...) e li conserva nella Cache
// del browser, così dalla seconda volta in poi la pagina parte senza riscaricare 60 MB.
// Prova le CDN in ordine: se la prima non risponde passa alla successiva.

/* eslint-disable no-unused-vars */

const CDN = [
  'https://cdn.jsdelivr.net/npm/clang.js@0.1.1/dist/',
  'https://unpkg.com/clang.js@0.1.1/dist/',
]

// dimensioni in byte, servono per la barra di avanzamento
const DIMENSIONI = {
  'memfs.wasm': 345442,
  'sysroot.tar': 9297920,
  'clang.wasm': 31214472,
  'lld.wasm': 19490094,
}

const NOME_CACHE = 'compilatore-clang-8-v1'

async function apriCache() {
  try {
    return await caches.open(NOME_CACHE)
  } catch {
    return null // es. navigazione privata o pagina aperta da file://
  }
}

// legge la risposta un pezzo alla volta chiamando progresso(byteArrivati)
async function leggiConProgresso(risposta, progresso) {
  if (!risposta.body) return risposta.arrayBuffer()
  const lettore = risposta.body.getReader()
  const pezzi = []
  let totale = 0
  for (;;) {
    const { done, value } = await lettore.read()
    if (done) break
    pezzi.push(value)
    totale += value.length
    progresso(value.length)
  }
  const risultato = new Uint8Array(totale)
  let o = 0
  for (const p of pezzi) { risultato.set(p, o); o += p.length }
  return risultato.buffer
}

async function scaricaFile(nome, progresso = () => {}) {
  const cache = await apriCache()
  const chiave = CDN[0] + nome
  const salvata = cache && await cache.match(chiave)
  if (salvata) {
    const buf = await salvata.arrayBuffer()
    progresso(buf.byteLength)
    return buf
  }
  let errore
  for (const base of CDN) {
    let arrivati = 0
    try {
      const risposta = await fetch(base + nome)
      if (!risposta.ok) throw new Error(`${base + nome}: HTTP ${risposta.status}`)
      const buf = await leggiConProgresso(risposta, n => { arrivati += n; progresso(n) })
      if (cache) {
        try {
          await cache.put(chiave, new Response(buf, { headers: { 'Content-Type': 'application/octet-stream' } }))
        } catch { /* spazio esaurito: pazienza, la prossima volta si riscarica */ }
      }
      return buf
    } catch (e) {
      errore = e
      progresso(-arrivati) // si riparte da capo con la CDN successiva
    }
  }
  throw new Error(`Non riesco a scaricare ${nome}. Controlla la connessione. (${errore?.message})`)
}
