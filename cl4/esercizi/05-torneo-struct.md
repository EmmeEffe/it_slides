---
title: Il torneo di calcetto, con le struct
livello: 1
---

Al torneo di calcetto della scuola le due quarte hanno giocato 10 partite ciascuna. Questi sono i loro risultati:

| squadra | vittorie | pareggi | sconfitte |
|:-------:|:--------:|:-------:|:---------:|
| 4A      | 4        | 5       | 1         |
| 4B      | 5        | 1       | 4         |

Come in campionato, una vittoria vale **3 punti**, un pareggio **1 punto** e una sconfitta **0 punti**.

Una squadra ha quindi più dati che stanno insieme: il nome, le vittorie, i pareggi e le sconfitte. Definisci una **struct `Squadra`** con quattro campi:

- `nome`, il nome della squadra;
- `vittorie`, `pareggi` e `sconfitte`, il numero di partite vinte, pareggiate e perse.

Dichiara **due variabili di tipo `Squadra`**, una per la 4A e una per la 4B, e stampa:

- per ogni squadra, quante partite ha giocato e quanti punti ha;
- quale squadra è in testa alla classifica.

*Per controllare: la 4A ha 10 partite e 17 punti, la 4B 10 partite e 16 punti: in testa c'è la 4A.*

**EXTRA**: se le due squadre hanno gli stessi punti, stampa che sono a pari punti. Per provarlo cambia i risultati della 4B in 5 vittorie, 2 pareggi e 3 sconfitte (*per controllare: 17 punti a testa*).

## Aiuto: i passaggi da seguire

1. **Definisci la struct `Squadra` prima del `main`**: una struct crea un **nuovo tipo** che raggruppa più dati. Scrivi `struct Squadra`, poi tra graffe i campi, ognuno con il suo tipo: un `string nome` e tre `int` per vittorie, pareggi e sconfitte. Ricorda il punto e virgola dopo la graffa chiusa! Per usare `string` serve anche `#include <string>`.
2. **Dichiara la variabile `quartaA` di tipo `Squadra`** e riempila un campo alla volta. Per arrivare a un campo usa il punto: `quartaA.nome = "4A";`, `quartaA.vittorie = 4;` e così via.
3. **Dichiara la variabile `quartaB`** e riempila in un colpo solo: tra graffe scrivi i valori di tutti i campi, nello stesso ordine della struct, ad esempio `quartaB = {"4B", 5, 1, 4};`.
4. **Calcola le partite giocate di ogni squadra**: sono la somma di vittorie, pareggi e sconfitte, ad esempio `quartaA.vittorie + quartaA.pareggi + quartaA.sconfitte`.
5. **Calcola i punti di ogni squadra**: 3 per ogni vittoria e 1 per ogni pareggio.
6. **Stampa partite e punti di ogni squadra**, poi **confronta i punti** con un `if` e stampa il nome della squadra in testa. Attenzione: conta chi ha più punti, non chi ha vinto più partite!

## Aiuto: codice da completare

Sostituisci ogni `___` con il codice giusto:

```cpp
#include <iostream>
#include <string>
using namespace std;

// ogni squadra ha un nome e i risultati delle sue partite
struct Squadra {
    ___ nome;
    int vittorie;
    int ___;
    int ___;
};

int main() {
    // la 4A: riempi un campo alla volta
    Squadra quartaA;
    quartaA.nome = "4A";
    quartaA.vittorie = ___;
    quartaA.___ = 5;
    ___ = 1;

    // la 4B: tutti i campi insieme, nell'ordine della struct
    Squadra quartaB;
    quartaB = {"4B", ___, ___, ___};

    // partite giocate e punti della 4A
    int partiteA = ___;
    int puntiA = ___;

    // partite giocate e punti della 4B
    int partiteB = ___;
    int puntiB = ___;

    cout << quartaA.nome << ": " << ___ << " partite, " << ___ << " punti" << endl;
    cout << ___ << ": " << ___ << " partite, " << ___ << " punti" << endl;

    // chi è in testa alla classifica?
    if (___) {
        cout << "In testa c'e' la " << ___ << endl;
    } else {
        cout << "In testa c'e' la " << ___ << endl;
    }
    return 0;
}
```
