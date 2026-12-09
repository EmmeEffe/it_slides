// Worker che compila il C++ con clang e lld (versione WebAssembly di clang 8).
//
// Messaggi ricevuti:
//   { tipo: 'prepara' }                    scarica e prepara il compilatore
//   { tipo: 'compila', id, sorgente }      compila e collega il sorgente
// Messaggi inviati:
//   { tipo: 'progresso', arrivati, totale }
//   { tipo: 'pronto' } | { tipo: 'errore', messaggio }
//   { tipo: 'compilato', id, ok, diagnostica, wasm }

importScripts('scarica.js', 'wasi.js')

let memfs = null
let clang = null
let lld = null

const argomentiClang = [
  '-disable-free',
  '-isysroot', '/',
  '-internal-isystem', '/include/c++/v1',
  '-internal-isystem', '/include',
  '-internal-isystem', '/lib/clang/8.0.1/include',
  '-std=c++14',
  '-Wall',
  '-ferror-limit', '10',
  '-fmessage-length', '0',
  '-fno-caret-diagnostics',
  '-fno-color-diagnostics',
  '-O1',
]

async function prepara() {
  const totale = Object.values(DIMENSIONI).reduce((a, b) => a + b, 0)
  let arrivati = 0
  let ultimoInvio = 0
  const progresso = n => {
    arrivati += n
    const ora = Date.now()
    if (ora - ultimoInvio > 100 || arrivati >= totale) {
      ultimoInvio = ora
      postMessage({ tipo: 'progresso', arrivati, totale })
    }
  }
  const [bufMemfs, bufSysroot, bufClang, bufLld] = await Promise.all(
    ['memfs.wasm', 'sysroot.tar', 'clang.wasm', 'lld.wasm'].map(nome => scaricaFile(nome, progresso)),
  )
  let modMemfs
  ;[modMemfs, clang, lld] = await Promise.all([bufMemfs, bufClang, bufLld].map(b => WebAssembly.compile(b)))
  memfs = new WASI.MemFS(modMemfs)
  await memfs.pronto
  WASI.estraiTar(bufSysroot, memfs)
}

async function esegui(modulo, ...argv) {
  memfs.prendiOutput()
  const codice = await new WASI.Programma(modulo, memfs, ...argv).esegui()
  return { codice, output: memfs.prendiOutput() }
}

async function compila(sorgente) {
  memfs.addFile('programma.cc', sorgente)
  const c = await esegui(clang, 'clang', '-cc1', '-emit-obj', ...argomentiClang,
    '-o', 'programma.o', '-x', 'c++', 'programma.cc')
  if (c.codice !== 0) return { ok: false, diagnostica: c.output }
  const l = await esegui(lld, 'wasm-ld', '--no-threads', '-z', 'stack-size=1048576',
    '-Llib/wasm32-wasi', 'lib/wasm32-wasi/crt1.o', 'programma.o',
    '-lc', '-lc++', '-lc++abi', '-o', 'programma.wasm')
  if (l.codice !== 0) return { ok: false, diagnostica: c.output + l.output }
  return { ok: true, diagnostica: c.output, wasm: memfs.getFileContents('programma.wasm') }
}

let preparazione = null

let coda = Promise.resolve()
onmessage = ({ data }) => { coda = coda.then(() => gestisci(data)) }

async function gestisci(data) {
  try {
    if (data.tipo === 'prepara') {
      preparazione ??= prepara()
      await preparazione
      postMessage({ tipo: 'pronto' })
    } else if (data.tipo === 'compila') {
      await preparazione
      const r = await compila(data.sorgente)
      postMessage({ tipo: 'compilato', id: data.id, ...r }, r.wasm ? [r.wasm.buffer] : [])
    }
  } catch (e) {
    postMessage({ tipo: 'errore', id: data.id, messaggio: e.message })
  }
}
