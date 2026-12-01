---
title: Il giorno più caldo della settimana
livello: 2
---

Una stazione meteo in montagna ha registrato la temperatura massima di ogni giorno di una settimana di gennaio, da lunedì a domenica:

| lunedì | martedì | mercoledì | giovedì | venerdì | sabato | domenica |
|:------:|:-------:|:---------:|:-------:|:-------:|:------:|:--------:|
| -4.5   | -2.0    | -6.5      | -1.5    | -3.0    | -7.0   | -2.5     |

Scrivi un programma in C++ che memorizzi le temperature in un vettore e stampi:

- la temperatura più alta della settimana;
- la sua posizione (indice) nel vettore;
- il nome del giorno in cui è stata registrata.

*Per controllare: la temperatura più alta è -1.5 gradi, in posizione 3, cioè giovedì.*

## Aiuto: i passaggi da seguire

1. **Dichiara un vettore di 7 `double`** con le temperature e **un vettore di 7 `string`** con i nomi dei giorni, nello stesso ordine: il giorno in posizione `i` corrisponde alla temperatura in posizione `i`.
2. **Ti servono due variabili**: `massimo`, per la temperatura più alta, e `posizione`, per il suo indice.
3. **Falle partire dal primo elemento**: `massimo` vale la prima temperatura e `posizione` vale 0. Attenzione: non partire da `massimo = 0`, perché qui tutte le temperature sono sotto zero e nessuna sarebbe mai più grande!
4. **Scorri il vettore con un ciclo `for`** e confronta ogni temperatura con `massimo`.
5. **Quando trovi una temperatura più alta, aggiorna tutte e due le variabili**: il nuovo massimo e l'indice in cui l'hai trovato.
6. **Dopo il ciclo stampa** il massimo, la posizione e il nome del giorno, che trovi nel vettore dei giorni proprio in quella posizione.

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    // temperature e giorni: stessa posizione = stesso giorno
    double temperature[7] = { ___ };
    string giorni[7] = { "lunedi", "martedi", "mercoledi", "giovedi",
                         "venerdi", "sabato", "domenica" };

    // all'inizio il più caldo che conosci è il primo giorno
    double massimo = ___;
    int posizione = ___;

    for (int i = ___; i < ___; i++) {
        if (___) {
            // giorno più caldo: ricorda temperatura e posizione
            massimo = ___;
            posizione = ___;
        }
    }

    cout << "Temperatura piu' alta: " << ___ << " gradi" << endl;
    cout << "Posizione nel vettore: " << ___ << endl;
    cout << "Giorno: " << ___ << endl;
    return 0;
}
```
