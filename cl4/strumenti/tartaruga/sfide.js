// Le sfide della tartaruga: per ognuna il testo, il disegno da ottenere (fatto con una
// tartaruga in JavaScript che si comporta come quella in C++) e il confronto con il disegno
// dello studente. Non tocca la pagina, così si può provare anche con Node.

// Tartaruga JavaScript con gli stessi comandi della classe C++; raccoglie linee e cerchi.
class TartarugaJS {
  constructor(x = 0, y = 0) {
    this.x = x
    this.y = y
    this.dir = 0
    this.penna = true
    this.linee = []
    this.cerchi = []
  }

  avanti(passi) {
    const r = this.dir * Math.PI / 180
    this.vaiA(this.x + passi * Math.cos(r), this.y + passi * Math.sin(r))
  }

  indietro(passi) { this.avanti(-passi) }
  sinistra(gradi) { this.dir += gradi }
  destra(gradi) { this.dir -= gradi }
  pennaSu() { this.penna = false }
  pennaGiu() { this.penna = true }
  direzione(gradi) { this.dir = gradi }
  cerchio(raggio) { if (this.penna) this.cerchi.push({ x: this.x, y: this.y, raggio }) }

  vaiA(x, y) {
    if (this.penna) this.linee.push({ x1: this.x, y1: this.y, x2: x, y2: y })
    this.x = x
    this.y = y
  }
}

const disegno = f => () => { const t = new TartarugaJS(); f(t); return { linee: t.linee, cerchi: t.cerchi } }

const quadrato = (t, lato) => { for (let i = 0; i < 4; i++) { t.avanti(lato); t.sinistra(90) } }
const poligono = (t, lati, lato) => { for (let i = 0; i < lati; i++) { t.avanti(lato); t.sinistra(360 / lati) } }

const PARTENZA = 'La tartaruga parte dal centro (0, 0) ed è rivolta verso destra.'

export const SFIDE = [
  {
    id: 'libero', titolo: 'Disegno libero',
    testo: 'Nessuna sfida: disegna quello che vuoi. Il foglio va da −300 a 300 in orizzontale e in verticale.',
  },
  {
    id: 'quadrato', titolo: '1. Il quadrato', livello: 1,
    testo: `${PARTENZA} Disegna un quadrato di lato 100, girando sempre a sinistra. Riesci a farlo con un ciclo for?`,
    disegno: disegno(t => quadrato(t, 100)),
  },
  {
    id: 'triangolo', titolo: '2. Il triangolo equilatero', livello: 1,
    testo: `${PARTENZA} Disegna un triangolo equilatero di lato 150, girando a sinistra. Attenzione: di quanti gradi deve girare la tartaruga a ogni vertice?`,
    disegno: disegno(t => poligono(t, 3, 150)),
  },
  {
    id: 'esagono', titolo: '3. L\'esagono', livello: 1,
    testo: `${PARTENZA} Disegna un esagono regolare di lato 80, girando a sinistra.`,
    disegno: disegno(t => poligono(t, 6, 80)),
  },
  {
    id: 'scala', titolo: '4. La scala', livello: 1,
    testo: `${PARTENZA} Disegna una scala di 5 gradini che sale verso destra: per ogni gradino la tartaruga sale di 30 e poi va avanti di 30.`,
    disegno: disegno(t => { for (let i = 0; i < 5; i++) { t.sinistra(90); t.avanti(30); t.destra(90); t.avanti(30) } }),
  },
  {
    id: 'stella', titolo: '5. La stella', livello: 2,
    testo: `${PARTENZA} Disegna una stella a 5 punte con lati lunghi 200: a ogni punta la tartaruga gira a destra di 144°.`,
    disegno: disegno(t => { for (let i = 0; i < 5; i++) { t.avanti(200); t.destra(144) } }),
  },
  {
    id: 'casetta', titolo: '6. La casetta', livello: 2,
    testo: 'Disegna una casetta: un quadrato di lato 100 con l\'angolo in basso a sinistra in (0, 0), e sopra un tetto a forma di triangolo equilatero con lo stesso lato. Puoi disegnare le linee nell\'ordine che preferisci.',
    disegno: disegno(t => {
      quadrato(t, 100)
      t.pennaSu(); t.vaiA(0, 100); t.pennaGiu()
      poligono(t, 3, 100)
    }),
  },
  {
    id: 'bersaglio', titolo: '7. Il bersaglio', livello: 2,
    testo: 'Disegna un bersaglio: 5 cerchi con il centro in (0, 0) e raggi 20, 40, 60, 80 e 100. Usa il metodo cerchio e un ciclo. Se vuoi, colorali!',
    disegno: disegno(t => { for (let r = 20; r <= 100; r += 20) t.cerchio(r) }),
  },
  {
    id: 'poligoni', titolo: '8. Una funzione per i poligoni', livello: 2,
    testo: 'Scrivi una funzione void poligono(Tartaruga& t, int lati, double lato) e usala per disegnare tre poligoni regolari di lato 60, uno accanto all\'altro, girando a sinistra: un triangolo che parte da (−200, 0), un quadrato da (−50, 0) e un pentagono da (100, 0). Ogni poligono parte con la tartaruga rivolta verso destra. Perché serve la & dopo Tartaruga?',
    disegno: disegno(t => {
      for (const [lati, x] of [[3, -200], [4, -50], [5, 100]]) {
        t.pennaSu(); t.vaiA(x, 0); t.direzione(0); t.pennaGiu()
        poligono(t, lati, 60)
      }
    }),
  },
  {
    id: 'fiore', titolo: '9. Il fiore', livello: 2,
    testo: `${PARTENZA} Disegna 12 quadrati di lato 80 (girando a sinistra), e dopo ogni quadrato gira la tartaruga a sinistra di 30°.`,
    disegno: disegno(t => { for (let i = 0; i < 12; i++) { quadrato(t, 80); t.sinistra(30) } }),
  },
  {
    id: 'spirale', titolo: '10. La spirale', livello: 2,
    testo: `${PARTENZA} Disegna una spirale quadrata: la tartaruga va avanti di 5, poi di 10, poi di 15 e così via fino a 200, e ogni volta gira a sinistra di 90°.`,
    disegno: disegno(t => { for (let l = 5; l <= 200; l += 5) { t.avanti(l); t.sinistra(90) } }),
  },
  {
    id: 'albero', titolo: '11. L\'albero (ricorsione)', livello: 3,
    testo: 'Scrivi una funzione ricorsiva void ramo(Tartaruga& t, double lunghezza): se la lunghezza è minore di 10 non fa niente; altrimenti va avanti di lunghezza, gira a sinistra di 25°, disegna un ramo lungo 0,7 volte tanto, gira a destra di 50°, disegna un altro ramo lungo 0,7 volte, gira a sinistra di 25° e torna indietro di lunghezza. Nel main porta la tartaruga in (0, −250) senza disegnare, rivolgila verso l\'alto (direzione 90°) e chiama ramo con lunghezza 120.',
    disegno: disegno(t => {
      const ramo = l => {
        if (l < 10) return
        t.avanti(l); t.sinistra(25); ramo(l * 0.7); t.destra(50); ramo(l * 0.7); t.sinistra(25); t.indietro(l)
      }
      t.pennaSu(); t.vaiA(0, -250); t.direzione(90); t.pennaGiu()
      ramo(120)
    }),
  },
]

// ---------------------------------------------------------------------------------------
// Confronto tra due disegni: si prendono punti ogni PASSO unità lungo le linee e i cerchi di
// un disegno e si controlla che siano vicini a qualche linea o cerchio dell'altro. Conta solo
// la forma, non l'ordine in cui sono state disegnate le linee né il loro colore.

const PASSO = 2
const TOLLERANZA = 2.5
const CELLA = 20

function campiona({ linee, cerchi }) {
  const punti = []
  for (const l of linee) {
    const n = Math.max(1, Math.ceil(Math.hypot(l.x2 - l.x1, l.y2 - l.y1) / PASSO))
    for (let i = 0; i <= n; i++) punti.push({ x: l.x1 + (l.x2 - l.x1) * i / n, y: l.y1 + (l.y2 - l.y1) * i / n })
  }
  for (const c of cerchi) {
    const n = Math.max(8, Math.ceil(2 * Math.PI * c.raggio / PASSO))
    for (let i = 0; i < n; i++) {
      const a = 2 * Math.PI * i / n
      punti.push({ x: c.x + c.raggio * Math.cos(a), y: c.y + c.raggio * Math.sin(a) })
    }
  }
  return punti
}

function distanzaSegmento(p, l) {
  const dx = l.x2 - l.x1, dy = l.y2 - l.y1
  const q = dx * dx + dy * dy
  const k = q === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - l.x1) * dx + (p.y - l.y1) * dy) / q))
  return Math.hypot(p.x - (l.x1 + k * dx), p.y - (l.y1 + k * dy))
}

// indice spaziale: per ogni cella della griglia, le forme che ci passano vicino
function indice({ linee, cerchi }) {
  const celle = new Map()
  const aggiungi = (forma, xMin, yMin, xMax, yMax) => {
    for (let i = Math.floor((xMin - TOLLERANZA) / CELLA); i <= Math.floor((xMax + TOLLERANZA) / CELLA); i++) {
      for (let j = Math.floor((yMin - TOLLERANZA) / CELLA); j <= Math.floor((yMax + TOLLERANZA) / CELLA); j++) {
        const k = `${i},${j}`
        if (!celle.has(k)) celle.set(k, [])
        celle.get(k).push(forma)
      }
    }
  }
  for (const l of linee) aggiungi({ l }, Math.min(l.x1, l.x2), Math.min(l.y1, l.y2), Math.max(l.x1, l.x2), Math.max(l.y1, l.y2))
  for (const c of cerchi) aggiungi({ c }, c.x - c.raggio, c.y - c.raggio, c.x + c.raggio, c.y + c.raggio)
  return p => {
    const forme = celle.get(`${Math.floor(p.x / CELLA)},${Math.floor(p.y / CELLA)}`) ?? []
    return forme.some(f => f.l
      ? distanzaSegmento(p, f.l) <= TOLLERANZA
      : Math.abs(Math.hypot(p.x - f.c.x, p.y - f.c.y) - f.c.raggio) <= TOLLERANZA)
  }
}

// { ok, mancanti: [punti del disegno giusto non coperti], extra: [punti disegnati in più] }
export function confronta(studente, giusto) {
  const vicinoAlGiusto = indice(giusto)
  const vicinoAlloStudente = indice(studente)
  const mancanti = campiona(giusto).filter(p => !vicinoAlloStudente(p))
  const extra = campiona(studente).filter(p => !vicinoAlGiusto(p))
  // qualche punto isolato può sfuggire per arrotondamenti: non conta
  return { ok: mancanti.length <= 2 && extra.length <= 2, mancanti, extra }
}
