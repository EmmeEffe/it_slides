---
title: La meta della gita, con le struct
livello: 2
---

Riprendiamo l'esercizio [Il massimo di un vettore](02-massimo-vettore.html). I numeri sono gli stessi, ma adesso sono i voti di un sondaggio: gli studenti delle quarte hanno votato la meta della gita di fine anno.

| città      | voti |
|:-----------|-----:|
| Vienna     | 15   |
| Praga      | 42   |
| Monaco     | 7    |
| Parigi     | 89   |
| Budapest   | 23   |
| Berlino    | 56   |
| Barcellona | 91   |
| Amsterdam  | 34   |
| Lisbona    | 68   |
| Atene      | 12   |

Definisci una **struct `Meta`** con due campi:

- `citta`, il nome della città;
- `voti`, quanti studenti l'hanno votata.

Memorizza le mete in **un vettore di 10 `Meta`** e stampa:

- il nome della città che ha vinto il sondaggio;
- quanti voti ha preso.

*Per controllare: vince Barcellona con 91 voti.*

**EXTRA**: stampa anche la meta meno votata e i suoi voti (*per controllare: Monaco, con 7 voti*).

## Aiuto: i passaggi da seguire

1. **Definisci la struct `Meta` prima del `main`**, con un campo `string citta` e un campo `int voti`. Ricorda il punto e virgola dopo la graffa chiusa!
2. **Dichiara un vettore di 10 `Meta`**, poi riempilo un elemento alla volta, ad esempio `sondaggio[0] = {"Vienna", 15};`.
3. **Ricorda la meta vincitrice, non solo i voti**: dichiara una variabile `vincitrice` di tipo `Meta` e dalle come valore iniziale la prima meta, `sondaggio[0]`. Una struct si copia tutta insieme con `=`, come un `int`: città e voti viaggiano insieme.
4. **Scorri il vettore con un ciclo `for`** e confronta i voti della meta `i` con quelli di `vincitrice`. Per leggere un campo usa il punto: `sondaggio[i].voti`, `vincitrice.voti`.
5. **Se la meta `i` ha più voti, diventa lei la nuova `vincitrice`**.
6. **Dopo il ciclo stampa** la città e i voti di `vincitrice`.

## Aiuto: rivedi la soluzione dell'esercizio 2

Ecco la soluzione completa dell'esercizio 2. La logica del ciclo è la stessa: qui però `massimo` ricorda solo un numero, mentre con la struct puoi ricordare un'intera meta, con il nome e i voti. Prova a capire che cosa prende il posto di `massimo`.

```cpp
#include <iostream>
using namespace std;

int main() {
    // vettore con i 10 numeri del testo
    int numeri[10] = { 15, 42, 7, 89, 23, 56, 91, 34, 68, 12 };

    // all'inizio il più grande che conosci è il primo elemento
    int massimo = numeri[0];

    for (int i = 0; i < 10; i++) {
        if (numeri[i] > massimo) {
            massimo = numeri[i];
        }
    }

    cout << "Il massimo e': " << massimo << endl;
    return 0;
}
```

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
#include <string>
using namespace std;

// ogni meta ha il nome della città e i voti ricevuti
struct Meta {
    ___ citta;
    ___ voti;
};

int main() {
    // un vettore di mete: ogni elemento contiene città e voti
    Meta sondaggio[___];

    // riempi il vettore una meta alla volta
    sondaggio[0] = {"Vienna", 15};
    sondaggio[1] = {"Praga", ___};
    sondaggio[2] = ___;
    sondaggio[3] = ___;
    sondaggio[4] = ___;
    sondaggio[5] = ___;
    sondaggio[6] = ___;
    sondaggio[7] = ___;
    sondaggio[8] = ___;
    sondaggio[9] = ___;

    // all'inizio la più votata che conosci è la prima meta
    Meta vincitrice = ___;

    for (int i = ___; i < ___; i++) {
        // la meta i ha più voti della vincitrice trovata finora?
        if (___ > ___) {
            vincitrice = ___;
        }
    }

    cout << "Vince " << ___ << " con " << ___ << " voti" << endl;
    return 0;
}
```
