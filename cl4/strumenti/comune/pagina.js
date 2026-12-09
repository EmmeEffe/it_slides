// Pezzi di pagina comuni a tutti gli strumenti: preparazione del compilatore con la barra di
// avanzamento, compilazione con gli errori tradotti e segnati nell'editor, messaggi.

import { leggiDiagnostica } from './cpp.js'
import { it } from './grafici.js'

export const escape = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// Avvia il download del compilatore (la prima volta circa 60 MB) mostrando l'avanzamento.
// occupato() dice se la pagina sta già scrivendo altro nella riga di stato.
export function preparaCompilatore(compilatore, { barra, scriviStato, occupato, suErrore }) {
  const MB = n => it(n / 1e6, 0)
  const stato = { pronto: false }
  stato.promessa = compilatore.prepara(({ arrivati, totale }) => {
    barra.hidden = false
    barra.firstElementChild.style.width = `${Math.min(100, arrivati / totale * 100)}%`
    if (!occupato()) scriviStato(`Preparo il compilatore C++: ${MB(arrivati)} di ${MB(totale)} MB (solo la prima volta)…`)
  }).then(() => {
    stato.pronto = true
    barra.hidden = true
    if (!occupato()) scriviStato('Compilatore pronto.')
  }, errore => {
    barra.hidden = true
    scriviStato('')
    suErrore(errore)
    throw errore
  })
  stato.promessa.catch(() => {})
  return stato
}

// voci: [{ tipo: 'errore' | 'avviso' | '', etichetta, testo, riga?, originale? }]
// output: righe stampate dal programma dello studente
export function htmlMessaggi(voci, output = []) {
  const html = voci.map(v => `
    <div class="voce ${v.tipo}">
      ${v.riga ? `<button type="button" class="riga" data-riga="${v.riga}">riga ${v.riga}</button>` : ''}<span class="etichetta">${escape(v.etichetta)}</span>
      ${escape(v.testo)}
      ${v.originale ? `<small>${escape(v.originale)}</small>` : ''}
    </div>`)
  if (output.length > 0) {
    const mostrate = output.slice(0, 60)
    html.push(`
    <div class="voce">
      <span class="etichetta">Il tuo codice ha stampato:</span>
      <pre class="output">${escape(mostrate.join('\n'))}${output.length > mostrate.length ? `\n… (altre ${output.length - mostrate.length} righe)` : ''}</pre>
    </div>`)
  }
  return html.join('')
}

// Compila e prepara le voci da mostrare; segna nell'editor le righe con errori e avvisi.
export async function compilaConDiagnostica(compilatore, sorgente, diagnostica, editor) {
  const r = await compilatore.compila(sorgente)
  const { errori, avvisi } = leggiDiagnostica(r.diagnostica, diagnostica)
  editor.segnaRighe([
    ...avvisi.filter(a => a.riga).map(a => [a.riga, 'riga-avviso']),
    ...errori.filter(e => e.riga && !e.nota).map(e => [e.riga, 'riga-errore']),
  ])
  const voci = [
    ...errori.map(e => ({ ...e, tipo: e.nota ? 'avviso' : 'errore', etichetta: e.nota ? 'Nota:' : 'Errore:' })),
    ...avvisi.map(a => ({ ...a, tipo: 'avviso', etichetta: 'Attenzione:' })),
  ]
  const numeroErrori = errori.filter(e => !e.nota).length
  return { ok: r.ok, voci, numeroErrori }
}

export const statoNonCompila = n => `Il codice non compila: ${n === 1 ? 'c\'è un errore' : 'ci sono degli errori'} da correggere.`
