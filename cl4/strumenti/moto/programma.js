// Tutto ciò che riguarda il programma C++ nascosto: il codice aggiunto attorno alla classe
// dello studente, la traduzione degli errori del compilatore, la lettura dell'output e la
// verifica dei risultati. Non tocca la pagina, così si può provare anche con Node.

// ---------------------------------------------------------------------------------------
// Codice nascosto

export const SETTER = {
  x0: 'setPosizioneIniziale',
  v0: 'setVelocitaIniziale',
  a: 'setAccelerazione',
}

// valori che il costruttore deve dare: l'oggetto parte da fermo nell'origine con a = 1 m/s²
export const VALORI_COSTRUTTORE = { x0: 0, v0: 0, a: 1 }

export const CODICE_INIZIALE = `class Moto {
private:
    // Step 1: le variabili che descrivono il moto


public:
    // Step 2: il costruttore Moto()


    // Step 3: double posizione(double t)


    // Step 4: i setter ${SETTER.x0}, ${SETTER.v0}, ${SETTER.a}


    // Step 5: double velocita(double t) e double accelerazione(double t)


};
`

// #line fa sì che il compilatore conti le righe a partire dalla classe dello studente
// ("classe") e indichi con "nascosto" gli errori nel codice che lo studente non vede
const PRIMA = `#include <iostream>
#include <cmath>
#include <string>
using namespace std;
#line 1 "classe"
`

// Tutti i metodi tranne il costruttore sono facoltativi, così lo studente può compilare dopo
// ogni step. Per ogni metodo ci sono due funzioni "prova": il compilatore sceglie la prima
// solo se il metodo esiste ed è public, altrimenti la seconda, che restituisce false.
const prova = (nome, chiamata, firma, corpo) => `
template <class T> auto ${nome}(T& m, ${firma}, int) -> decltype(${chiamata}, bool()) { ${corpo}; return true; }
template <class T> bool ${nome}(T&, ${firma}, long) { return false; }`

const DOPO = `
#line 1 "nascosto"
#include <cstdio>
namespace nascosto_ {
${prova('posizione', 'double(m.posizione(t))', 'double t, double& r', 'r = m.posizione(t)')}
${prova('velocita', 'double(m.velocita(t))', 'double t, double& r', 'r = m.velocita(t)')}
${prova('accelerazione', 'double(m.accelerazione(t))', 'double t, double& r', 'r = m.accelerazione(t)')}
${prova('setX0', `m.${SETTER.x0}(v)`, 'double v', `m.${SETTER.x0}(v)`)}
${prova('setV0', `m.${SETTER.v0}(v)`, 'double v', `m.${SETTER.v0}(v)`)}
${prova('setA', `m.${SETTER.a}(v)`, 'double v', `m.${SETTER.a}(v)`)}
void stampa(bool c, double v) { if (c) std::printf(" %.12g", v); else std::printf(" -"); }
}
int main() {
    {
        Moto prova;
        int sx = nascosto_::setX0(prova, 0.0, 0), sv = nascosto_::setV0(prova, 0.0, 0), sa = nascosto_::setA(prova, 0.0, 0);
        std::printf("@setter %d %d %d\\n", sx, sv, sa);
    }
    int casi = 0;
    std::cin >> casi;
    for (int c = 0; c < casi; c++) {
        double x0 = 0, v0 = 0, a = 0, dt = 0;
        int usaSetter = 0, passi = 0;
        std::cin >> x0 >> v0 >> a >> usaSetter >> passi >> dt;
        Moto moto;
        if (usaSetter) {
            nascosto_::setX0(moto, x0, 0);
            nascosto_::setV0(moto, v0, 0);
            nascosto_::setA(moto, a, 0);
        }
        for (int i = 0; i <= passi; i++) {
            double t = i * dt, x = 0, v = 0, acc = 0;
            bool cx = nascosto_::posizione(moto, t, x, 0);
            bool cv = nascosto_::velocita(moto, t, v, 0);
            bool ca = nascosto_::accelerazione(moto, t, acc, 0);
            std::printf("@ %d %.12g", c, t);
            nascosto_::stampa(cx, x);
            nascosto_::stampa(cv, v);
            nascosto_::stampa(ca, acc);
            std::printf("\\n");
        }
    }
    std::fflush(stdout);
    return 0;
}
`

export const sorgenteCompleto = classe => PRIMA + classe + DOPO

// ---------------------------------------------------------------------------------------
// Input e output del programma

export const DURATA = 10 // secondi simulati
export const PASSI = 200

// il programma chiama i setter che esistono con i valori degli slider
export const inputSimulazione = ({ x0, v0, a }) => `1\n${x0} ${v0} ${a} 1 ${PASSI} ${DURATA / PASSI}\n`

// "@setter sx sv sa" dice quali setter esistono; righe "@ caso t x v a" (x, v e a valgono "-"
// se il metodo non c'è); tutto il resto è ciò che ha stampato lo studente
export function leggiOutput(output) {
  const casi = []
  const altro = []
  let setter = null
  const num = s => s === '-' ? null : Number(s)
  for (const riga of output.split('\n')) {
    const s = riga.match(/^@setter (\d) (\d) (\d)$/)
    if (s) {
      setter = { x0: s[1] === '1', v0: s[2] === '1', a: s[3] === '1' }
      continue
    }
    const m = riga.match(/^@ (\d+) (\S+) (\S+) (\S+) (\S+)$/)
    if (!m) {
      if (riga !== '') altro.push(riga)
      continue
    }
    ;(casi[Number(m[1])] ??= []).push({ t: Number(m[2]), x: num(m[3]), v: num(m[4]), a: num(m[5]) })
  }
  return { casi, altro, setter }
}

// ---------------------------------------------------------------------------------------
// Errori del compilatore

const it = n => Math.abs(n) >= 1e9
  ? n.toExponential(3).replace('.', ',') // es. un attributo mai inizializzato
  : n.toLocaleString('it-IT', { maximumFractionDigits: 4 })

// errori frequenti tradotti; il messaggio originale in inglese resta visibile sotto
const TRADUZIONI = [
  [/^candidate constructor \(the implicit (copy|move|default) constructor\) not viable/, () => null], // rumore: non li ha scritti lo studente
  [/^expected ';' after class$/, () => 'Manca il punto e virgola ; dopo la graffa } che chiude la classe.'],
  [/^expected ';' (after|at end of)/, () => 'Manca un punto e virgola ;'],
  [/^use of undeclared identifier '(\w+)'/, n => `"${n}" non è stato dichiarato. Controlla come l'hai scritto (maiuscole e minuscole contano) e che sia dichiarato prima di usarlo.`],
  [/^unknown type name '(\w+)'/, n => `Il tipo "${n}" non esiste. Controlla come l'hai scritto.`],
  [/^C\+\+ requires a type specifier for all declarations/, () => 'Manca il tipo: davanti al nome va scritto il tipo (ad esempio double). Se è il costruttore, deve chiamarsi esattamente come la classe: Moto.'],
  [/^constructor cannot have a return type/, () => 'Il costruttore non ha tipo di ritorno: davanti a Moto(...) non va scritto void, double o altro.'],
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
  [/^no matching constructor for initialization of/, () => 'Nessun costruttore accetta questi valori.'],
  [/^declared private here/, () => 'Qui è dichiarato private.'],
  [/^previous definition is here/, () => 'Qui c\'è la prima definizione.'],
  [/^'(\w+)' declared here/, n => `Qui è dichiarato "${n}".`],
  [/^candidate constructor not viable: requires .*but no arguments were provided/, () => 'Questo costruttore vuole dei valori, ma deve essere Moto(), senza parametri.'],
  [/^candidate constructor .*not viable: requires (\d+) arguments?, but (\d+) (was|were) provided/, (r, p) => `Questo costruttore vuole ${r} ${r === '1' ? 'valore' : 'valori'}, ma ne arrivano ${p}.`],
]

function traduci(messaggio) {
  for (const [re, f] of TRADUZIONI) {
    const m = messaggio.match(re)
    if (m) return f(...m.slice(1))
  }
  return undefined
}

// Problemi con il codice nascosto: vuol dire che la classe non ha la forma richiesta.
const PROBLEMI_NASCOSTO = [
  [/redefinition of 'main'/, 'Non scrivere il main: lo aggiunge la pagina. Scrivi solo la classe.'],
  [/unknown type name 'Moto'|use of undeclared identifier 'Moto'|'Moto' does not|variable has incomplete type 'Moto'/,
    'Non trovo la classe Moto: deve chiamarsi esattamente Moto, con la M maiuscola.'],
  [/calling a private constructor|'Moto' is a private member/, 'Il costruttore deve essere public.'],
  [/no matching constructor for initialization of 'Moto'/,
    'Il costruttore deve essere Moto(), senza parametri: i valori iniziali (fermo nell\'origine, a = 1 m/s²) li scrivi dentro il costruttore. Per cambiarli ci sono i setter dello step 4.'],
]

const REQUISITI = 'La classe deve chiamarsi Moto e avere un costruttore public Moto() senza parametri.'

// Restituisce { errori, avvisi }: ogni elemento ha riga (o null), testo e originale.
export function leggiDiagnostica(testo) {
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
    const testoIt = traduci(v.messaggio)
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
      const problema = PROBLEMI_NASCOSTO.find(([re]) => re.test(v.messaggio))
      const testoIt = problema ? problema[1] : REQUISITI
      if (visti.has(testoIt)) continue
      visti.add(testoIt)
      errori.unshift({ riga: null, testo: testoIt, originale: v.messaggio, nota: false })
    }
  }

  // il compilatore ha fallito senza messaggi riconoscibili (es. errore del linker)
  if (errori.length === 0 && voci.length === 0 && testo.trim() !== '')
    errori.push({ riga: null, testo: 'La compilazione non è riuscita.', originale: testo.trim(), nota: false })

  return { errori, avvisi }
}

// Errori durante l'esecuzione (il programma compila ma si blocca o si ferma).
export function spiegaErroreEsecuzione(r) {
  if (r.scaduto)
    return 'Il programma non termina: dopo 3 secondi l\'ho fermato. Controlla che nella classe non ci sia un ciclo infinito.'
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
// Verifica
//
// Il caso 0 usa i valori del costruttore (nessun setter chiamato); gli altri chiamano i setter
// che esistono. Per ogni caso i valori "effettivi" sono quelli del costruttore, sostituiti da
// quelli dei setter che lo studente ha scritto.

export const CASI_SETTER = [
  { x0: 0, v0: 0, a: 0 },
  { x0: 5, v0: 0, a: 0 },
  { x0: 0, v0: 3, a: 0 },
  { x0: 0, v0: 0, a: 2 },
  { x0: -4, v0: 6, a: -1.5 },
  { x0: 12.5, v0: -2, a: 0.8 },
]
const PASSI_VERIFICA = 20 // da 0 a 10 s ogni mezzo secondo

export function casiVerifica(setter) {
  const casi = [{ ...VALORI_COSTRUTTORE, usaSetter: false }]
  if (setter && (setter.x0 || setter.v0 || setter.a)) {
    for (const c of CASI_SETTER) {
      casi.push({
        x0: setter.x0 ? c.x0 : VALORI_COSTRUTTORE.x0,
        v0: setter.v0 ? c.v0 : VALORI_COSTRUTTORE.v0,
        a: setter.a ? c.a : VALORI_COSTRUTTORE.a,
        usaSetter: true,
      })
    }
  }
  return casi
}

export const inputVerifica = casi =>
  `${casi.length}\n` + casi.map(c => `${c.x0} ${c.v0} ${c.a} ${c.usaSetter ? 1 : 0} ${PASSI_VERIFICA} ${DURATA / PASSI_VERIFICA}\n`).join('')

export const METODI = {
  posizione: { campo: 'x', unita: 'm', nome: 'la posizione', giusto: (c, t) => c.x0 + c.v0 * t + 0.5 * c.a * t * t },
  velocita: { campo: 'v', unita: 'm/s', nome: 'la velocità', giusto: (c, t) => c.v0 + c.a * t },
  accelerazione: { campo: 'a', unita: 'm/s²', nome: 'l\'accelerazione', giusto: c => c.a },
}

const uguale = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b))
const descriviCaso = c => c.usaSetter
  ? `x₀ = ${it(c.x0)} m, v₀ = ${it(c.v0)} m/s e a = ${it(c.a)} m/s²`
  : 'i valori del costruttore'

// Controlla un metodo su tutti i casi. Restituisce
// { stato: 'ok' | 'assente' | 'sbagliato', messaggi, colpa: 'costruttore' | 'setter' | null }
export function verificaMetodo(nomeMetodo, casi, casiOutput) {
  const metodo = METODI[nomeMetodo]
  const righe = casi.flatMap((caso, i) => (casiOutput[i] ?? []).map(r => ({
    caso, i, t: r.t, ottenuto: r[metodo.campo], atteso: metodo.giusto(caso, r.t),
  })))
  if (righe.length === 0 || righe[0].ottenuto === null) return { stato: 'assente', messaggi: [], colpa: null }

  const sbagliate = righe.filter(r => !uguale(r.ottenuto, r.atteso))
  if (sbagliate.length === 0) return { stato: 'ok', messaggi: [], colpa: null }

  const messaggi = []
  let colpa = null
  const primo = sbagliate[0]
  const conSetter = righe.some(r => r.caso.usaSetter)

  if (sbagliate.some(r => !Number.isFinite(r.ottenuto) || Math.abs(r.ottenuto) > 1e12)) {
    messaggi.push('Escono valori senza senso: forse una variabile non riceve mai un valore nel costruttore.')
  } else if (conSetter && sbagliate.every(r => !r.caso.usaSetter)) {
    colpa = 'costruttore'
    messaggi.push('Con i valori dati dai setter è giusto, con quelli del costruttore no: controlla che il costruttore faccia partire l\'oggetto da fermo nell\'origine, con accelerazione 1 m/s².')
  } else if (conSetter && sbagliate.every(r => r.caso.usaSetter)) {
    colpa = 'setter'
    messaggi.push('Con i valori del costruttore è giusto, ma dopo aver usato i setter no: controlla che ogni setter metta il valore nella variabile giusta.')
  } else if (sbagliate.every(r => Number.isInteger(r.ottenuto)) && righe.some(r => !Number.isInteger(r.atteso))
    && sbagliate.every(r => Math.abs(r.ottenuto - Math.trunc(r.atteso)) <= 1)) {
    messaggi.push('I risultati sembrano arrotondati a numeri interi: controlla che il metodo restituisca double e che i calcoli usino double, non int.')
  } else if (sbagliate.every(r => !Number.isInteger(r.t))) {
    messaggi.push('Sbaglia solo quando t non è un numero intero (per esempio t = 0,5 s): controlla che il parametro t sia double e non int.')
  } else if (nomeMetodo === 'posizione' && sbagliate.every(r => r.caso.a !== 0
    && uguale(r.ottenuto, r.caso.x0 + r.caso.v0 * r.t))) {
    messaggi.push('La parte che dipende dall\'accelerazione vale sempre 0. Attenzione: in C++ 1/2 fa 0, perché è una divisione tra numeri interi.')
  }

  messaggi.push(`Con ${descriviCaso(primo.caso)}, all'istante t = ${it(primo.t)} s ${metodo.nome} vale ${it(primo.ottenuto)} ${metodo.unita}, ma dovrebbe valere ${it(primo.atteso)} ${metodo.unita}.`)
  return { stato: 'sbagliato', messaggi, colpa }
}
