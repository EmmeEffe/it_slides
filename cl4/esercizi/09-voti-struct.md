---
title: Chi ha la sufficienza? Con le struct
livello: 3
---

Riprendiamo l'esercizio [Quanti voti sufficienti?](04-voti-sufficienti.html). I voti della verifica sono gli stessi, ma adesso sappiamo anche di chi sono:

| studente | voto |
|:---------|-----:|
| Alice    | 6.5  |
| Bruno    | 4    |
| Carla    | 7    |
| Davide   | 5.5  |
| Elena    | 8    |
| Filippo  | 6    |
| Giulia   | 3.5  |
| Hamza    | 9    |
| Irene    | 5    |
| Jacopo   | 6    |
| Luca     | 7.5  |
| Marta    | 4.5  |
| Nicolo   | 6    |
| Omar     | 8.5  |
| Paola    | 5    |

Definisci una **struct `Studente`** con due campi:

- `nome`, il nome dello studente;
- `voto`, il voto della verifica.

Memorizza la classe in **un vettore di 15 `Studente`** e stampa:

- il nome e il voto di ogni studente che ha la sufficienza (almeno 6);
- alla fine, quanti sono.

*Per controllare: i sufficienti sono 9, cioè Alice, Carla, Elena, Filippo, Hamza, Jacopo, Luca, Nicolo e Omar.*

**EXTRA**: stampa anche l'elenco di chi deve recuperare, quanti sono e la percentuale di sufficienze sul totale (*per controllare: 6 da recuperare, 60%*).

## Aiuto: i passaggi da seguire

1. **Definisci la struct `Studente` prima del `main`**, con un campo `string nome` e un campo `double voto`: ci sono anche i mezzi voti, quindi gli interi non bastano. Ricorda il punto e virgola dopo la graffa chiusa!
2. **Dichiara un vettore di 15 `Studente`**, poi riempilo un elemento alla volta, ad esempio `classe[0] = {"Alice", 6.5};`.
3. **Dichiara un contatore `sufficienti` e mettilo a 0**, come nell'esercizio 4.
4. **Scorri il vettore con un ciclo `for`** e controlla il voto dello studente `i`: `classe[i].voto`. Attenzione alla condizione: anche 6 è sufficiente!
5. **Se il voto è sufficiente fai due cose**: stampa nome e voto dello studente e aumenta il contatore. Servono le graffe dopo l'`if`, perché le istruzioni sono due.
6. **Dopo il ciclo stampa `sufficienti`**.

## Aiuto: rivedi la soluzione dell'esercizio 4

Ecco la soluzione completa dell'esercizio 4 (senza la parte EXTRA). Il conteggio è lo stesso: con la struct, dentro l'`if` sai anche **di chi** è il voto, quindi puoi stamparne il nome.

```cpp
#include <iostream>
using namespace std;

int main() {
    // vettore con i 15 voti del testo
    double voti[15] = { 6.5, 4, 7, 5.5, 8, 6, 3.5, 9, 5, 6, 7.5, 4.5, 6, 8.5, 5 };

    // contatore dei voti sufficienti
    int sufficienti = 0;

    for (int i = 0; i < 15; i++) {
        if (voti[i] >= 6) {
            sufficienti++;
        }
    }

    cout << "Voti sufficienti: " << sufficienti << endl;
    return 0;
}
```

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
#include <string>
using namespace std;

// ogni studente ha un nome e un voto
struct Studente {
    ___ nome;
    ___ voto;
};

int main() {
    // un vettore di studenti: ogni elemento contiene nome e voto
    Studente classe[___];

    // riempi il vettore uno studente alla volta
    classe[0] = {"Alice", 6.5};
    classe[1] = {"Bruno", ___};
    classe[2] = ___;
    classe[3] = ___;
    classe[4] = ___;
    classe[5] = ___;
    classe[6] = ___;
    classe[7] = ___;
    classe[8] = ___;
    classe[9] = ___;
    classe[10] = ___;
    classe[11] = ___;
    classe[12] = ___;
    classe[13] = ___;
    classe[14] = ___;

    // contatore degli studenti sufficienti
    int sufficienti = ___;

    cout << "Studenti sufficienti:" << endl;
    for (int i = ___; i < ___; i++) {
        // lo studente in posizione i ha la sufficienza?
        if (___) {
            cout << ___ << " (" << ___ << ")" << endl;
            ___;
        }
    }

    cout << "In tutto sono " << ___ << endl;
    return 0;
}
```
