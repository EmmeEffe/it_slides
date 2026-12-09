// Compila tutte le presentazioni (cartelle cl<N>/<argomento>/slides.md) in dist/,
// esporta ciascuna anche in PDF e crea dist/index.html con l'elenco.
// Con `npm run build -- --senza-pdf` salta l'esportazione PDF (più veloce in locale).
// I file nella cartella cl<N>/file/ (es. codice da scaricare) vengono copiati così come sono
// in dist/cl<N>/file/ e compaiono nell'indice sotto la classe.
// Gli esercizi (cl<N>/esercizi/*.md, vedi scripts/esercizi.mjs) diventano pagine HTML in
// dist/cl<N>/esercizi/. Con `npm run build -- --solo-esercizi` salta le slide (anteprima veloce).
// Gli strumenti (cl<N>/strumenti/<nome>/index.html, pagine HTML già pronte come il simulatore
// del moto) vengono copiati così come sono in dist/cl<N>/strumenti/ e compaiono nell'indice
// sotto "Laboratori", con il <title> della pagina, la sua <meta name="description"> e
// nell'ordine dato da <meta name="ordine">. La cartella comune/ (parti condivise) non è uno
// strumento e non compare.

import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { elencoEsercizi, scriviEsercizi, stelline } from './esercizi.mjs'

const radice = resolve(import.meta.dirname, '..')
const dist = join(radice, 'dist')

// su GitHub Actions il sito è pubblicato in /<nome-repo>/
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'presentazioni'

const soloEsercizi = process.argv.includes('--solo-esercizi')
const conPdf = !soloEsercizi && !process.argv.includes('--senza-pdf')
// nome che Slidev dà al PDF esportato con --download
const filePdf = 'slidev-exported.pdf'

const sottocartelle = dir => readdirSync(dir, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name)
  .sort()

const fileIn = dir => existsSync(dir)
  ? readdirSync(dir, { withFileTypes: true })
      .filter(d => d.isFile() && !d.name.startsWith('.'))
      .map(d => d.name)
      .sort()
  : []

function titolo(file) {
  const intestazione = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)
  const riga = intestazione?.[1].match(/^title:\s*(.+)$/m)
  return riga ? riga[1].trim().replace(/^['"]|['"]$/g, '') : null
}

// <title>, descrizione e ordine di una pagina di strumento
function infoStrumento(file) {
  const html = readFileSync(file, 'utf8')
  const meta = nome => html.match(new RegExp(`<meta name="${nome}" content="([^"]*)"`))?.[1]
  return {
    titolo: html.match(/<title>([^<]*)<\/title>/)?.[1].trim(),
    descrizione: meta('description'),
    ordine: Number(meta('ordine') ?? 1000),
  }
}

const elencoStrumenti = (classe, dir) => existsSync(dir)
  ? sottocartelle(dir)
      .filter(nome => nome !== 'comune' && existsSync(join(dir, nome, 'index.html')))
      .map(nome => ({ cartella: `${classe}/strumenti/${nome}`, nome, ...infoStrumento(join(dir, nome, 'index.html')) }))
      .sort((a, b) => a.ordine - b.ordine || a.nome.localeCompare(b.nome))
  : []

const classi = sottocartelle(radice)
  .filter(nome => /^cl\d+$/.test(nome))
  .map(classe => ({
    classe,
    presentazioni: sottocartelle(join(radice, classe))
      .filter(argomento => existsSync(join(radice, classe, argomento, 'slides.md')))
      .map(argomento => ({
        cartella: `${classe}/${argomento}`,
        argomento,
        titolo: titolo(join(radice, classe, argomento, 'slides.md')) ?? argomento,
      })),
    file: fileIn(join(radice, classe, 'file')),
    esercizi: elencoEsercizi(join(radice, classe, 'esercizi')),
    strumenti: elencoStrumenti(classe, join(radice, classe, 'strumenti')),
  }))
  .filter(c => c.presentazioni.length > 0 || c.file.length > 0 || c.esercizi.length > 0 || c.strumenti.length > 0)

rmSync(dist, { recursive: true, force: true })

for (const { presentazioni } of soloEsercizi ? [] : classi) {
  for (const { cartella } of presentazioni) {
    console.log(`\n▶ ${cartella}`)
    execFileSync('npx', [
      'slidev',
      'build',
      join(cartella, 'slides.md'),
      '--base',
      `/${repo}/${cartella}/`,
      '--out',
      join(dist, cartella),
      // esporta il PDF nella cartella della presentazione e mostra il pulsante di download;
      // --with-clicks crea una pagina per ogni click (animazioni ed evidenziazioni del codice)
      ...(conPdf ? ['--download', '--with-clicks'] : []),
    ], { cwd: radice, stdio: 'inherit' })
  }
}

for (const { classe, file } of classi) {
  if (file.length > 0)
    cpSync(join(radice, classe, 'file'), join(dist, classe, 'file'), { recursive: true })
}

for (const { classe, esercizi } of classi) {
  if (esercizi.length > 0) scriviEsercizi(esercizi, join(dist, classe, 'esercizi'))
}

for (const classe of sottocartelle(radice).filter(nome => /^cl\d+$/.test(nome))) {
  const strumenti = join(radice, classe, 'strumenti')
  if (existsSync(strumenti)) cpSync(strumenti, join(dist, classe, 'strumenti'), { recursive: true })
}

const sezioni = classi.map(({ classe, presentazioni, file, esercizi, strumenti }) => `
    <section>
      <h2>Classe ${classe.slice(2)}ª</h2>${presentazioni.length > 0 ? `
      <ul>
${presentazioni.map(p => `        <li><a href="${p.cartella}/">${p.titolo}</a>${conPdf ? ` <a class="pdf" href="${p.cartella}/${filePdf}" download="${p.argomento}.pdf">PDF</a>` : ''}</li>`).join('\n')}
      </ul>` : ''}${esercizi.length > 0 ? `
      <h3>Esercizi</h3>
      <ul>
${esercizi.map(e => `        <li><a href="${classe}/esercizi/${e.nome}.html">${e.titolo}</a>${e.livello ? ` <span class="livello" title="Difficoltà ${e.livello} su 3">${stelline(e.livello)}</span>` : ''}</li>`).join('\n')}
      </ul>` : ''}${strumenti.length > 0 ? `
      <h3>Laboratori</h3>
      <ul>
${strumenti.map(t => `        <li><a href="${t.cartella}/">${t.titolo ?? t.nome}</a>${t.descrizione ? `<span class="descrizione">${t.descrizione}</span>` : ''}</li>`).join('\n')}
      </ul>` : ''}${file.length > 0 ? `
      <h3>File</h3>
      <ul>
${file.map(nome => `        <li><a href="${classe}/file/${encodeURIComponent(nome)}" download>${nome}</a></li>`).join('\n')}
      </ul>` : ''}
    </section>`).join('\n')

writeFileSync(join(dist, 'index.html'), `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Presentazioni</title>
  <style>
    :root { color-scheme: light dark; --testo: #1f2937; --sfondo: #fafafa; --link: #2563eb; --bordo: #e5e7eb; }
    @media (prefers-color-scheme: dark) {
      :root { --testo: #e5e7eb; --sfondo: #121212; --link: #60a5fa; --bordo: #2a2a2a; }
    }
    body { margin: 0; background: var(--sfondo); color: var(--testo); font: 17px/1.6 system-ui, sans-serif; }
    main { max-width: 40rem; margin: 0 auto; padding: 3rem 1rem; }
    h1 { margin: 0 0 2rem; }
    h2 { font-size: 1.1rem; border-bottom: 1px solid var(--bordo); padding-bottom: 0.3rem; }
    h3 { font-size: 0.95rem; margin: 1rem 0 0; opacity: 0.8; }
    ul { padding-left: 1.2rem; }
    a { color: var(--link); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .livello { margin-left: 0.4rem; color: #d97706; font-size: 0.85rem; letter-spacing: 0.1em; }
    .descrizione { display: block; font-size: 0.88rem; opacity: 0.7; line-height: 1.4; margin-bottom: 0.3rem; }
    a.pdf { margin-left: 0.5rem; padding: 0 0.4rem; border: 1px solid var(--bordo); border-radius: 4px; font-size: 0.8rem; }
  </style>
</head>
<body>
  <main>
    <h1>Presentazioni</h1>
${sezioni}
  </main>
</body>
</html>
`)

console.log(`\n✓ Presentazioni compilate in dist/: ${classi.flatMap(c => c.presentazioni).length}`)
