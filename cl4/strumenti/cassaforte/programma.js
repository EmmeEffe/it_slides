// Cassaforte: il main nascosto che crea le casseforti ed esegue le azioni fatte sulla pagina,
// la lettura dell'output e la verifica. Le parti comuni sono in ../comune/cpp.js.
//
// Come per il distributore, a ogni azione il programma riparte da capo con tutte le azioni
// fatte finora. Il programma stampa:
//   @metodi a p c b m t          quali metodi esistono (1/0): isAperta, apri, chiudi,
//                                isBloccata, cambiaCodice, getTentativiRimasti
//   @costruttore 1|0             se c'è il costruttore Cassaforte(int)
//   @s k j aperta bloccata rimasti   stato della cassaforte k dopo l'azione j (-1 = appena
//                                creata), letto con i metodi; "-" se il metodo manca
//   @r k j valore                valore restituito dall'azione j
//   @m k j indice valore         valore della variabile numero "indice" (in ordine di
//                                dichiarazione) della cassaforte k: per lo schema della memoria
//
// Per leggere le variabili private nello schema, il codice dello studente viene compilato
// con "#define private public" (e "class" diventa "struct", che ha tutto public): il
// programma vero dello studente non cambia, ma il main nascosto può guardare dentro.

import { INIZIO_NASCOSTO, prova } from '../comune/cpp.js'
import { analizzaClasse } from './analisi.js'

export const CLASSE = 'Cassaforte'
export const CODICE_PAGINA = 1234 // il codice con cui la pagina crea la cassaforte
export const MAX_SBAGLIATI = 3

export const CODICE_INIZIALE = `class ${CLASSE} {
private:
    // Step 1: le variabili


public:
    // Step 2: il costruttore ${CLASSE}(int codice)


    // Step 3: bool isAperta()


    // Step 4: bool apri(int codice)


    // Step 5: void chiudi()


    // Step 6: il blocco dopo 3 tentativi sbagliati, e bool isBloccata()


    // Step 7: bool cambiaCodice(int vecchio, int nuovo)


    // Extra: int getTentativiRimasti()


};
`

const PRIMA = `#include <iostream>
#include <cmath>
#include <string>
#include <cstdio>
#include <type_traits>
using namespace std;
#define private public
#define protected public
#define class struct
#line 1 "classe"
`

// le funzioni che stampano il valore di una variabile, qualunque sia il suo tipo
const STAMPA = `
void valore_(bool v) { std::printf("%s", v ? "true" : "false"); }
void valore_(char v) { std::printf("'%c'", v); }
void valore_(int v) { std::printf("%d", v); }
void valore_(long v) { std::printf("%ld", v); }
void valore_(long long v) { std::printf("%lld", v); }
void valore_(unsigned v) { std::printf("%u", v); }
void valore_(double v) { std::printf("%.10g", v); }
void valore_(float v) { std::printf("%.7g", v); }
void valore_(const std::string& v) { std::printf("\\"%s\\"", v.c_str()); }
template <class X> void valore_(const X&) { std::printf("…"); }
`

export function sorgenteCompleto(classe) {
  const { attributi } = analizzaClasse(classe, CLASSE)
  // per ogni variabile, una funzione che la stampa se esiste davvero con quel nome
  const memoria = attributi.map((a, i) => `
template <class T> auto mem${i}_(T& o, int) -> decltype((void)o.${a.nome}, void()) { valore_(o.${a.nome}); }
template <class T> void mem${i}_(T&, long) { std::printf("?"); }`).join('')
  const stampaMemoria = attributi.map((a, i) => `
    std::printf("@m %d %d ${i} ", k, j); nascosto_::mem${i}_(c, 0); std::printf("\\n");`).join('')

  const dopo = `${INIZIO_NASCOSTO}#undef class
#undef private
#undef protected
namespace nascosto_ {
${STAMPA}
${prova('isAperta', 'bool(m.isAperta())', 'bool& r', 'r = m.isAperta()')}
${prova('apri', 'bool(m.apri(v))', 'int v, bool& r', 'r = m.apri(v)')}
${prova('chiudi', 'm.chiudi()', 'int', 'm.chiudi()')}
${prova('isBloccata', 'bool(m.isBloccata())', 'bool& r', 'r = m.isBloccata()')}
${prova('cambia', 'bool(m.cambiaCodice(a, b))', 'int a, int b, bool& r', 'r = m.cambiaCodice(a, b)')}
${prova('rimasti', 'int(m.getTentativiRimasti())', 'int& r', 'r = m.getTentativiRimasti()')}
${memoria}

template <class T> T* crea(int codice, std::true_type) { return new T(codice); }
template <class T> T* crea(int, std::false_type) { return new T; }

void stampaStato(${CLASSE}& c, int k, int j) {
    bool a = false, b = false;
    int t = 0;
    std::printf("@s %d %d", k, j);
    if (isAperta(c, a, 0)) std::printf(" %d", a ? 1 : 0); else std::printf(" -");
    if (isBloccata(c, b, 0)) std::printf(" %d", b ? 1 : 0); else std::printf(" -");
    if (rimasti(c, t, 0)) std::printf(" %d", t); else std::printf(" -");
    std::printf("\\n");${stampaMemoria}
    std::fflush(stdout);
}
}

int main() {
    const bool conCodice = std::is_constructible<${CLASSE}, int>::value;
    int quante = 0;
    std::cin >> quante;
    ${CLASSE}* casseforti[4] = {nullptr, nullptr, nullptr, nullptr};
    {
        ${CLASSE}* p = nascosto_::crea<${CLASSE}>(0, std::integral_constant<bool, conCodice>());
        bool r = false;
        int t = 0;
        int a = nascosto_::isAperta(*p, r, 0), ap = nascosto_::apri(*p, 0, r, 0), ch = nascosto_::chiudi(*p, 0, 0);
        int b = nascosto_::isBloccata(*p, r, 0), m = nascosto_::cambia(*p, 0, 0, r, 0), tr = nascosto_::rimasti(*p, t, 0);
        std::printf("@metodi %d %d %d %d %d %d\\n", a, ap, ch, b, m, tr);
        std::printf("@costruttore %d\\n", conCodice ? 1 : 0);
    }
    for (int k = 0; k < quante && k < 4; k++) {
        int codice = 0;
        std::cin >> codice;
        casseforti[k] = nascosto_::crea<${CLASSE}>(codice, std::integral_constant<bool, conCodice>());
        nascosto_::stampaStato(*casseforti[k], k, -1);
    }
    int azioni = 0;
    std::cin >> azioni;
    for (int j = 0; j < azioni; j++) {
        int k = 0;
        std::string tipo;
        std::cin >> k >> tipo;
        ${CLASSE}& c = *casseforti[k];
        bool r = false;
        if (tipo == "apri") {
            int v = 0;
            std::cin >> v;
            if (nascosto_::apri(c, v, r, 0)) std::printf("@r %d %d %d\\n", k, j, r ? 1 : 0); else std::printf("@r %d %d -\\n", k, j);
        } else if (tipo == "chiudi") {
            nascosto_::chiudi(c, 0, 0);
            std::printf("@r %d %d -\\n", k, j);
        } else if (tipo == "cambia") {
            int a = 0, b = 0;
            std::cin >> a >> b;
            if (nascosto_::cambia(c, a, b, r, 0)) std::printf("@r %d %d %d\\n", k, j, r ? 1 : 0); else std::printf("@r %d %d -\\n", k, j);
        }
        std::fflush(stdout);
        for (int q = 0; q < quante && q < 4; q++) nascosto_::stampaStato(*casseforti[q], q, j);
    }
    std::fflush(stdout);
    return 0;
}
`
  return PRIMA + classe + dopo
}

export const DIAGNOSTICA = {
  classe: CLASSE,
  requisiti: `La classe deve chiamarsi ${CLASSE} e avere un costruttore public ${CLASSE}(int codice).`,
  problemi: [
    [new RegExp(`no matching constructor for initialization of '${CLASSE}'|no matching function for call to 'crea'|call to implicitly-deleted default constructor`),
      `Scrivi il costruttore ${CLASSE}(int codice) (step 2): la pagina crea la cassaforte con ${CLASSE} c(${CODICE_PAGINA});`],
  ],
}

// ---------------------------------------------------------------------------------------
// Azioni e output

// codici: un codice per ogni cassaforte; azioni: [{ k, tipo: 'apri', codice } |
// { k, tipo: 'chiudi' } | { k, tipo: 'cambia', vecchio, nuovo }]
export const inputAzioni = (codici, azioni) =>
  `${codici.length}\n${codici.join(' ')}\n${azioni.length}\n` + azioni.map(a =>
    a.tipo === 'apri' ? `${a.k ?? 0} apri ${a.codice}` : a.tipo === 'chiudi' ? `${a.k ?? 0} chiudi` : `${a.k ?? 0} cambia ${a.vecchio} ${a.nuovo}`).join('\n') + '\n'

export function leggiOutput(output) {
  const altro = []
  const stati = new Map()     // "k j" → { aperta, bloccata, rimasti }
  const memoria = new Map()   // "k j" → [valori come testo, nell'ordine delle variabili]
  const risultati = new Map() // "k j" → true/false/null
  let metodi = null
  let costruttore = false
  const num = s => s === '-' ? null : Number(s)
  for (const riga of output.split('\n')) {
    let m
    if ((m = riga.match(/^@metodi (\d) (\d) (\d) (\d) (\d) (\d)$/))) {
      metodi = { isAperta: m[1] === '1', apri: m[2] === '1', chiudi: m[3] === '1', isBloccata: m[4] === '1', cambiaCodice: m[5] === '1', getTentativiRimasti: m[6] === '1' }
    } else if ((m = riga.match(/^@costruttore (\d)$/))) {
      costruttore = m[1] === '1'
    } else if ((m = riga.match(/^@s (\d+) (-?\d+) (\S+) (\S+) (\S+)$/))) {
      const b = s => s === '-' ? null : s === '1'
      stati.set(`${m[1]} ${m[2]}`, { aperta: b(m[3]), bloccata: b(m[4]), rimasti: num(m[5]) })
    } else if ((m = riga.match(/^@m (\d+) (-?\d+) (\d+) (.*)$/))) {
      const chiave = `${m[1]} ${m[2]}`
      if (!memoria.has(chiave)) memoria.set(chiave, [])
      memoria.get(chiave)[Number(m[3])] = m[4]
    } else if ((m = riga.match(/^@r (\d+) (\d+) (\S+)$/))) {
      risultati.set(`${m[1]} ${m[2]}`, m[3] === '-' ? null : m[3] === '1')
    } else if (riga !== '') {
      altro.push(riga)
    }
  }
  return { metodi, costruttore, stati, memoria, risultati, altro }
}

// ---------------------------------------------------------------------------------------
// La cassaforte "giusta"

export function simula(codici, azioni) {
  const c = codici.map(codice => ({ codice, aperta: false, sbagliati: 0, bloccata: false }))
  const stato = () => c.map(x => ({ aperta: x.aperta, bloccata: x.bloccata, rimasti: MAX_SBAGLIATI - x.sbagliati }))
  const stati = [stato()]
  const risultati = []
  for (const a of azioni) {
    const x = c[a.k ?? 0]
    let r = null
    if (a.tipo === 'apri') {
      if (x.bloccata) r = false
      else if (a.codice === x.codice) { x.aperta = true; x.sbagliati = 0; r = true }
      else { x.sbagliati++; if (x.sbagliati >= MAX_SBAGLIATI) x.bloccata = true; r = false }
    } else if (a.tipo === 'chiudi') {
      x.aperta = false
    } else {
      r = x.aperta && a.vecchio === x.codice
      if (r) x.codice = a.nuovo
    }
    risultati.push(r)
    stati.push(stato())
  }
  return { stati, risultati }
}

const apri = (codice, k = 0) => ({ k, tipo: 'apri', codice })
const chiudi = (k = 0) => ({ k, tipo: 'chiudi' })
const cambia = (vecchio, nuovo, k = 0) => ({ k, tipo: 'cambia', vecchio, nuovo })

// le prove della verifica; step dice a quale step si riferiscono
export const PROVE = [
  { id: 'creata', step: 2, nome: 'appena creata', codici: [1234], azioni: [] },
  { id: 'giusto', step: 4, nome: 'codice giusto', codici: [1234], azioni: [apri(1234)] },
  { id: 'sbagliato', step: 4, nome: 'codice sbagliato', codici: [1234], azioni: [apri(1111)] },
  { id: 'altroCodice', step: 4, nome: 'cassaforte con un altro codice', codici: [2580], azioni: [apri(1234), apri(2580)] },
  { id: 'chiudi', step: 5, nome: 'aprire e chiudere', codici: [1234], azioni: [apri(1234), chiudi()] },
  { id: 'blocco', step: 6, nome: 'tre codici sbagliati', codici: [1234], azioni: [apri(1), apri(2), apri(3), apri(1234)] },
  { id: 'azzera', step: 6, nome: 'i tentativi sbagliati si azzerano', codici: [1234], azioni: [apri(1), apri(2), apri(1234), chiudi(), apri(3), apri(4), apri(1234)] },
  { id: 'cambiaChiusa', step: 7, nome: 'cambiare il codice a cassaforte chiusa', codici: [1234], azioni: [cambia(1234, 5678), apri(5678), apri(1234)] },
  { id: 'cambia', step: 7, nome: 'cambiare il codice', codici: [1234], azioni: [apri(1234), cambia(1111, 5678), cambia(1234, 5678), chiudi(), apri(1234), apri(5678)] },
  { id: 'due', step: 'oggetti', nome: 'due casseforti', codici: [1234, 4321], azioni: [apri(1234, 0), apri(1234, 1), apri(4321, 1), chiudi(0)] },
]

const descrivi = a => {
  const ogg = a.k === 1 ? 'c2' : 'c'
  return a.tipo === 'apri' ? `${ogg}.apri(${a.codice})` : a.tipo === 'chiudi' ? `${ogg}.chiudi()` : `${ogg}.cambiaCodice(${a.vecchio}, ${a.nuovo})`
}

// Confronta una prova con la cassaforte giusta: { ok, problema } (problema: frase per lo
// studente). I controlli fatti con metodi che lo studente non ha scritto vengono saltati.
// getTentativiRimasti (extra) si controlla solo con { soloRimasti: true }, così un errore
// nell'extra non fa sembrare sbagliati gli altri step.
export function confrontaProva(prova, uscita, { soloRimasti = false } = {}) {
  const { metodi } = uscita
  const giusto = simula(prova.codici, prova.azioni)
  const nomeOggetto = k => k === 1 ? 'c2' : 'c'
  const creazione = prova.codici.map((codice, k) => `${CLASSE} ${nomeOggetto(k)}(${codice});`).join(' ')
  const contesto = j => j < 0 ? `Dopo ${creazione}` : `Dopo ${creazione} ${prova.azioni.slice(0, j + 1).map(a => descrivi(a) + ';').join(' ')}`
  for (let j = -1; j < prova.azioni.length; j++) {
    if (j >= 0) {
      const a = prova.azioni[j]
      const r = uscita.risultati.get(`${a.k ?? 0} ${j}`)
      const atteso = giusto.risultati[j]
      const prima = `Dopo ${creazione}${j > 0 ? ' ' + prova.azioni.slice(0, j).map(x => descrivi(x) + ';').join(' ') : ''}`
      if (!soloRimasti && a.tipo !== 'chiudi' && r !== null && r !== undefined && r !== atteso)
        return { ok: false, problema: `${prima} ${descrivi(a)} restituisce ${r}, ma dovrebbe restituire ${atteso}.` }
    }
    for (let k = 0; k < prova.codici.length; k++) {
      const s = uscita.stati.get(`${k} ${j}`)
      if (!s) return { ok: false, problema: 'Il programma si è fermato prima della fine della prova.' }
      const g = giusto.stati[j + 1][k]
      const controlli = soloRimasti ? [['rimasti', 'getTentativiRimasti']] : [['aperta', 'isAperta'], ['bloccata', 'isBloccata']]
      for (const [campo, metodo] of controlli) {
        if (s[campo] === null || !metodi?.[metodo]) continue
        if (s[campo] !== g[campo])
          return { ok: false, problema: `${contesto(j)} ${nomeOggetto(k)}.${metodo}() restituisce ${s[campo]}, ma dovrebbe restituire ${g[campo]}.` }
      }
    }
  }
  return { ok: true, problema: null }
}
