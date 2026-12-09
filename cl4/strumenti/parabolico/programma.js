// Moto parabolico: il codice nascosto attorno alla classe MotoParabolico, la lettura
// dell'output e la verifica. Le parti comuni sono in ../comune/cpp.js.

import { INIZIO_NASCOSTO, PRIMA, it, prova } from '../comune/cpp.js'

export const CLASSE = 'MotoParabolico'
export const G = 9.81

export const SETTER = {
  h: 'setAltezzaIniziale',
  v0: 'setVelocitaIniziale',
  angolo: 'setAngolo',
}

// valori che il costruttore deve dare: lanciato da terra a 20 m/s con un angolo di 45°
export const VALORI_COSTRUTTORE = { h: 0, v0: 20, angolo: 45 }

export const CODICE_INIZIALE = `// Step 1: la struct Punto, con i campi x e y


class ${CLASSE} {
private:
    // Step 2: le variabili che descrivono il lancio


public:
    // Step 3: il costruttore ${CLASSE}()


    // Step 4: Punto posizione(double t)


    // Step 5: i setter ${SETTER.h}, ${SETTER.v0}, ${SETTER.angolo}


    // Step 6: Punto velocita(double t)


    // Extra: double gittata()


};
`

// posizione e velocita devono restituire qualcosa con i campi x e y (la struct Punto)
const DOPO = `${INIZIO_NASCOSTO}namespace nascosto_ {
${prova('posizione', 'double(m.posizione(t).x), double(m.posizione(t).y)', 'double t, double& x, double& y', 'auto p = m.posizione(t); x = p.x; y = p.y')}
${prova('velocita', 'double(m.velocita(t).x), double(m.velocita(t).y)', 'double t, double& x, double& y', 'auto p = m.velocita(t); x = p.x; y = p.y')}
${prova('gittata', 'double(m.gittata())', 'double& r', 'r = m.gittata()')}
${prova('setH', `m.${SETTER.h}(v)`, 'double v', `m.${SETTER.h}(v)`)}
${prova('setV0', `m.${SETTER.v0}(v)`, 'double v', `m.${SETTER.v0}(v)`)}
${prova('setAngolo', `m.${SETTER.angolo}(v)`, 'double v', `m.${SETTER.angolo}(v)`)}
void stampa(bool c, double x, double y) { if (c) std::printf(" %.12g %.12g", x, y); else std::printf(" - -"); }
}
int main() {
    {
        ${CLASSE} prova;
        int sh = nascosto_::setH(prova, 0.0, 0), sv = nascosto_::setV0(prova, 0.0, 0), sa = nascosto_::setAngolo(prova, 0.0, 0);
        std::printf("@setter %d %d %d\\n", sh, sv, sa);
    }
    int casi = 0;
    std::cin >> casi;
    for (int c = 0; c < casi; c++) {
        double h = 0, v0 = 0, angolo = 0, dt = 0;
        int usaSetter = 0, passi = 0;
        std::cin >> h >> v0 >> angolo >> usaSetter >> passi >> dt;
        ${CLASSE} moto;
        if (usaSetter) {
            nascosto_::setH(moto, h, 0);
            nascosto_::setV0(moto, v0, 0);
            nascosto_::setAngolo(moto, angolo, 0);
        }
        for (int i = 0; i <= passi; i++) {
            double t = i * dt, x = 0, y = 0, vx = 0, vy = 0;
            bool cp = nascosto_::posizione(moto, t, x, y, 0);
            bool cv = nascosto_::velocita(moto, t, vx, vy, 0);
            std::printf("@ %d %.12g", c, t);
            nascosto_::stampa(cp, x, y);
            nascosto_::stampa(cv, vx, vy);
            std::printf("\\n");
        }
        double gittata = 0;
        if (nascosto_::gittata(moto, gittata, 0)) std::printf("@gittata %d %.12g\\n", c, gittata);
        else std::printf("@gittata %d -\\n", c);
    }
    std::fflush(stdout);
    return 0;
}
`

export const sorgenteCompleto = classe => PRIMA + classe + DOPO

export const DIAGNOSTICA = {
  classe: CLASSE,
  requisiti: `La classe deve chiamarsi ${CLASSE} e avere un costruttore public ${CLASSE}() senza parametri.`,
  problemi: [
    [new RegExp(`no matching constructor for initialization of '${CLASSE}'`),
      `Il costruttore deve essere ${CLASSE}(), senza parametri: i valori iniziali (da terra, 20 m/s, 45°) li scrivi dentro il costruttore. Per cambiarli ci sono i setter dello step 5.`],
  ],
  traduzioni: [
    [/^unknown type name 'Punto'/, () => 'Il tipo Punto non esiste: definisci la struct Punto prima della classe (step 1).'],
    [/^no member named '(\w+)' in 'Punto'/, n => `La struct Punto non ha un campo "${n}": i campi devono chiamarsi x e y.`],
  ],
}

// ---------------------------------------------------------------------------------------
// Input e output del programma

export const DURATA_MASSIMA = 10 // secondi simulati al massimo
export const PASSI = 500

// il programma chiama i setter che esistono con i valori degli slider
export const inputSimulazione = ({ h, v0, angolo }) => `1\n${h} ${v0} ${angolo} 1 ${PASSI} ${DURATA_MASSIMA / PASSI}\n`

// "@setter sh sv sa" dice quali setter esistono; righe "@ caso t x y vx vy" ("-" se il
// metodo non c'è); "@gittata caso valore" alla fine di ogni caso (il valore finisce in ogni
// riga del caso, campo gittata); tutto il resto è ciò che ha stampato lo studente
export function leggiOutput(output) {
  const casi = []
  const altro = []
  let setter = null
  const num = s => s === '-' ? null : Number(s)
  for (const riga of output.split('\n')) {
    const s = riga.match(/^@setter (\d) (\d) (\d)$/)
    if (s) {
      setter = { h: s[1] === '1', v0: s[2] === '1', angolo: s[3] === '1' }
      continue
    }
    const g = riga.match(/^@gittata (\d+) (\S+)$/)
    if (g) {
      for (const r of casi[Number(g[1])] ?? []) r.gittata = num(g[2])
      continue
    }
    const m = riga.match(/^@ (\d+) (\S+) (\S+) (\S+) (\S+) (\S+)$/)
    if (!m) {
      if (riga !== '') altro.push(riga)
      continue
    }
    ;(casi[Number(m[1])] ??= []).push({ t: Number(m[2]), x: num(m[3]), y: num(m[4]), vx: num(m[5]), vy: num(m[6]) })
  }
  return { casi, altro, setter }
}

// La simulazione finisce quando l'oggetto tocca terra: taglia i dati al primo punto con
// y < 0 e aggiunge il punto esatto dell'atterraggio (interpolando).
export function finoAllAtterraggio(righe) {
  for (let i = 1; i < righe.length; i++) {
    const p = righe[i - 1], q = righe[i]
    if (q.y < 0 && p.y >= 0) {
      const f = p.y / (p.y - q.y)
      const mix = campo => p[campo] === null ? null : p[campo] + (q[campo] - p[campo]) * f
      const atterraggio = { t: mix('t'), x: mix('x'), y: 0, vx: mix('vx'), vy: mix('vy'), gittata: p.gittata }
      return { righe: [...righe.slice(0, i), atterraggio], durata: atterraggio.t }
    }
  }
  return { righe, durata: righe.at(-1)?.t ?? DURATA_MASSIMA }
}

// ---------------------------------------------------------------------------------------
// Verifica
//
// Il caso 0 usa i valori del costruttore (nessun setter chiamato); gli altri chiamano i setter
// che esistono. Per ogni caso i valori "effettivi" sono quelli del costruttore, sostituiti da
// quelli dei setter che lo studente ha scritto.

export const CASI_SETTER = [
  { h: 10, v0: 0, angolo: 0 },
  { h: 0, v0: 15, angolo: 0 },
  { h: 0, v0: 12, angolo: 60 },
  { h: 20, v0: 18, angolo: 30 },
  { h: 5, v0: 25, angolo: -20 },
]
const PASSI_VERIFICA = 16 // da 0 a 4 s ogni quarto di secondo
const DURATA_VERIFICA = 4

export function casiVerifica(setter) {
  const casi = [{ ...VALORI_COSTRUTTORE, usaSetter: false }]
  if (setter && (setter.h || setter.v0 || setter.angolo)) {
    for (const c of CASI_SETTER) {
      casi.push({
        h: setter.h ? c.h : VALORI_COSTRUTTORE.h,
        v0: setter.v0 ? c.v0 : VALORI_COSTRUTTORE.v0,
        angolo: setter.angolo ? c.angolo : VALORI_COSTRUTTORE.angolo,
        usaSetter: true,
      })
    }
  }
  return casi
}

export const inputVerifica = casi =>
  `${casi.length}\n` + casi.map(c => `${c.h} ${c.v0} ${c.angolo} ${c.usaSetter ? 1 : 0} ${PASSI_VERIFICA} ${DURATA_VERIFICA / PASSI_VERIFICA}\n`).join('')

const rad = gradi => gradi * Math.PI / 180

// formule giuste e, per riconoscerli, gli errori più frequenti
const posizione = ({ h, v0, angolo }, t, { trig = rad, g = G, mezzo = 0.5, scambiaTrig = false } = {}) => {
  const c = Math.cos(trig(angolo)), s = Math.sin(trig(angolo))
  const [cx, cy] = scambiaTrig ? [s, c] : [c, s]
  return { x: v0 * cx * t, y: h + v0 * cy * t - mezzo * g * t * t }
}
const velocita = ({ v0, angolo }, t, { trig = rad, g = G, scambiaTrig = false } = {}) => {
  const c = Math.cos(trig(angolo)), s = Math.sin(trig(angolo))
  const [cx, cy] = scambiaTrig ? [s, c] : [c, s]
  return { x: v0 * cx, y: v0 * cy - g * t }
}

const ERRORI_FREQUENTI = {
  posizione: [
    [(c, t) => posizione(c, t, { trig: g => g }), 'Sembra che tu passi a sin e cos l\'angolo in gradi: in C++ vogliono i radianti. Converti con angolo * M_PI / 180.'],
    [(c, t) => posizione(c, t, { scambiaTrig: true }), 'Sembra che seno e coseno siano scambiati: la x usa il coseno, la y il seno.'],
    [(c, t) => ({ x: posizione(c, t).y, y: posizione(c, t).x }), 'Sembra che x e y siano scambiate.'],
    [(c, t) => posizione(c, t, { g: -G }), 'Il termine con g ha il segno sbagliato: la gravità tira verso il basso, quindi va sottratto.'],
    [(c, t) => posizione(c, t, { mezzo: 0 }), 'Il termine con g vale sempre 0. Attenzione: in C++ 1/2 fa 0, perché è una divisione tra numeri interi.'],
    [(c, t) => posizione(c, t, { mezzo: 1 }), 'Controlla il termine con g: manca ½.'],
  ],
  velocita: [
    [(c, t) => velocita(c, t, { trig: g => g }), 'Sembra che tu passi a sin e cos l\'angolo in gradi: in C++ vogliono i radianti. Converti con angolo * M_PI / 180.'],
    [(c, t) => velocita(c, t, { scambiaTrig: true }), 'Sembra che seno e coseno siano scambiati: vx usa il coseno, vy il seno.'],
    [(c, t) => ({ x: velocita(c, t).y, y: velocita(c, t).x }), 'Sembra che le componenti x e y siano scambiate.'],
    [(c, t) => velocita(c, t, { g: -G }), 'Il termine con g ha il segno sbagliato: la gravità tira verso il basso, quindi va sottratto.'],
  ],
}

export const METODI = {
  posizione: { campi: ['x', 'y'], unita: 'm', nome: 'la posizione', giusto: (c, t) => posizione(c, t) },
  velocita: { campi: ['vx', 'vy'], unita: 'm/s', nome: 'la velocità', giusto: (c, t) => velocita(c, t) },
}

// tolleranza larga, rispetto alla grandezza dei valori di quel caso: chi usa 3.14 al posto di
// M_PI o g = 9.8 non deve essere segnato sbagliato
const vicino = (a, b, scala) => Math.abs(a - b) <= Math.max(0.05, 3e-3 * scala)
const vicinoPunto = (o, a, scala) => vicino(o.x, a.x, scala) && vicino(o.y, a.y, scala)
const punto = (p, u) => `(${it(p.x)}; ${it(p.y)}) ${u}`
const descriviCaso = c => c.usaSetter
  ? `h = ${it(c.h)} m, v₀ = ${it(c.v0)} m/s e θ = ${it(c.angolo)}°`
  : 'i valori del costruttore'

// Controlla un metodo su tutti i casi. Restituisce
// { stato: 'ok' | 'assente' | 'sbagliato', messaggi, colpa: 'costruttore' | 'setter' | null }
export function verificaMetodo(nomeMetodo, casi, casiOutput) {
  const metodo = METODI[nomeMetodo]
  const [cx, cy] = metodo.campi
  const righe = casi.flatMap((caso, i) => {
    const r = (casiOutput[i] ?? []).map(r => ({ caso, i, t: r.t, ottenuto: { x: r[cx], y: r[cy] }, atteso: metodo.giusto(caso, r.t) }))
    const scala = Math.max(1, ...r.flatMap(q => [Math.abs(q.atteso.x), Math.abs(q.atteso.y)]))
    return r.map(q => ({ ...q, scala }))
  })
  if (righe.length === 0 || righe[0].ottenuto.x === null) return { stato: 'assente', messaggi: [], colpa: null }

  const sbagliate = righe.filter(r => !vicinoPunto(r.ottenuto, r.atteso, r.scala))
  if (sbagliate.length === 0) return { stato: 'ok', messaggi: [], colpa: null }

  const messaggi = []
  let colpa = null
  const primo = sbagliate[0]
  const conSetter = righe.some(r => r.caso.usaSetter)
  const valori = sbagliate.flatMap(r => [r.ottenuto.x, r.ottenuto.y])
  const frequente = ERRORI_FREQUENTI[nomeMetodo].find(([f]) => sbagliate.every(r => vicinoPunto(r.ottenuto, f(r.caso, r.t), r.scala)))

  if (valori.some(v => !Number.isFinite(v) || Math.abs(v) > 1e12)) {
    messaggi.push('Escono valori senza senso: forse una variabile non riceve mai un valore nel costruttore.')
  } else if (conSetter && sbagliate.every(r => !r.caso.usaSetter)) {
    colpa = 'costruttore'
    messaggi.push('Con i valori dati dai setter è giusto, con quelli del costruttore no: controlla che il costruttore lanci l\'oggetto da terra a 20 m/s con un angolo di 45°.')
  } else if (conSetter && sbagliate.every(r => r.caso.usaSetter)) {
    colpa = 'setter'
    messaggi.push('Con i valori del costruttore è giusto, ma dopo aver usato i setter no: controlla che ogni setter metta il valore nella variabile giusta.')
  } else if (frequente) {
    messaggi.push(frequente[1])
  } else if (valori.every(Number.isInteger) && righe.some(r => !Number.isInteger(r.atteso.x) || !Number.isInteger(r.atteso.y))) {
    messaggi.push('I risultati sembrano arrotondati a numeri interi: controlla che i calcoli usino double, non int, e che i campi di Punto siano double.')
  } else if (sbagliate.every(r => !Number.isInteger(r.t))) {
    messaggi.push('Sbaglia solo quando t non è un numero intero (per esempio t = 0,25 s): controlla che il parametro t sia double e non int.')
  }

  messaggi.push(`Con ${descriviCaso(primo.caso)}, all'istante t = ${it(primo.t)} s ${metodo.nome} è ${punto(primo.ottenuto, metodo.unita)}, ma dovrebbe essere ${punto(primo.atteso, metodo.unita)}.`)
  return { stato: 'sbagliato', messaggi, colpa }
}

// ---------------------------------------------------------------------------------------
// Extra: la gittata, cioè la x quando l'oggetto torna a terra (y = 0)

export function gittataGiusta({ h, v0, angolo }) {
  const vx = v0 * Math.cos(rad(angolo)), vy = v0 * Math.sin(rad(angolo))
  const tempoDiVolo = (vy + Math.sqrt(vy * vy + 2 * G * h)) / G
  return vx * tempoDiVolo
}

// la formula "da libro" v₀²·sin(2θ)/g vale solo partendo da terra
const gittataDaTerra = ({ v0, angolo }, trig = rad) => v0 * v0 * Math.sin(2 * trig(angolo)) / G

export function verificaGittata(casi, casiOutput) {
  const righe = casi.map((caso, i) => ({ caso, ottenuto: casiOutput[i]?.[0]?.gittata ?? null, atteso: gittataGiusta(caso) }))
  if (righe.length === 0 || righe[0].ottenuto === null) return { stato: 'assente', messaggi: [], colpa: null }
  const ok = (o, a) => Math.abs(o - a) <= Math.max(0.05, 3e-3 * Math.abs(a))
  const sbagliate = righe.filter(r => !ok(r.ottenuto, r.atteso))
  if (sbagliate.length === 0) return { stato: 'ok', messaggi: [], colpa: null }
  const messaggi = []
  const conSetter = righe.some(r => r.caso.usaSetter)
  if (sbagliate.some(r => !Number.isFinite(r.ottenuto))) {
    messaggi.push('Esce un valore senza senso (forse una radice quadrata di un numero negativo o una divisione per zero).')
  } else if (conSetter && sbagliate.every(r => r.caso.h !== 0) && sbagliate.every(r => ok(r.ottenuto, gittataDaTerra(r.caso)))) {
    messaggi.push('La formula v₀²·sin(2θ)/g vale solo se l\'oggetto parte da terra. Con un\'altezza iniziale h calcola prima il tempo di volo (quando y torna a 0) e poi la x in quell\'istante.')
  } else if (sbagliate.every(r => ok(r.ottenuto, gittataDaTerra(r.caso, g => g)))) {
    messaggi.push('Sembra che tu passi a sin l\'angolo in gradi: in C++ vuole i radianti.')
  }
  const primo = sbagliate[0]
  messaggi.push(`Con ${descriviCaso(primo.caso)} la gittata vale ${it(primo.ottenuto)} m, ma dovrebbe valere ${it(primo.atteso)} m.`)
  return { stato: 'sbagliato', messaggi, colpa: null }
}
