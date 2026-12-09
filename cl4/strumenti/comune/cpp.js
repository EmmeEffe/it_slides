// Parti comuni a tutti i simulatori per il C++ nascosto: il codice messo prima della classe
// dello studente, le funzioni "prova" che chiamano i metodi solo se esistono, la traduzione
// degli errori del compilatore e degli errori durante l'esecuzione. Non tocca la pagina,
// così si può provare anche con Node.

// #line fa sì che il compilatore conti le righe a partire dalla classe dello studente
// ("classe") e indichi con "nascosto" gli errori nel codice che lo studente non vede
export const PRIMA = `#include <iostream>
#include <cmath>
#include <string>
using namespace std;
#line 1 "classe"
`

// I metodi sono facoltativi, così lo studente può compilare dopo ogni step. Per ogni metodo
// ci sono due funzioni "prova": il compilatore sceglie la prima
// solo se il metodo esiste ed è public, altrimenti la seconda, che restituisce false.
export const prova = (nome, chiamata, firma, corpo) => `
template <class T> auto ${nome}(T& m, ${firma}, int) -> decltype(${chiamata}, bool()) { ${corpo}; return true; }
template <class T> bool ${nome}(T&, ${firma}, long) { return false; }`

// dopo la classe: da qui gli errori sono nel codice nascosto
export const INIZIO_NASCOSTO = `
#line 1 "nascosto"
#include <cstdio>
`

// ---------------------------------------------------------------------------------------
// Errori del compilatore

export const it = n => Math.abs(n) >= 1e9
  ? n.toExponential(3).replace('.', ',') // es. un attributo mai inizializzato
  : n.toLocaleString('it-IT', { maximumFractionDigits: 4 })

// errori frequenti tradotti; il messaggio originale in inglese resta visibile sotto
const traduzioni = classe => [
  [/^candidate constructor \(the implicit (copy|move|default) constructor\) not viable/, () => null], // rumore: non li ha scritti lo studente
  [/^expected ';' after class$/, () => 'Manca il punto e virgola ; dopo la graffa } che chiude la classe.'],
  [/^expected ';' (after|at end of)/, () => 'Manca un punto e virgola ;'],
  [/^use of undeclared identifier '(\w+)'/, n => `"${n}" non è stato dichiarato. Controlla come l'hai scritto (maiuscole e minuscole contano) e che sia dichiarato prima di usarlo.`],
  [/^unknown type name '(\w+)'/, n => `Il tipo "${n}" non esiste. Controlla come l'hai scritto.`],
  [/^C\+\+ requires a type specifier for all declarations/, () => `Manca il tipo: davanti al nome va scritto il tipo (ad esempio double). Se è il costruttore, deve chiamarsi esattamente come la classe: ${classe}.`],
  [/^constructor cannot have a return type/, () => `Il costruttore non ha tipo di ritorno: davanti a ${classe}(...) non va scritto void, double o altro.`],
  [/^(expected '}'|extraneous closing brace|expected unqualified-id|expected member name or ';')/, () => 'Controlla le parentesi graffe { } e la riga precedente: forse manca qualcosa o c\'è qualcosa di troppo.'],
  [/^expected expression/, () => 'Il compilatore si aspettava un valore o un calcolo e non l\'ha trovato.'],
  [/^expected '\)'/, () => 'Manca una parentesi tonda chiusa ).'],
  [/^(non-void function does not return a value|control reaches end of non-void function|control may reach end of non-void function)/, () => 'Il metodo deve restituire un valore con return.'],
  [/^explicitly assigning value of variable of type '.*' to itself/, () => 'Stai assegnando una variabile a se stessa. Se il parametro del costruttore ha lo stesso nome dell\'attributo, il parametro "nasconde" l\'attributo: cambia nome al parametro.'],
  [/^(field|variable) '(\w+)' is uninitialized when used/, (_, n) => `"${n}" viene usato prima di avere un valore.`],
  [/^(unused variable|private field) '(\w+)'( is not used)?/, (_, n) => `"${n}" non viene mai usato.`],
  [/^redefinition of '(\w+)'/, n => `"${n}" è definito due volte.`],
  [/^duplicate member '(\w+)'/, n => `"${n}" è dichiarato due volte nella classe.`],
  [/^'(\w+)' is a private member of/, n => `"${n}" è private: da fuori dalla classe non si può usare.`],
  [/^return type of out-of-line definition|^out-of-line definition/, () => 'La definizione del metodo fuori dalla classe non corrisponde alla dichiarazione.'],
  [/^too few arguments to function call/, () => 'Mancano dei valori tra le parentesi: la funzione ne vuole di più.'],
  [/^too many arguments to function call/, () => 'Ci sono troppi valori tra le parentesi: la funzione ne vuole di meno.'],
  [/^all paths through this function will call itself/, () => 'La funzione chiama sempre se stessa e non si ferma mai: manca il caso base, cioè un if che la fa finire.'],
  [/^no matching constructor for initialization of/, () => 'Nessun costruttore accetta questi valori.'],
  [/^declared private here/, () => 'Qui è dichiarato private.'],
  [/^previous definition is here/, () => 'Qui c\'è la prima definizione.'],
  [/^'(\w+)' declared here/, n => `Qui è dichiarato "${n}".`],
  [/^candidate constructor not viable: requires .*but no arguments were provided/, () => `Questo costruttore vuole dei valori, ma deve essere ${classe}(), senza parametri.`],
  [/^candidate constructor .*not viable: requires (\d+) arguments?, but (\d+) (was|were) provided/, (r, p) => `Questo costruttore vuole ${r} ${r === '1' ? 'valore' : 'valori'}, ma ne arrivano ${p}.`],
]

function traduci(messaggio, classe, extra) {
  for (const [re, f] of [...extra, ...traduzioni(classe)]) {
    const m = messaggio.match(re)
    if (m) return f(...m.slice(1))
  }
  return undefined
}

// Problemi con il codice nascosto: vuol dire che la classe non ha la forma richiesta.
// Ogni simulatore aggiunge i suoi (problemi) e il messaggio generico (requisiti).
export const problemiComuni = classe => [
  [/redefinition of 'main'/, 'Non scrivere il main: lo aggiunge la pagina. Scrivi solo la classe.'],
  [new RegExp(`unknown type name '${classe}'|use of undeclared identifier '${classe}'|'${classe}' does not|variable has incomplete type '${classe}'`),
    `Non trovo la classe ${classe}: deve chiamarsi esattamente ${classe}, con le maiuscole al posto giusto.`],
  [new RegExp(`calling a private constructor|'${classe}' is a private member`), 'Il costruttore deve essere public.'],
  [new RegExp(`no matching constructor for initialization of '${classe}'`),
    `Il costruttore deve essere ${classe}(), senza parametri: i valori iniziali li scrivi dentro il costruttore. Per cambiarli ci sono i setter.`],
]

// Restituisce { errori, avvisi }: ogni elemento ha riga (o null), testo e originale.
export function leggiDiagnostica(testo, { classe, problemi = [], requisiti, traduzioni: extra = [] }) {
  const voci = []
  for (const riga of testo.split('\n')) {
    const m = riga.match(/^(.+?):(\d+):(\d+): (fatal error|error|warning|note): (.*)$/)
    if (m) voci.push({ file: m[1], riga: Number(m[2]), colonna: Number(m[3]), tipo: m[4], messaggio: m[5] })
  }
  const errori = []
  const avvisi = []
  const nellaClasse = voci.filter(v => v.file === 'classe')
  const erroriClasse = nellaClasse.filter(v => v.tipo !== 'warning' && v.tipo !== 'note')

  for (const v of nellaClasse) {
    const testoIt = traduci(v.messaggio, classe, extra)
    if (testoIt === null) continue
    const voce = { riga: v.riga, testo: testoIt ?? v.messaggio, originale: testoIt ? v.messaggio : null, nota: v.tipo === 'note' }
    if (v.tipo === 'warning') avvisi.push(voce)
    else errori.push(voce)
  }

  // gli errori nel codice nascosto contano solo se la classe in sé non ha errori:
  // altrimenti sono quasi sempre una conseguenza di quelli
  const erroriNascosto = voci.filter(v => v.file !== 'classe' && (v.tipo === 'error' || v.tipo === 'fatal error'))
  if (erroriClasse.length === 0 && erroriNascosto.length > 0) {
    const visti = new Set()
    for (const v of erroriNascosto) {
      const problema = [...problemi, ...problemiComuni(classe)].find(([re]) => re.test(v.messaggio))
      const testoIt = problema ? problema[1] : requisiti
      if (visti.has(testoIt)) continue
      visti.add(testoIt)
      errori.unshift({ riga: null, testo: testoIt, originale: v.messaggio, nota: false })
    }
  }

  // il linker non trova il main (succede solo dove il main lo scrive lo studente)
  if (/undefined symbol: (main|__main_argc_argv|__original_main)\b/.test(testo))
    errori.push({ riga: null, testo: 'Manca la funzione main: scrivi int main() { … } con dentro il tuo programma.', originale: null, nota: false })

  // il compilatore ha fallito senza messaggi riconoscibili (es. errore del linker)
  if (errori.length === 0 && voci.length === 0 && testo.trim() !== '')
    errori.push({ riga: null, testo: 'La compilazione non è riuscita.', originale: testo.trim(), nota: false })

  return { errori, avvisi }
}

// Errori durante l'esecuzione (il programma compila ma si blocca o si ferma).
export function spiegaErroreEsecuzione(r) {
  if (r.scaduto)
    return 'Il programma non termina: dopo 3 secondi l\'ho fermato. Controlla che nella classe non ci sia un ciclo infinito.'
  if (/output troppo lungo/.test(r.errore ?? ''))
    return 'Il programma ha dato troppi comandi e l\'ho fermato: forse c\'è un ciclo o una ricorsione che non finisce.'
  if (/call stack|stack overflow|out of bounds/i.test(r.errore ?? ''))
    return 'Il programma si è fermato: forse una funzione ricorsiva chiama se stessa troppe volte (manca il caso base?).'
  if (/unreachable/.test(r.errore ?? ''))
    return 'Il programma si è fermato con un errore. Succede spesso quando un metodo che deve restituire un valore arriva alla fine senza un return.'
  if (r.errore)
    return `Il programma si è fermato con un errore (${r.errore}).`
  if (r.codice !== 0)
    return `Il programma è terminato con il codice di errore ${r.codice}.`
  return null
}

// Il metodo è scritto nel codice (togliendo i commenti)? Serve per capire se un metodo
// facoltativo manca davvero o se c'è ma la pagina non riesce a usarlo (es. è private).
export function scritto(classe, metodo) {
  const senzaCommenti = classe.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  return new RegExp(`\\b${metodo}\\s*\\(`).test(senzaCommenti)
}


// ---------------------------------------------------------------------------------------
// Verifica: confronto tra numeri con un po' di tolleranza

export const uguale = (a, b, relativa = 1e-6, assoluta = 0) =>
  Math.abs(a - b) <= Math.max(assoluta, relativa * Math.max(1, Math.abs(b)))
