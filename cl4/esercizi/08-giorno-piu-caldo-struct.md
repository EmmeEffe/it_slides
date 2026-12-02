---
title: Il giorno più caldo, con le struct
livello: 3
---

Riprendiamo l'esercizio [Il giorno più caldo della settimana](03-giorno-piu-caldo.html). Le temperature massime di una settimana di gennaio sono le stesse:

| lunedì | martedì | mercoledì | giovedì | venerdì | sabato | domenica |
|:------:|:-------:|:---------:|:-------:|:-------:|:------:|:--------:|
| -4.5   | -2.0    | -6.5      | -1.5    | -3.0    | -7.0   | -2.5     |

Questa volta, invece di usare due vettori separati (uno per le temperature e uno per i nomi), definisci una **struct `Giorno`** con due campi:

- `nome`, il nome del giorno;
- `temperatura`, la temperatura massima registrata.

Memorizza la settimana in **un unico vettore di 7 `Giorno`** e stampa, come prima:

- la temperatura più alta della settimana;
- la sua posizione (indice) nel vettore;
- il nome del giorno in cui è stata registrata.

*Per controllare: la temperatura più alta è -1.5 gradi, in posizione 3, cioè giovedì.*

## Aiuto: i passaggi da seguire

1. **Definisci la struct `Giorno` prima del `main`**, con un campo `string nome` e un campo `double temperatura`. Ricorda il punto e virgola dopo la graffa chiusa!
2. **Dichiara un vettore di 7 `Giorno`**, poi riempilo un elemento alla volta: assegna a ogni posizione nome e temperatura tra graffe, ad esempio `settimana[0] = {"lunedi", -4.5};`.
3. **Ti basta ricordare la posizione del giorno più caldo**: dichiara `posizione` e mettila a 0. Il giorno più caldo trovato finora è quindi `settimana[posizione]`, e da lì ricavi sia il nome sia la temperatura.
4. **Scorri il vettore con un ciclo `for`** e confronta la temperatura del giorno `i` con quella del giorno in `posizione`. Per leggere un campo usa il punto: `settimana[i].temperatura`.
5. **Se il giorno `i` è più caldo, aggiorna `posizione`**.
6. **Dopo il ciclo stampa** temperatura, posizione e nome del giorno in `posizione`.

## Aiuto: rivedi la soluzione dell'esercizio 3

Ecco la soluzione completa dell'esercizio 3, con due vettori separati. La logica del ciclo è la stessa: cambia solo il modo in cui sono organizzati i dati. Prova a capire quali righe diventano più semplici con la struct.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    // temperature e giorni: stessa posizione = stesso giorno
    double temperature[7] = { -4.5, -2.0, -6.5, -1.5, -3.0, -7.0, -2.5 };
    string giorni[7] = { "lunedi", "martedi", "mercoledi", "giovedi",
                         "venerdi", "sabato", "domenica" };

    // all'inizio il più caldo che conosci è il primo giorno
    double massimo = temperature[0];
    int posizione = 0;

    for (int i = 0; i < 7; i++) {
        if (temperature[i] > massimo) {
            // giorno più caldo: ricorda temperatura e posizione
            massimo = temperature[i];
            posizione = i;
        }
    }

    cout << "Temperatura piu' alta: " << massimo << " gradi" << endl;
    cout << "Posizione nel vettore: " << posizione << endl;
    cout << "Giorno: " << giorni[posizione] << endl;
    return 0;
}
```

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
#include <string>
using namespace std;

// ogni giorno ha un nome e una temperatura
struct Giorno {
    ___ nome;
    ___ temperatura;
};

int main() {
    // un solo vettore: ogni elemento contiene nome e temperatura
    Giorno settimana[___];

    // riempi il vettore un giorno alla volta
    settimana[0] = {"lunedi", -4.5};
    settimana[1] = {"martedi", ___};
    settimana[2] = ___;
    settimana[3] = ___;
    settimana[4] = ___;
    settimana[5] = ___;
    settimana[6] = ___;

    // posizione del giorno più caldo trovato finora
    int posizione = ___;

    for (int i = ___; i < ___; i++) {
        // il giorno i è più caldo del giorno in posizione?
        if (___ > ___) {
            posizione = ___;
        }
    }

    cout << "Temperatura piu' alta: " << ___ << " gradi" << endl;
    cout << "Posizione nel vettore: " << ___ << endl;
    cout << "Giorno: " << ___ << endl;
    return 0;
}
```
