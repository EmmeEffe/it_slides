/*
 * Ambiente minimo per far girare clang, lld e i programmi compilati dentro un web worker.
 *
 * Adattato da shared.js di wasm-clang di Ben Smith (https://github.com/binji/wasm-clang):
 *
 *   Copyright 2020 WebAssembly Community Group participants
 *
 *   Licensed under the Apache License, Version 2.0 (the "License");
 *   you may not use this file except in compliance with the License.
 *   You may obtain a copy of the License at
 *
 *       http://www.apache.org/licenses/LICENSE-2.0
 *
 *   Unless required by applicable law or agreed to in writing, software
 *   distributed under the License is distributed on an "AS IS" BASIS,
 *   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *   See the License for the specific language governing permissions and
 *   limitations under the License.
 *
 * Modifiche: tolte le funzioni per la canvas, il 6502 e l'assembly; l'output di ogni
 * programma è raccolto in una stringa invece che scritto su un terminale; aggiunta la
 * cache dei file scaricati e il conteggio dei byte per la barra di avanzamento.
 */

/* eslint-disable no-unused-vars */

const WASI = (() => {
  class ProcExit extends Error {
    constructor(code) {
      super(`il programma è terminato con codice ${code}`)
      this.code = code
    }
  }

  class NonImplementato extends Error {
    constructor(nome) { super(`${nome} non è disponibile`) }
  }

  const ESUCCESS = 0

  function leggiStringa(u8, o, len = -1) {
    let s = ''
    const fine = len === -1 ? u8.length : o + len
    for (let i = o; i < fine && u8[i] !== 0; ++i) s += String.fromCharCode(u8[i])
    return s
  }

  function importa(oggetto, nomi) {
    const r = {}
    for (const nome of nomi) r[nome] = oggetto[nome].bind(oggetto)
    return r
  }

  class Memoria {
    constructor(memory) {
      this.memory = memory
      this.aggiorna()
    }

    aggiorna() {
      this.buffer = this.memory.buffer
      this.u8 = new Uint8Array(this.buffer)
      this.u32 = new Uint32Array(this.buffer)
    }

    // la memoria può crescere: in quel caso il vecchio buffer diventa vuoto
    check() { if (this.buffer.byteLength === 0 || this.buffer !== this.memory.buffer) this.aggiorna() }

    read32(o) { return this.u32[o >> 2] }
    write8(o, v) { this.u8[o] = v }
    write32(o, v) { this.u32[o >> 2] = v }
    write64(o, lo, hi = 0) { this.write32(o, lo); this.write32(o + 4, hi) }
    readStr(o, len) { return leggiStringa(this.u8, o, len) }

    writeStr(o, s) {
      o += this.write(o, s)
      this.write8(o, 0)
      return s.length + 1
    }

    write(o, buf) {
      if (buf instanceof ArrayBuffer) return this.write(o, new Uint8Array(buf))
      if (typeof buf === 'string') return this.write(o, new TextEncoder().encode(buf))
      new Uint8Array(this.buffer, o, buf.length).set(buf)
      return buf.length
    }
  }

  // File system in memoria (memfs.wasm): contiene le librerie, il sorgente e i file prodotti.
  class MemFS {
    constructor(moduloMemfs) {
      this.output = ''
      this.stdin = new Uint8Array(0)
      this.posStdin = 0
      this.hostMem = null
      const env = importa(this, ['abort', 'host_write', 'host_read', 'memfs_log', 'copy_in', 'copy_out'])
      this.pronto = WebAssembly.instantiate(moduloMemfs, { env }).then(istanza => {
        this.exports = istanza.exports
        this.mem = new Memoria(this.exports.memory)
        this.exports.init()
      })
    }

    impostaStdin(testo) {
      this.stdin = new TextEncoder().encode(testo)
      this.posStdin = 0
    }

    // restituisce tutto ciò che è stato scritto su stdout e stderr e svuota il buffer
    prendiOutput() {
      const o = this.output
      this.output = ''
      return o
    }

    addDirectory(percorso) {
      this.mem.check()
      this.mem.write(this.exports.GetPathBuf(), percorso)
      this.exports.AddDirectoryNode(percorso.length)
    }

    addFile(percorso, contenuto) {
      if (typeof contenuto === 'string') contenuto = new TextEncoder().encode(contenuto)
      const lunghezza = contenuto instanceof ArrayBuffer ? contenuto.byteLength : contenuto.length
      this.mem.check()
      this.mem.write(this.exports.GetPathBuf(), percorso)
      const inode = this.exports.AddFileNode(percorso.length, lunghezza)
      const indirizzo = this.exports.GetFileNodeAddress(inode)
      this.mem.check()
      this.mem.write(indirizzo, contenuto)
    }

    getFileContents(percorso) {
      this.mem.check()
      this.mem.write(this.exports.GetPathBuf(), percorso)
      const inode = this.exports.FindNode(percorso.length)
      const indirizzo = this.exports.GetFileNodeAddress(inode)
      const dimensione = this.exports.GetFileNodeSize(inode)
      return new Uint8Array(this.mem.buffer, indirizzo, dimensione).slice()
    }

    abort() { throw new Error('abort') }

    host_write(fd, iovs, iovsLen, scrittiOut) {
      this.hostMem.check()
      let dimensione = 0
      const pezzi = []
      for (let i = 0; i < iovsLen; ++i) {
        const buf = this.hostMem.read32(iovs)
        const len = this.hostMem.read32(iovs + 4)
        iovs += 8
        pezzi.push(this.hostMem.u8.slice(buf, buf + len))
        dimensione += len
      }
      this.hostMem.write32(scrittiOut, dimensione)
      const dec = this.decoder ??= new TextDecoder()
      for (const p of pezzi) this.output += dec.decode(p, { stream: true })
      // un programma che stampa all'infinito non deve riempire la memoria del browser
      if (this.output.length > 2_000_000) throw new Error('output troppo lungo')
      return ESUCCESS
    }

    host_read(fd, iovs, iovsLen, lettiOut) {
      this.hostMem.check()
      let dimensione = 0
      for (let i = 0; i < iovsLen; ++i) {
        const buf = this.hostMem.read32(iovs)
        const len = this.hostMem.read32(iovs + 4)
        iovs += 8
        const n = Math.min(len, this.stdin.length - this.posStdin)
        if (n === 0) break
        this.hostMem.write(buf, this.stdin.subarray(this.posStdin, this.posStdin + n))
        dimensione += n
        this.posStdin += n
        if (n !== len) break
      }
      this.hostMem.write32(lettiOut, dimensione)
      return ESUCCESS
    }

    memfs_log(buf, len) {
      this.mem.check()
      console.log(this.mem.readStr(buf, len))
    }

    copy_out(dst, src, size) {
      this.hostMem.check()
      this.mem.check()
      new Uint8Array(this.hostMem.buffer, dst, size).set(new Uint8Array(this.mem.buffer, src, size))
    }

    copy_in(dst, src, size) {
      this.mem.check()
      this.hostMem.check()
      new Uint8Array(this.mem.buffer, dst, size).set(new Uint8Array(this.hostMem.buffer, src, size))
    }
  }

  // Un programma WASI (clang, lld o il programma dello studente) che usa il MemFS.
  class Programma {
    constructor(modulo, memfs, ...argv) {
      this.argv = argv
      this.memfs = memfs
      const wasi_unstable = importa(this, [
        'proc_exit', 'environ_sizes_get', 'environ_get', 'args_sizes_get', 'args_get',
        'random_get', 'clock_time_get', 'poll_oneoff',
      ])
      Object.assign(wasi_unstable, memfs.exports)
      this.pronto = WebAssembly.instantiate(modulo, { wasi_unstable, env: {} }).then(istanza => {
        this.exports = istanza.exports
        this.mem = new Memoria(this.exports.memory)
        memfs.hostMem = this.mem
      })
    }

    // esegue il programma e restituisce il codice di uscita
    async esegui() {
      await this.pronto
      try {
        this.exports._start()
        return 0
      } catch (e) {
        if (e instanceof ProcExit) return e.code
        throw e
      }
    }

    proc_exit(codice) { throw new ProcExit(codice) }

    environ_sizes_get(contoOut, dimOut) {
      this.mem.check()
      this.mem.write64(contoOut, 0)
      this.mem.write64(dimOut, 0)
      return ESUCCESS
    }

    environ_get(ptrs) {
      this.mem.check()
      this.mem.write32(ptrs, 0)
      return ESUCCESS
    }

    args_sizes_get(argcOut, dimOut) {
      this.mem.check()
      const dim = this.argv.reduce((s, a) => s + new TextEncoder().encode(a).length + 1, 0)
      this.mem.write64(argcOut, this.argv.length)
      this.mem.write64(dimOut, dim)
      return ESUCCESS
    }

    args_get(ptrs, buf) {
      this.mem.check()
      for (const a of this.argv) {
        this.mem.write32(ptrs, buf)
        ptrs += 4
        buf += this.mem.writeStr(buf, a)
      }
      this.mem.write32(ptrs, 0)
      return ESUCCESS
    }

    random_get(buf, len) {
      this.mem.check()
      crypto.getRandomValues(new Uint8Array(this.mem.buffer, buf, len))
      return ESUCCESS
    }

    clock_time_get() { throw new NonImplementato('clock_time_get') }
    poll_oneoff() { throw new NonImplementato('poll_oneoff') }
  }

  // Estrae nel MemFS l'archivio tar con gli header e le librerie del C++.
  function estraiTar(buffer, memfs) {
    const u8 = new Uint8Array(buffer)
    let o = 0
    const str = len => { const s = leggiStringa(u8, o, len); o += len; return s }
    const ottale = len => parseInt(str(len), 8)
    const allinea = () => { o = (o + 511) & ~511 }
    while (o + 512 <= u8.length) {
      const nome = str(100)
      o += 24 // mode, owner, group
      const dimensione = ottale(12)
      o += 20 // mtime, checksum
      const tipo = str(1)
      o += 100 // linkname
      if (str(8) !== 'ustar  ') break
      o += 32 + 32 + 8 + 8 + 155
      allinea()
      if (tipo === '0') {
        memfs.addFile(nome, u8.subarray(o, o + dimensione))
        o += dimensione
        allinea()
      } else if (tipo === '5') {
        memfs.addDirectory(nome)
      }
    }
  }

  return { MemFS, Programma, estraiTar }
})()
