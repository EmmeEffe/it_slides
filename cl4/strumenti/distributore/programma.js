// Distributore di merendine: il codice di partenza, il main nascosto che esegue le azioni
// fatte sulla pagina (monete, erogazioni, resto), la lettura dell'output e la verifica.
//
// La pagina non tiene un programma acceso: a ogni azione riesegue il programma da capo con
// tutte le azioni fatte finora (in ordine), così lo stato è sempre quello che darebbe un
// unico oggetto Distributore. Il programma stampa:
//   @metodi m e c q r              quali metodi esistono (1/0): inserisciMoneta, erogaElemento,
//                                  getCredito, getQuantita, resto
//   @el i prezzo nome              prezzo e nome dell'elemento i (da getPrezzo e getNome)
//   @s j credito q0 q1 q2 q3 q4 q5 lo stato dopo l'azione j (-1 = appena acceso); "-" se manca
//                                  il getter
//   @r j valore                    il valore restituito dall'azione j ("-" se il metodo non c'è
//                                  o non restituisce niente)

import { INIZIO_NASCOSTO, PRIMA, prova } from '../comune/cpp.js'

export const CLASSE = 'Distributore'
export const POSTI = 6
export const MONETE = [0.05, 0.1, 0.2, 0.5, 1, 2]

// i prodotti messi nel costruttore del codice di partenza (servono alla verifica)
export const ELEMENTI = [
  { nome: 'Acqua', prezzo: 0.5, quantita: 5 },
  { nome: 'Succo', prezzo: 1.2, quantita: 3 },
  { nome: 'Patatine', prezzo: 1, quantita: 4 },
  { nome: 'Cioccolato', prezzo: 1.5, quantita: 2 },
  { nome: 'Cracker', prezzo: 0.8, quantita: 6 },
  { nome: 'Caffè', prezzo: 0.6, quantita: 0 },
]

const prezzoCpp = p => p.toFixed(2)

export const CODICE_INIZIALE = `struct Elemento {
    string nome;
    double prezzo;
    int quantita;
};

class ${CLASSE} {
private:
    Elemento elementi[${POSTI}];
    // Step 1: la variabile per il credito


public:
    ${CLASSE}() {
${ELEMENTI.map((e, i) => `        elementi[${i}] = {"${e.nome}", ${prezzoCpp(e.prezzo)}, ${e.quantita}};`).join('\n')}
        // Step 1: il credito parte da 0

    }

    string getNome(int i) { return elementi[i].nome; }
    double getPrezzo(int i) { return elementi[i].prezzo; }

    // Step 2: void inserisciMoneta(double valore)


    // Step 3: double getCredito()


    // Step 4: int getQuantita(int i)


    // Step 5: bool erogaElemento(int i)


    // Extra: double resto()


};
`

const DOPO = `${INIZIO_NASCOSTO}#include <string>
namespace nascosto_ {
${prova('moneta', 'm.inserisciMoneta(v)', 'double v', 'm.inserisciMoneta(v)')}
${prova('eroga', 'bool(m.erogaElemento(i))', 'int i, bool& r', 'r = m.erogaElemento(i)')}
${prova('credito', 'double(m.getCredito())', 'double& r', 'r = m.getCredito()')}
${prova('quantita', 'double(m.getQuantita(i))', 'int i, double& r', 'r = m.getQuantita(i)')}
${prova('resto', 'double(m.resto())', 'double& r', 'r = m.resto()')}
${prova('nome', 'std::string(m.getNome(i))', 'int i, std::string& r', 'r = m.getNome(i)')}
${prova('prezzo', 'double(m.getPrezzo(i))', 'int i, double& r', 'r = m.getPrezzo(i)')}

void stampaStato(${CLASSE}& d, int j) {
    double c = 0;
    if (credito(d, c, 0)) std::printf("@s %d %.6f", j, c); else std::printf("@s %d -", j);
    for (int i = 0; i < ${POSTI}; i++) {
        double q = 0;
        if (quantita(d, i, q, 0)) std::printf(" %.6g", q); else std::printf(" -");
    }
    std::printf("\\n");
}
}

int main() {
    ${CLASSE} d;
    {
        ${CLASSE} prova;
        bool b = false;
        double x = 0;
        int m = nascosto_::moneta(prova, 0.0, 0), e = nascosto_::eroga(prova, -1, b, 0);
        int c = nascosto_::credito(prova, x, 0), q = nascosto_::quantita(prova, 0, x, 0), r = nascosto_::resto(prova, x, 0);
        std::printf("@metodi %d %d %d %d %d\\n", m, e, c, q, r);
    }
    for (int i = 0; i < ${POSTI}; i++) {
        std::string n = "?";
        double p = -1;
        nascosto_::nome(d, i, n, 0);
        nascosto_::prezzo(d, i, p, 0);
        std::printf("@el %d %.6f %s\\n", i, p, n.c_str());
    }
    nascosto_::stampaStato(d, -1);
    int azioni = 0;
    std::cin >> azioni;
    for (int j = 0; j < azioni; j++) {
        std::string tipo;
        std::cin >> tipo;
        if (tipo == "moneta") {
            double v = 0;
            std::cin >> v;
            nascosto_::moneta(d, v, 0);
            std::printf("@r %d -\\n", j);
        } else if (tipo == "eroga") {
            int i = 0;
            bool r = false;
            std::cin >> i;
            if (nascosto_::eroga(d, i, r, 0)) std::printf("@r %d %d\\n", j, r ? 1 : 0);
            else std::printf("@r %d -\\n", j);
        } else if (tipo == "resto") {
            double r = 0;
            if (nascosto_::resto(d, r, 0)) std::printf("@r %d %.6f\\n", j, r);
            else std::printf("@r %d -\\n", j);
        }
        std::fflush(stdout);
        nascosto_::stampaStato(d, j);
    }
    std::fflush(stdout);
    return 0;
}
`

export const sorgenteCompleto = classe => PRIMA + classe + DOPO

export const DIAGNOSTICA = {
  classe: CLASSE,
  requisiti: `La classe deve chiamarsi ${CLASSE}, avere un costruttore public ${CLASSE}() senza parametri e i metodi getNome e getPrezzo del codice di partenza.`,
  problemi: [
    [/no member named 'getNome'|no member named 'getPrezzo'/, 'Mancano getNome o getPrezzo: rimettili come nel codice di partenza (premi "Ricomincia da capo" se serve).'],
  ],
  traduzioni: [
    [/^unknown type name 'Elemento'/, () => 'Il tipo Elemento non esiste: la struct Elemento deve stare prima della classe, come nel codice di partenza.'],
  ],
}

// ---------------------------------------------------------------------------------------
// Azioni e output

// azioni: [{ tipo: 'moneta', valore } | { tipo: 'eroga', posto } | { tipo: 'resto' }]
export const inputAzioni = azioni => `${azioni.length}\n` + azioni.map(a =>
  a.tipo === 'moneta' ? `moneta ${a.valore}` : a.tipo === 'eroga' ? `eroga ${a.posto}` : 'resto').join('\n') + '\n'

export function leggiOutput(output) {
  const altro = []
  const elementi = []
  const stati = new Map()   // j → { credito, quantita: [] }
  const risultati = new Map() // j → valore (true/false/numero) oppure null
  let metodi = null
  const num = s => s === '-' ? null : Number(s)
  for (const riga of output.split('\n')) {
    let m
    if ((m = riga.match(/^@metodi (\d) (\d) (\d) (\d) (\d)$/))) {
      metodi = { moneta: m[1] === '1', eroga: m[2] === '1', credito: m[3] === '1', quantita: m[4] === '1', resto: m[5] === '1' }
    } else if ((m = riga.match(/^@el (\d+) (\S+) (.*)$/))) {
      elementi[Number(m[1])] = { prezzo: Number(m[2]), nome: m[3] }
    } else if ((m = riga.match(/^@s (-?\d+) (\S+)((?: \S+)*)$/))) {
      stati.set(Number(m[1]), { credito: num(m[2]), quantita: m[3].trim().split(' ').map(num) })
    } else if ((m = riga.match(/^@r (\d+) (\S+)$/))) {
      risultati.set(Number(m[1]), m[2] === '-' ? null : m[2] === '1' ? true : m[2] === '0' ? false : Number(m[2]))
    } else if (riga !== '') {
      altro.push(riga)
    }
  }
  return { metodi, elementi, stati, risultati, altro }
}

// ---------------------------------------------------------------------------------------
// Il distributore "giusto", in centesimi per non avere problemi di arrotondamento

export function simula(azioni) {
  let credito = 0
  const quantita = ELEMENTI.map(e => e.quantita)
  const stati = [{ credito: 0, quantita: [...quantita] }]
  const risultati = []
  for (const a of azioni) {
    if (a.tipo === 'moneta') {
      credito += Math.round(a.valore * 100)
      risultati.push(null)
    } else if (a.tipo === 'eroga') {
      const i = a.posto
      const ok = i >= 0 && i < POSTI && quantita[i] > 0 && credito >= Math.round(ELEMENTI[i].prezzo * 100)
      if (ok) { quantita[i]--; credito -= Math.round(ELEMENTI[i].prezzo * 100) }
      risultati.push(ok)
    } else {
      risultati.push(credito / 100)
      credito = 0
    }
    stati.push({ credito: credito / 100, quantita: [...quantita] })
  }
  return { stati, risultati }
}

const monete = (...valori) => valori.map(valore => ({ tipo: 'moneta', valore }))
const eroga = posto => ({ tipo: 'eroga', posto })

// Le prove della verifica: ognuna è una sequenza di azioni su un distributore appena acceso.
export const PROVE = [
  { id: 'monete', step: 2, nome: 'inserire monete', azioni: monete(1, 0.5, 0.2, 2) },
  { id: 'insufficiente', step: 5, nome: 'credito insufficiente', azioni: [...monete(1), eroga(3)] },
  { id: 'sufficiente', step: 5, nome: 'credito sufficiente', azioni: [...monete(2), eroga(2), eroga(0)] },
  { id: 'esaurito', step: 5, nome: 'elemento esaurito', azioni: [...monete(2), eroga(5)] },
  { id: 'finisce', step: 5, nome: 'elemento che finisce', azioni: [...monete(2, 2, 2, 2), eroga(3), eroga(3), eroga(3)] },
  { id: 'esatto', step: 5, nome: 'credito esatto', azioni: [...monete(0.5, 0.2, 0.1), eroga(4)] },
  { id: 'posizione', step: 5, nome: 'posizione che non esiste', azioni: [...monete(2), eroga(-1), eroga(6)] },
  { id: 'resto', step: 'extra', nome: 'resto', azioni: [...monete(2, 0.5), eroga(0), { tipo: 'resto' }, eroga(0)] },
]

const descriviAzione = a => a.tipo === 'moneta' ? `inserisciMoneta(${a.valore.toFixed(2)})` : a.tipo === 'eroga' ? `erogaElemento(${a.posto})` : 'resto()'
const euro = v => `${v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
const vicino = (a, b) => Math.abs(a - b) < 0.005

// Confronta l'output di una prova con il distributore giusto. Restituisce
// { ok, controllabile, problema } dove problema è una frase per lo studente.
export function confrontaProva(prova, uscita) {
  const giusto = simula(prova.azioni)
  const { metodi } = uscita
  let controllabile = true
  for (let j = -1; j < prova.azioni.length; j++) {
    const s = uscita.stati.get(j)
    const g = giusto.stati[j + 1]
    const elenco = n => prova.azioni.slice(0, n).map(descriviAzione).join(', ')
    const dopo = j < 0 ? 'appena acceso il distributore' : `dopo ${elenco(j + 1)}`
    if (j >= 0) {
      const a = prova.azioni[j]
      const r = uscita.risultati.get(j)
      const prima = j === 0 ? 'con il distributore appena acceso' : `dopo ${elenco(j)}`
      if (a.tipo === 'eroga' && metodi?.eroga && r !== giusto.risultati[j])
        return { ok: false, controllabile, problema: `${prima}, erogaElemento(${a.posto}) restituisce ${r}, ma dovrebbe restituire ${giusto.risultati[j]}.` }
      if (a.tipo === 'resto' && metodi?.resto && !vicino(r, giusto.risultati[j]))
        return { ok: false, controllabile, problema: `${prima}, resto() restituisce ${euro(r)}, ma dovrebbe restituire ${euro(giusto.risultati[j])}.` }
    }
    if (!s) return { ok: false, controllabile, problema: 'Il programma si è fermato prima della fine della prova.' }
    if (s.credito === null) controllabile = false
    else if (!vicino(s.credito, g.credito))
      return { ok: false, controllabile, problema: `${dopo[0].toUpperCase() + dopo.slice(1)}, il credito è ${euro(s.credito)}, ma dovrebbe essere ${euro(g.credito)}.` }
    for (let i = 0; i < POSTI; i++) {
      if (s.quantita[i] === null) { controllabile = false; continue }
      if (s.quantita[i] !== g.quantita[i])
        return { ok: false, controllabile, problema: `${dopo[0].toUpperCase() + dopo.slice(1)}, getQuantita(${i}) restituisce ${s.quantita[i]}, ma dovrebbe restituire ${g.quantita[i]}.` }
    }
  }
  return { ok: true, controllabile, problema: null }
}

// Una posizione sbagliata (es. -1) fa leggere a elementi[i] memoria che non è sua: il
// risultato è casuale e la prova può passare per caso. Per questo si controlla anche che nel
// codice ci sia il confronto della posizione con 0 e con 6 (o 5).
export function controllaPosizione(codice) {
  const c = codice.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  const zero = /(<|>=|<=|>)\s*0\b|\b0\s*(<=|<|>|>=)/.test(c)
  const sei = /(>=|<|>|<=)\s*(6|5|POSTI)\b|\b(6|5)\s*(<=|<|>|>=)/.test(c)
  return zero && sei
}
