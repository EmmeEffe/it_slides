// L'editor del codice: CodeMirror se la CDN risponde, altrimenti una semplice textarea.
// Il codice viene salvato nel browser, così non si perde ricaricando la pagina.

export function memoria(chiave) {
  return {
    leggi() { try { return localStorage.getItem(chiave) } catch { return null } },
    salva(testo) { try { localStorage.setItem(chiave, testo) } catch { /* niente */ } },
  }
}

export function creaEditor(contenitore, testo, suModifica) {
  if (window.CodeMirror) {
    const cm = window.CodeMirror(contenitore, {
      value: testo,
      mode: 'text/x-c++src',
      lineNumbers: true,
      indentUnit: 4,
      tabSize: 4,
      matchBrackets: true,
      autoCloseBrackets: true,
      viewportMargin: Infinity,
      lineWrapping: true,
      extraKeys: { Tab: c => c.execCommand('insertSoftTab') },
    })
    let segnate = []
    cm.on('change', () => suModifica(cm.getValue()))
    return {
      valore: () => cm.getValue(),
      imposta: v => cm.setValue(v),
      segnaRighe(righe) {
        for (const [r, classe] of segnate) cm.removeLineClass(r, 'background', classe)
        segnate = righe.filter(([r]) => r >= 1 && r <= cm.lineCount()).map(([r, classe]) => [r - 1, classe])
        for (const [r, classe] of segnate) cm.addLineClass(r, 'background', classe)
      },
      vaiARiga(r) {
        cm.focus()
        cm.setCursor({ line: r - 1, ch: 0 })
        cm.scrollIntoView({ line: r - 1, ch: 0 }, 80)
      },
      tastiera: cm.getWrapperElement(),
    }
  }
  const ta = document.createElement('textarea')
  ta.className = 'editor-semplice'
  ta.spellcheck = false
  ta.value = testo
  contenitore.append(ta)
  ta.addEventListener('input', () => suModifica(ta.value))
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end')
      suModifica(ta.value)
    }
  })
  return {
    valore: () => ta.value,
    imposta: v => { ta.value = v },
    segnaRighe() {},
    vaiARiga(r) {
      const righe = ta.value.split('\n')
      const inizio = righe.slice(0, r - 1).reduce((s, l) => s + l.length + 1, 0)
      ta.focus()
      ta.setSelectionRange(inizio, inizio + (righe[r - 1]?.length ?? 0))
    },
    tastiera: ta,
  }
}
