// Trasforma gli esercizi (file cl<N>/esercizi/*.md) in pagine HTML.
//
// Formato di un esercizio:
//
//   ---
//   title: Somma di un vettore
//   livello: 1            (facoltativo, da 1 a 3: compare come stelline nell'indice)
//   ---
//
//   Testo dell'esercizio, sempre visibile...
//
//   ## Aiuto: i passaggi
//   ...
//
//   ## Aiuto: codice da completare
//   ...
//
// Ogni sezione "## ..." è un aiuto: all'inizio si vede solo il primo pulsante, il successivo
// compare quando lo studente apre quello prima. Nel codice, "___" indica uno spazio da riempire.

import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import MarkdownIt from 'markdown-it'
import { createHighlighter } from 'shiki'

const linguaggi = ['cpp', 'c', 'python', 'java', 'javascript', 'html', 'css', 'sql', 'bash']
const highlighter = await createHighlighter({ themes: ['github-light', 'github-dark'], langs: linguaggi })

const md = new MarkdownIt({
  html: true,
  highlight(codice, lingua) {
    const lang = linguaggi.includes(lingua) ? lingua : 'text'
    const html = highlighter.codeToHtml(codice.replace(/\n$/, ''), {
      lang,
      themes: { light: 'github-light', dark: 'github-dark' },
    })
    // evidenzia gli spazi da riempire
    return html.replace(/_{3,}/g, m => `<mark class="buco">${m}</mark>`)
  },
})

// mette ogni blocco di codice in un contenitore con il pulsante per copiarlo
const fence = md.renderer.rules.fence
md.renderer.rules.fence = (...args) =>
  `<div class="codice"><button type="button" class="copia">Copia</button>${fence(...args)}</div>\n`

// anche nel testo, `___` si vede come uno spazio da riempire
const codeInline = md.renderer.rules.code_inline
// le tabelle larghe scorrono in orizzontale sul telefono invece di uscire dalla pagina
md.renderer.rules.table_open = () => '<div class="tabella"><table>\n'
md.renderer.rules.table_close = () => '</table></div>\n'

md.renderer.rules.code_inline = (tokens, i, ...resto) => /^_{3,}$/.test(tokens[i].content)
  ? `<mark class="buco">${tokens[i].content}</mark>`
  : codeInline(tokens, i, ...resto)

const escape = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

function leggi(file) {
  const sorgente = readFileSync(file, 'utf8')
  const intestazione = sorgente.match(/^---\n([\s\S]*?)\n---\n?/)
  const dati = Object.fromEntries(
    (intestazione?.[1] ?? '').split('\n')
      .map(riga => riga.match(/^(\w+):\s*(.+)$/))
      .filter(Boolean)
      .map(([, chiave, valore]) => [chiave, valore.trim().replace(/^['"]|['"]$/g, '')]),
  )
  const corpo = sorgente.slice(intestazione?.[0].length ?? 0)
  // il testo è tutto ciò che sta prima del primo "## ", ogni "## " successivo è un aiuto
  const [testo, ...resto] = corpo.split(/^## +/m)
  const aiuti = resto.map(sezione => {
    const a = sezione.indexOf('\n')
    return { titolo: sezione.slice(0, a).trim(), corpo: sezione.slice(a + 1) }
  })
  const nome = basename(file, '.md')
  return {
    nome,
    titolo: dati.title ?? nome,
    livello: Math.min(3, Math.max(0, Number(dati.livello) || 0)),
    testo,
    aiuti,
  }
}

// elenco degli esercizi di una cartella, in ordine di nome (01-..., 02-..., ...)
export function elencoEsercizi(cartella) {
  if (!existsSync(cartella)) return []
  return readdirSync(cartella)
    .filter(f => f.endsWith('.md') && !f.startsWith('.'))
    .sort()
    .map(f => leggi(join(cartella, f)))
}

export const stelline = livello => livello ? '★'.repeat(livello) + '☆'.repeat(3 - livello) : ''

export function scriviEsercizi(esercizi, cartellaDist) {
  mkdirSync(cartellaDist, { recursive: true })
  esercizi.forEach((es, i) => {
    const precedente = esercizi[i - 1]
    const successivo = esercizi[i + 1]
    writeFileSync(join(cartellaDist, `${es.nome}.html`), pagina(es, precedente, successivo))
  })
}

function pagina(es, precedente, successivo) {
  const aiuti = es.aiuti.map((a, i) => `
    <details class="aiuto"${i > 0 ? ' hidden' : ''}>
      <summary><span class="numero">${i + 1}</span> ${escape(a.titolo)}</summary>
      <div class="contenuto">
${md.render(a.corpo)}
      </div>
    </details>`).join('\n')

  const navigazione = [
    precedente ? `<a href="${precedente.nome}.html">← ${escape(precedente.titolo)}</a>` : '<span></span>',
    successivo ? `<a href="${successivo.nome}.html">${escape(successivo.titolo)} →</a>` : '<span></span>',
  ].join('\n      ')

  return `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(es.titolo)}</title>
  <style>
    :root {
      color-scheme: light dark;
      --testo: #1f2937; --tenue: #6b7280; --sfondo: #fafafa; --carta: #ffffff; --link: #2563eb;
      --bordo: #e5e7eb; --aiuto: #b45309; --aiuto-sfondo: #fffbeb; --buco: #fde68a;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --testo: #e5e7eb; --tenue: #9ca3af; --sfondo: #121212; --carta: #1b1b1b; --link: #60a5fa;
        --bordo: #2f2f2f; --aiuto: #fbbf24; --aiuto-sfondo: #1f1a10; --buco: #78591a;
      }
      .shiki, .shiki span { color: var(--shiki-dark) !important; background-color: var(--shiki-dark-bg) !important; }
    }
    body { margin: 0; background: var(--sfondo); color: var(--testo); font: 17px/1.6 system-ui, sans-serif; }
    main { max-width: 46rem; margin: 0 auto; padding: 2rem 1rem 4rem; }
    a { color: var(--link); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .torna { font-size: 0.9rem; }
    h1 { margin: 0.5rem 0 0.2rem; line-height: 1.25; }
    .livello { color: var(--aiuto); letter-spacing: 0.1em; }
    .testo { background: var(--carta); border: 1px solid var(--bordo); border-radius: 8px; padding: 0.5rem 1.4rem; margin: 1.5rem 0 2rem; }
    .invito { color: var(--tenue); font-size: 0.95rem; margin-bottom: 0.8rem; }
    .tabella { overflow-x: auto; }
    table { border-collapse: collapse; margin: 1rem 0; }
    th, td { border: 1px solid var(--bordo); padding: 0.3rem 0.8rem; }
    th { background: var(--sfondo); font-weight: 600; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em; }
    :not(pre) > code { background: var(--bordo); padding: 0.1em 0.35em; border-radius: 4px; }
    .aiuto { border: 1px solid var(--bordo); border-left: 4px solid var(--aiuto); border-radius: 8px; background: var(--carta); margin-bottom: 1rem; }
    .aiuto summary { cursor: pointer; padding: 0.8rem 1rem; font-weight: 600; list-style: none; display: flex; align-items: center; gap: 0.6rem; }
    .aiuto summary::-webkit-details-marker { display: none; }
    .aiuto summary::after { content: "▾"; margin-left: auto; transition: transform 0.2s; color: var(--tenue); }
    .aiuto[open] summary::after { transform: rotate(180deg); }
    .aiuto[open] summary { border-bottom: 1px solid var(--bordo); background: var(--aiuto-sfondo); border-radius: 8px 8px 0 0; }
    .numero { display: inline-grid; place-items: center; width: 1.6rem; height: 1.6rem; border-radius: 50%; background: var(--aiuto); color: var(--carta); font-size: 0.85rem; }
    .contenuto { padding: 0.2rem 1.4rem 0.6rem; }
    .contenuto li { margin-bottom: 0.4rem; }
    .codice { position: relative; }
    .shiki { padding: 1rem; border-radius: 6px; overflow-x: auto; border: 1px solid var(--bordo); font-size: 0.92rem; line-height: 1.5; }
    .buco { background: var(--buco); color: inherit !important; border-radius: 3px; padding: 0 0.1em; }
    .copia { position: absolute; top: 0.5rem; right: 0.5rem; font: inherit; font-size: 0.8rem; padding: 0.15rem 0.6rem; border: 1px solid var(--bordo); border-radius: 4px; background: var(--carta); color: var(--testo); cursor: pointer; }
    nav { display: flex; justify-content: space-between; gap: 1rem; margin-top: 3rem; padding-top: 1rem; border-top: 1px solid var(--bordo); font-size: 0.95rem; }
  </style>
</head>
<body>
  <main>
    <a class="torna" href="../../index.html">← Tutte le presentazioni e gli esercizi</a>
    <h1>${escape(es.titolo)}</h1>
    ${es.livello ? `<div class="livello" title="Difficoltà ${es.livello} su 3">${stelline(es.livello)}</div>` : ''}

    <section class="testo">
${md.render(es.testo)}
    </section>
${es.aiuti.length > 0 ? `
    <p class="invito">Prova prima da solo. Se ti blocchi, apri un aiuto alla volta.</p>
${aiuti}` : ''}

    <nav>
      ${navigazione}
    </nav>
  </main>
  <script>
    // un aiuto compare solo dopo che è stato aperto quello precedente
    const aiuti = [...document.querySelectorAll('.aiuto')]
    aiuti.forEach((a, i) => a.addEventListener('toggle', () => {
      if (a.open && aiuti[i + 1]) aiuti[i + 1].hidden = false
    }))
    document.querySelectorAll('.copia').forEach(b => b.addEventListener('click', async () => {
      await navigator.clipboard.writeText(b.parentElement.querySelector('pre').innerText)
      b.textContent = 'Copiato!'
      setTimeout(() => { b.textContent = 'Copia' }, 1500)
    }))
  </script>
</body>
</html>
`
}
