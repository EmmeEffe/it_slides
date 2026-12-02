---
title: Il tempo sul telefono, con le struct
livello: 2
---

Riprendiamo l'esercizio [Somma degli elementi di un vettore](01-somma-vettore.html). I numeri sono gli stessi, ma adesso hanno un significato. Il telefono tiene il conto di quanti minuti passi su ogni app, e questo è il riepilogo di ieri:

| app         | minuti |
|:------------|-------:|
| calcolatrice | 1     |
| meteo       | 4      |
| sveglia     | 2      |
| mappe       | 7      |
| fotocamera  | 3      |
| email       | 9      |
| musica      | 10     |
| TikTok      | 73     |
| WhatsApp    | 11     |
| YouTube     | 62     |

Ogni app ha quindi **due dati che stanno insieme**: il nome e i minuti di utilizzo. Definisci una **struct `App`** con due campi:

- `nome`, il nome dell'app;
- `minuti`, i minuti passati su quell'app.

Memorizza le app in **un vettore di 10 `App`** e stampa il tempo totale passato sul telefono, in minuti.

*Per controllare: se il programma è giusto, il totale è 182 minuti.*

**EXTRA**: stampa il totale anche in ore e minuti. Ti servono la divisione intera `/` e il resto `%` (*per controllare: 3 ore e 2 minuti*).

## Aiuto: i passaggi da seguire

1. **Definisci la struct `App` prima del `main`**: una struct crea un **nuovo tipo** che raggruppa più dati. Scrivi `struct App`, poi tra graffe i campi, ognuno con il suo tipo: un `string nome` e un `int minuti`. Ricorda il punto e virgola dopo la graffa chiusa! Per usare `string` serve anche `#include <string>`.
2. **Dichiara un vettore di 10 `App`**, ad esempio `App telefono[10];`: si scrive come un vettore di `int`, ma il tipo è quello che hai appena creato.
3. **Riempi il vettore un'app alla volta**: a ogni posizione assegna nome e minuti tra graffe, nello stesso ordine dei campi della struct, ad esempio `telefono[0] = {"calcolatrice", 1};`.
4. **Dichiara una variabile `somma` e mettila a 0**, come nell'esercizio 1.
5. **Scorri il vettore con un ciclo `for`** e a ogni giro aggiungi a `somma` i minuti dell'app in posizione `i`. Per leggere un campo usa il punto: `telefono[i].minuti`.
6. **Dopo il ciclo, stampa `somma`** con `cout`.

## Aiuto: rivedi la soluzione dell'esercizio 1

Ecco la soluzione completa dell'esercizio 1. Il ciclo resta uguale: cambia solo da dove prendi il numero da sommare. Prova a capire che cosa prende il posto di `numeri[i]`.

```cpp
#include <iostream>
using namespace std;

int main() {
    // vettore con i 10 numeri del testo
    int numeri[10] = { 1, 4, 2, 7, 3, 9, 10, 73, 11, 62 };

    // la somma parte da 0
    int somma = 0;

    for (int i = 0; i < 10; i++) {
        somma = somma + numeri[i];
    }

    cout << "La somma e': " << somma << endl;
    return 0;
}
```

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
#include <string>
using namespace std;

// ogni app ha un nome e i minuti di utilizzo
struct App {
    ___ nome;
    ___ minuti;
};

int main() {
    // un vettore di app: ogni elemento contiene nome e minuti
    App telefono[___];

    // riempi il vettore un'app alla volta
    telefono[0] = {"calcolatrice", 1};
    telefono[1] = {"meteo", ___};
    telefono[2] = ___;
    telefono[3] = ___;
    telefono[4] = ___;
    telefono[5] = ___;
    telefono[6] = ___;
    telefono[7] = ___;
    telefono[8] = ___;
    telefono[9] = ___;

    // qui accumuli i minuti: da quale valore deve partire?
    int somma = ___;

    for (int i = ___; i < ___; i++) {
        // aggiungi i minuti dell'app in posizione i
        somma = ___;
    }

    cout << "Tempo totale: " << ___ << " minuti" << endl;
    return 0;
}
```
