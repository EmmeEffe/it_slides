// Worker che esegue il programma già compilato. È separato dal compilatore così, se il
// programma dello studente non termina (ciclo infinito), la pagina può chiudere questo
// worker e crearne un altro in un attimo, senza dover ricaricare clang.
//
// Messaggi ricevuti:
//   { tipo: 'carica', wasm }        il programma da eseguire (byte del file .wasm)
//   { tipo: 'esegui', id, stdin }   lo esegue con questo input
// Messaggi inviati:
//   { tipo: 'eseguito', id, codice, output } | { tipo: 'errore', id, messaggio, output }

importScripts('scarica.js', 'wasi.js')

let memfs = null
let programma = null

const pronto = (async () => {
  const modulo = await WebAssembly.compile(await scaricaFile('memfs.wasm'))
  memfs = new WASI.MemFS(modulo)
  await memfs.pronto
})()

// i messaggi vanno gestiti uno alla volta e in ordine: "esegui" deve aspettare che
// il "carica" precedente abbia finito
let coda = pronto.catch(() => {})
onmessage = ({ data }) => { coda = coda.then(() => gestisci(data)) }

async function gestisci(data) {
  try {
    await pronto
    if (data.tipo === 'carica') {
      programma = await WebAssembly.compile(data.wasm)
    } else if (data.tipo === 'esegui') {
      memfs.prendiOutput()
      memfs.impostaStdin(data.stdin)
      const codice = await new WASI.Programma(programma, memfs, 'programma').esegui()
      postMessage({ tipo: 'eseguito', id: data.id, codice, output: memfs.prendiOutput() })
    }
  } catch (e) {
    postMessage({ tipo: 'errore', id: data.id, messaggio: e.message, output: memfs?.prendiOutput() ?? '' })
  }
}
