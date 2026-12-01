---
title: Somma degli elementi di un vettore
livello: 1
---

Scrivi un programma in C++ che memorizzi in un vettore i seguenti 10 numeri:

**1, 4, 2, 7, 3, 9, 10, 73, 11, 62**

e che calcoli e stampi a video la loro somma.

*Per controllare: se il programma è giusto, il risultato è 182.*

## Aiuto: i passaggi da seguire

1. **Scrivi la struttura di base del programma**: `#include <iostream>`, `using namespace std;` e la funzione `main`.
2. **Dichiara un vettore di interi e riempilo** subito con i numeri del testo.
3. **Dichiara una variabile `somma` e mettila a 0**: è il "salvadanaio" in cui aggiungerai i numeri uno alla volta.
4. **Scorri il vettore con un ciclo `for`**: l'indice scorre tutti gli elementi.
5. **A ogni giro del ciclo aggiungi a `somma`** l'elemento che si trova nella posizione corrente.
6. **Dopo il ciclo, stampa `somma`** con `cout`.

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
using namespace std;

int main() {
    // vettore con i 10 numeri del testo
    int numeri[___] = { ___ };

    // qui accumuli la somma: da quale valore deve partire?
    int somma = ___;

    // scorri tutte le posizioni del vettore
    for (int i = ___; i < ___; i++) {
        somma = ___;
    }

    cout << "La somma e': " << ___ << endl;
    return 0;
}
```
