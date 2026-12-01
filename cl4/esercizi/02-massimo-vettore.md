---
title: Il massimo di un vettore
livello: 1
---

Scrivi un programma in C++ che memorizzi in un vettore i seguenti 10 numeri:

**15, 42, 7, 89, 23, 56, 91, 34, 68, 12**

e che trovi e stampi a video il più grande.

*Per controllare: se il programma è giusto, il risultato è 91.*

## Aiuto: i passaggi da seguire

1. **Scrivi la struttura di base del programma**: `#include <iostream>`, `using namespace std;` e la funzione `main`.
2. **Dichiara un vettore di interi e riempilo** subito con i numeri del testo.
3. **Dichiara una variabile `massimo`** e dalle come valore iniziale **il primo elemento del vettore**: per ora è il più grande che hai visto.
4. **Scorri il vettore con un ciclo `for`**: l'indice scorre tutti gli elementi.
5. **A ogni giro confronta l'elemento corrente con `massimo`**: se è più grande, diventa lui il nuovo `massimo`.
6. **Dopo il ciclo, stampa `massimo`** con `cout`.

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
using namespace std;

int main() {
    // vettore con i 10 numeri del testo
    int numeri[___] = { ___ };

    // all'inizio il più grande che conosci è il primo elemento
    int massimo = ___;

    // scorri tutte le posizioni del vettore
    for (int i = ___; i < ___; i++) {
        // l'elemento corrente è più grande del massimo trovato finora?
        if (___) {
            massimo = ___;
        }
    }

    cout << "Il massimo e': " << ___ << endl;
    return 0;
}
```
