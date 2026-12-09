// Tartaruga: la classe C++ Tartaruga (nascosta allo studente, che scrive solo il main) e la
// lettura dei comandi che la classe stampa. Le parti comuni sono in ../comune/cpp.js.
//
// La classe non disegna: a ogni comando stampa una riga che comincia con "@", e la pagina
// usa queste righe per animare il disegno.
//   @t id x y dir                 nuova tartaruga (o tartaruga spostata con =)
//   @v id x1 y1 x2 y2 penna       spostamento in linea retta (penna 1 = disegna)
//   @r id gradi                   rotazione (positiva = a sinistra)
//   @p id 0|1                     penna su / giù
//   @c id #rrggbb                 colore
//   @w id spessore                spessore della linea
//   @o id x y raggio penna        cerchio con centro (x, y)
//   @copia id                     la tartaruga id è una copia (passata per valore)
//   @x id                         la tartaruga id non esiste più (fine della funzione)
//   @a testo                      avviso per lo studente

export const CLASSE = 'Tartaruga'

export const METODI = [
  ['avanti', 'double passi'],
  ['indietro', 'double passi'],
  ['sinistra', 'double gradi'],
  ['destra', 'double gradi'],
  ['pennaSu', ''],
  ['pennaGiu', ''],
  ['colore', 'string nome'],
  ['spessore', 'double s'],
  ['vaiA', 'double x, double y'],
  ['direzione', 'double gradi'],
  ['cerchio', 'double raggio'],
  ['getX', ''],
  ['getY', ''],
  ['getDirezione', ''],
]

export const COLORI = {
  nero: '#111827', grigio: '#6b7280', bianco: '#ffffff', rosso: '#dc2626', arancione: '#ea580c',
  giallo: '#eab308', verde: '#16a34a', azzurro: '#0ea5e9', blu: '#2563eb', viola: '#7c3aed',
  rosa: '#db2777', marrone: '#92400e',
}

const tabellaColori = Object.entries(COLORI).map(([n, h]) => `        if (nome == "${n}") return "${h}";`).join('\n')

// Il codice nascosto messo PRIMA del main dello studente. Le righe dello studente sono
// numerate da 1 grazie a #line.
const PRIMA = `#include <iostream>
#include <cmath>
#include <string>
#include <cstdio>
using namespace std;

class Tartaruga {
private:
    int id;
    double x_, y_, dir_;
    bool penna_;
    string colore_;
    double spessore_;

    static int nuovoId() { static int n = 0; return n++; }

    static string esadecimale(const string& nome) {
${tabellaColori}
        return "";
    }

    void annuncia() const {
        std::printf("@t %d %.4f %.4f %.4f\\n", id, x_, y_, dir_);
        std::printf("@p %d %d\\n", id, penna_ ? 1 : 0);
        std::printf("@c %d %s\\n", id, colore_.c_str());
        std::printf("@w %d %.4f\\n", id, spessore_);
    }

    void sposta(double nx, double ny) {
        std::printf("@v %d %.4f %.4f %.4f %.4f %d\\n", id, x_, y_, nx, ny, penna_ ? 1 : 0);
        x_ = nx;
        y_ = ny;
    }

    void ruota(double gradi) {
        std::printf("@r %d %.4f\\n", id, gradi);
        dir_ = std::fmod(dir_ + gradi, 360.0);
        if (dir_ < 0) dir_ += 360.0;
    }

public:
    Tartaruga() : Tartaruga(0, 0) {}

    Tartaruga(double x, double y)
        : id(nuovoId()), x_(x), y_(y), dir_(0), penna_(true), colore_("${COLORI.nero}"), spessore_(2) {
        annuncia();
    }

    // una copia è una tartaruga nuova, nello stesso punto: succede quando la si passa per valore
    Tartaruga(const Tartaruga& altra)
        : id(nuovoId()), x_(altra.x_), y_(altra.y_), dir_(altra.dir_), penna_(altra.penna_),
          colore_(altra.colore_), spessore_(altra.spessore_) {
        annuncia();
        std::printf("@copia %d\\n", id);
    }

    ~Tartaruga() { std::printf("@x %d\\n", id); }

    Tartaruga& operator=(const Tartaruga& altra) {
        x_ = altra.x_; y_ = altra.y_; dir_ = altra.dir_; penna_ = altra.penna_;
        colore_ = altra.colore_; spessore_ = altra.spessore_;
        annuncia();
        return *this;
    }

    void avanti(double passi) {
        double r = dir_ * M_PI / 180.0;
        sposta(x_ + passi * std::cos(r), y_ + passi * std::sin(r));
    }
    void indietro(double passi) { avanti(-passi); }
    void sinistra(double gradi) { ruota(gradi); }
    void destra(double gradi) { ruota(-gradi); }
    void pennaSu() { penna_ = false; std::printf("@p %d 0\\n", id); }
    void pennaGiu() { penna_ = true; std::printf("@p %d 1\\n", id); }

    void colore(string nome) {
        string h = esadecimale(nome);
        if (h == "") {
            std::printf("@a Il colore \\"%s\\" non esiste: usa uno di quelli dell'elenco, oppure colore(rosso, verde, blu) con tre numeri da 0 a 255.\\n", nome.c_str());
            return;
        }
        colore_ = h;
        std::printf("@c %d %s\\n", id, h.c_str());
    }
    void colore(int r, int g, int b) {
        auto f = [](int v) { return v < 0 ? 0 : v > 255 ? 255 : v; };
        char h[8];
        std::snprintf(h, sizeof h, "#%02x%02x%02x", f(r), f(g), f(b));
        colore_ = h;
        std::printf("@c %d %s\\n", id, h);
    }
    void spessore(double s) {
        spessore_ = s < 0.5 ? 0.5 : s > 30 ? 30 : s;
        std::printf("@w %d %.4f\\n", id, spessore_);
    }
    void vaiA(double x, double y) { sposta(x, y); }
    void direzione(double gradi) {
        double delta = std::fmod(gradi - dir_, 360.0);
        if (delta > 180) delta -= 360;
        if (delta <= -180) delta += 360;
        ruota(delta);
    }
    void cerchio(double raggio) {
        std::printf("@o %d %.4f %.4f %.4f %d\\n", id, x_, y_, std::fabs(raggio), penna_ ? 1 : 0);
    }
    double getX() const { return x_; }
    double getY() const { return y_; }
    double getDirezione() const { return dir_; }
};
#line 1 "classe"
`

const DOPO = '\n'

export const sorgenteCompleto = main => PRIMA + main + DOPO

export const CODICE_INIZIALE = `int main() {
    Tartaruga t;

    // prova: un lato di un quadrato
    t.avanti(100);
    t.sinistra(90);

    return 0;
}
`

// gli errori che riguardano la classe nascosta, detti in modo comprensibile
const nomiMetodi = METODI.map(([n]) => n)
export const DIAGNOSTICA = {
  classe: CLASSE,
  requisiti: 'Scrivi la funzione int main() e dentro crea una tartaruga, ad esempio Tartaruga t; poi usa i suoi metodi.',
  problemi: [],
  traduzioni: [
    [/^redefinition of 'Tartaruga'/, () => 'La classe Tartaruga c\'è già: non devi scriverla, usala nel main.'],
    [new RegExp(`^use of undeclared identifier '(${nomiMetodi.join('|')})'`), n => `"${n}" è un metodo della tartaruga: va chiamato su una tartaruga, ad esempio t.${n}(…).`],
    [/^no member named '(\w+)' in 'Tartaruga'/, n => `La tartaruga non ha un metodo "${n}": guarda l'elenco dei metodi (maiuscole e minuscole contano).`],
    [/^no matching member function for call to '(\w+)'/, n => `Il metodo ${n} non accetta questi valori: controlla quanti valori gli passi e di che tipo (guarda l'elenco dei metodi).`],
    [/^'(\w+)' is a private member of 'Tartaruga'/, n => `"${n}" è una parte interna della tartaruga: usa i suoi metodi pubblici.`],
    [/^reference to non-static member function must be called/, () => 'Per chiamare un metodo servono le parentesi, anche se non ha valori: ad esempio t.pennaSu();'],
    [/^no matching constructor for initialization of 'Tartaruga'/, () => 'Una tartaruga si crea così: Tartaruga t; (parte da (0, 0)) oppure Tartaruga t(x, y);'],
  ],
}

// ---------------------------------------------------------------------------------------
// Lettura dei comandi

export function leggiOutput(output) {
  const eventi = []
  const altro = []
  const avvisi = new Set()
  let copie = 0
  for (const riga of output.split('\n')) {
    if (!riga.startsWith('@')) {
      if (riga !== '') altro.push(riga)
      continue
    }
    const [tipo, ...p] = riga.slice(1).split(' ')
    const n = i => Number(p[i])
    switch (tipo) {
      case 't': eventi.push({ tipo, id: n(0), x: n(1), y: n(2), dir: n(3) }); break
      case 'v': eventi.push({ tipo, id: n(0), x1: n(1), y1: n(2), x2: n(3), y2: n(4), penna: p[5] === '1' }); break
      case 'r': eventi.push({ tipo, id: n(0), gradi: n(1) }); break
      case 'p': eventi.push({ tipo, id: n(0), penna: p[1] === '1' }); break
      case 'c': eventi.push({ tipo, id: n(0), colore: p[1] }); break
      case 'w': eventi.push({ tipo, id: n(0), spessore: n(1) }); break
      case 'o': eventi.push({ tipo, id: n(0), x: n(1), y: n(2), raggio: n(3), penna: p[4] === '1' }); break
      case 'copia': copie++; eventi.push({ tipo, id: n(0) }); break
      case 'x': eventi.push({ tipo, id: n(0) }); break
      case 'a': avvisi.add(riga.slice(3)); break
      default: altro.push(riga)
    }
  }
  return { eventi, altro, avvisi: [...avvisi], copie }
}

// le linee e i cerchi disegnati (per il controllo delle sfide)
export function forme(eventi) {
  const linee = []
  const cerchi = []
  for (const e of eventi) {
    if (e.tipo === 'v' && e.penna && Math.hypot(e.x2 - e.x1, e.y2 - e.y1) > 1e-9) linee.push(e)
    if (e.tipo === 'o' && e.penna && e.raggio > 0) cerchi.push(e)
  }
  return { linee, cerchi }
}
