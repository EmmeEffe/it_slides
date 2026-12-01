---
title: Quanti voti sufficienti?
livello: 2
---

Questi sono i voti di una verifica in una classe di 15 studenti:

**6.5, 4, 7, 5.5, 8, 6, 3.5, 9, 5, 6, 7.5, 4.5, 6, 8.5, 5**

Scrivi un programma in C++ che memorizzi i voti in un vettore e stampi quanti sono sufficienti (un voto è sufficiente se è almeno 6).

*Per controllare: i voti sufficienti sono 9.*

**EXTRA**: stampa anche quanti sono insufficienti e la percentuale di voti sufficienti sul totale (*per controllare: 6 insufficienti, 60%*).

## Aiuto: i passaggi da seguire

1. **Dichiara un vettore di 15 `double`** e riempilo con i voti: ci sono anche i mezzi voti, quindi gli interi non bastano.
2. **Dichiara una variabile `sufficienti` e mettila a 0**: è un contatore, ogni volta che trovi un voto sufficiente aumenta di 1.
3. **Scorri il vettore con un ciclo `for`**: l'indice scorre tutti gli elementi.
4. **A ogni giro controlla se il voto è sufficiente**: se sì, aumenta il contatore. Attenzione alla condizione: anche 6 è sufficiente!
5. **Dopo il ciclo stampa `sufficienti`** con `cout`.

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
using namespace std;

int main() {
    // vettore con i 15 voti del testo
    double voti[___] = { ___ };

    // contatore dei voti sufficienti
    int sufficienti = ___;

    for (int i = ___; i < ___; i++) {
        // il voto in posizione i è sufficiente?
        if (___) {
            ___;
        }
    }

    cout << "Voti sufficienti: " << ___ << endl;
    return 0;
}
```
