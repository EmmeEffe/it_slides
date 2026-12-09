// Moto uniformemente accelerato: il codice nascosto attorno alla classe Moto, la lettura
// dell'output e la verifica. Le parti comuni sono in ../comune/cpp.js.

import { INIZIO_NASCOSTO, PRIMA, it, prova, uguale } from '../comune/cpp.js'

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

const DOPO = `${INIZIO_NASCOSTO}namespace nascosto_ {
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

export const CLASSE = 'Moto'
export const DIAGNOSTICA = {
  classe: CLASSE,
  requisiti: 'La classe deve chiamarsi Moto e avere un costruttore public Moto() senza parametri.',
  problemi: [
    [/no matching constructor for initialization of 'Moto'/,
      'Il costruttore deve essere Moto(), senza parametri: i valori iniziali (fermo nell\'origine, a = 1 m/s²) li scrivi dentro il costruttore. Per cambiarli ci sono i setter dello step 4.'],
  ],
}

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
