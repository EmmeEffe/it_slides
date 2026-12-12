---
theme: default
routerMode: hash
title: "Ripasso: scrivere una classe"
transition: slide-left
mdc: true
---

# Scrivere una classe

Come un problema delle elementari: dati, richiesta, risoluzione, risposta

<!--
Ripasso sulle classi. L'idea: scrivere una classe vuol dire risolvere una serie di problemi, sempre nello stesso ordine, come facevamo con i problemi delle elementari.
-->

---

# Ti ricordi i problemi delle elementari?

<div class="quaderno text-2xl leading-loose mt-8">
Un rettangolo ha <span :class="{ 'sott-dati': $clicks >= 1 }">la base di 5 cm</span> e <span :class="{ 'sott-dati': $clicks >= 1 }">l'altezza di 3 cm</span>.
<span :class="{ 'sott-richiesta': $clicks >= 2 }">Calcola l'area</span> e <span :class="{ 'sott-richiesta': $clicks >= 2 }">il perimetro</span> del rettangolo
e <span :class="{ 'sott-richiesta': $clicks >= 2 }">stabilisci se è un quadrato</span>.
</div>

<div class="grid grid-cols-2 gap-8 mt-10">

<div v-click="1" class="border-2 border-blue-500 rounded-lg p-4">
  <div class="text-xs uppercase opacity-60">Sottolineato in blu</div>
  <div class="text-xl font-bold">I dati</div>
  <div class="text-sm">quello che si <b>sa</b></div>
</div>

<div v-click="2" class="border-2 border-orange-500 rounded-lg p-4">
  <div class="text-xs uppercase opacity-60">Sottolineato in arancione</div>
  <div class="text-xl font-bold">La richiesta</div>
  <div class="text-sm">quello che si vuole <b>sapere</b></div>
</div>

</div>

<!--
Chiedere alla classe come si svolgeva un problema alle elementari, prima di mostrare le sottolineature.
[click] Prima si sottolineavano i dati...
[click] ...poi, con un altro colore, la richiesta.
-->

---

# Lo svolgimento sul quaderno

<div class="quaderno grid grid-cols-2 gap-x-10 gap-y-5 mt-4 text-base">

<div v-click="1">
  <div class="text-sm font-bold uppercase text-blue-600">Dati</div>
  <div class="font-mono">b = 5 cm</div>
  <div class="font-mono">h = 3 cm</div>
</div>

<div v-click="2">
  <div class="text-sm font-bold uppercase text-orange-600">Richiesta</div>
  <div class="font-mono">A = ?</div>
  <div class="font-mono">P = ?</div>
  <div class="font-mono">è un quadrato?</div>
</div>

<div v-click="3">
  <div class="text-sm font-bold uppercase text-green-600">Risoluzione</div>
  <div class="font-mono">A = b × h = 5 × 3 = 15 cm²</div>
  <div class="font-mono">P = 2 × (b + h) = 2 × (5 + 3) = 16 cm</div>
  <div class="font-mono">b ≠ h → non è un quadrato</div>
</div>

<div v-click="4">
  <div class="text-sm font-bold uppercase text-purple-600">Risposta</div>
  <div>L'area del rettangolo è 15 cm², il perimetro è 16 cm.</div>
  <div>Il rettangolo non è un quadrato.</div>
</div>

</div>

<div v-click="5" class="mt-8 text-center text-xl">

Scrivere una classe è **lo stesso lavoro**: cambia solo dove va a finire ogni parte

</div>

<!--
[click] I dati, con il loro nome e l'unità di misura.
[click] La richiesta: le incognite, con il punto di domanda.
[click] La risoluzione: le formule e i calcoli.
[click] La risposta: una frase completa. La maestra non accettava "15" e basta!
[click] Le quattro parti ci servono come scaletta per scrivere una classe.
-->

---

# Dal quaderno alla classe

<div class="grid grid-cols-[auto_1fr_1fr] gap-x-6 gap-y-3 mt-6 items-center">

<div class="text-xs uppercase opacity-60">Sul quaderno</div>
<div class="text-xs uppercase opacity-60">Nella classe</div>
<div class="text-xs uppercase opacity-60">Vista da fuori</div>

<div v-click="1" class="border-2 border-blue-500 rounded-lg px-4 py-2 font-bold">Dati</div>
<div v-click="1">gli <b>attributi</b> <code>private</code> e i <b>setter</b> per farli entrare</div>
<div v-click="1">ciò che <b>entra</b> nella scatola</div>

<div v-click="2" class="border-2 border-orange-500 rounded-lg px-4 py-2 font-bold">Richiesta</div>
<div v-click="2">i <b>metodi</b> <code>public</code>: uno per ogni domanda</div>
<div v-click="2">i <b>pulsanti</b> della scatola</div>

<div v-click="3" class="border-2 border-green-500 rounded-lg px-4 py-2 font-bold">Risoluzione</div>
<div v-click="3">il <b>corpo</b> dei metodi: le formule</div>
<div v-click="3">ciò che succede <b>dentro</b>, nascosto</div>

<div v-click="4" class="border-2 border-purple-500 rounded-lg px-4 py-2 font-bold">Risposta</div>
<div v-click="4">il <code>main</code>, che chiama i metodi e stampa</div>
<div v-click="4">il risultato che <b>esce</b></div>

</div>

<!--
Ogni parte del problema ha un posto preciso nel programma.
[click] I dati diventano attributi, e i setter sono il modo per farli entrare.
[click] Ogni richiesta diventa un metodo public.
[click] La risoluzione è scritta dentro i metodi.
[click] La risposta la dà il main.
La terza colonna anticipa la prossima slide: la classe vista da fuori è una scatola nera.
-->

---

# Vista da fuori: una scatola nera

<div class="grid grid-cols-[1fr_auto_1.6fr_auto_1fr] items-center gap-3 mt-8 text-center">

<div v-click="1" class="border-2 border-blue-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Dati</div>
  <div class="font-mono text-sm">setBase(5)</div>
  <div class="font-mono text-sm">setAltezza(3)</div>
</div>
<div v-click="1" class="text-3xl text-blue-500">→</div>

<div class="border-4 border-gray-500 rounded-xl p-3 bg-gray-500/10">
  <div class="text-xs uppercase opacity-60 mb-2">Oggetto <span class="normal-case font-mono">r</span></div>
  <div v-click="2" class="mb-3">
    <div class="flex justify-center flex-wrap gap-2">
      <span class="font-mono text-xs border-2 border-orange-500 rounded px-2 py-1">calcolaArea()</span>
      <span class="font-mono text-xs border-2 border-orange-500 rounded px-2 py-1">calcolaPerimetro()</span>
      <span class="font-mono text-xs border-2 border-orange-500 rounded px-2 py-1">isQuadrato()</span>
    </div>
    <div class="text-xs text-orange-500 mt-1">Richiesta: i pulsanti</div>
  </div>
  <div v-click="3" class="border-2 border-dashed border-green-500 rounded-lg p-2">
    <div class="text-xs text-green-500">🔒 Risoluzione: dentro, nascosta</div>
    <div class="font-mono text-sm">base · altezza</div>
    <div class="font-mono text-xs opacity-70">base * altezza · 2 * (base + altezza)</div>
  </div>
</div>

<div v-click="4" class="text-3xl text-purple-500">→</div>
<div v-click="4" class="border-2 border-purple-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Risposta</div>
  <div class="text-sm">L'area del rettangolo è 15 cm²</div>
</div>

</div>

<div v-click="5" class="mt-10 text-center text-lg">

Chi **usa** la classe vede solo i pulsanti: mette dentro i dati, preme, legge il risultato.<br>
Chi la **scrive** deve risolvere una serie di problemi, una parte alla volta.

</div>

<!--
[click] I dati entrano attraverso i setter.
[click] I pulsanti sono i metodi public: ognuno risponde a una richiesta.
[click] Dentro, chiusi, ci sono gli attributi e i calcoli: da fuori non si vedono.
[click] Il main legge il risultato e scrive la risposta.
[click] Il main usa la scatola senza sapere come è fatta dentro. Noi oggi facciamo l'altro lavoro: costruire la scatola. Lo facciamo seguendo le quattro parti, una per una.
-->

---
layout: section
---

# Dati

<div class="text-left inline-block mt-6 text-lg">

1. Quali dati servono?
2. Chi può toccarli?
3. Come entrano?
4. Sono validi?

</div>

---

# Quali dati servono?

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

<div class="quaderno text-sm mb-4">
Un rettangolo ha <span class="sott-dati">la base di 5 cm</span> e <span class="sott-dati">l'altezza di 3 cm</span>. ...
</div>

````md magic-move {at:1}
```cpp
class Rettangolo{
};
```

```cpp
class Rettangolo{
    double base;
    double altezza;
};
```
````

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="border-l-4 border-blue-500 pl-4">

Ogni dato sottolineato diventa un **attributo**

</div>

<div v-click="2" class="border-l-4 border-blue-500 pl-4">

Per ognuno scegliamo il **tipo**: i centimetri possono avere la virgola, quindi `double` (va bene anche `float`)

</div>

<div v-click="3" class="p-3 rounded-lg bg-yellow-500/15 border-2 border-yellow-500">

Nella classe vanno i **nomi** dei dati, non i **valori**: 5 e 3 non compaiono! La classe descrive **tutti** i rettangoli, i valori li sceglierà il `main` per ogni oggetto

</div>

</div>
</div>

<!--
[click] Base e altezza diventano attributi.
[click] Il tipo si sceglie guardando i dati: misure con la virgola → double (o float, vanno bene entrambi).
[click] Errore frequente: scrivere double base = 5; nella classe. La classe è lo stampo, non un rettangolo in particolare.
-->

---

# Chi può toccare i dati?

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

````md magic-move {at:2}
```cpp
class Rettangolo{
    double base;
    double altezza;
};
```

```cpp
class Rettangolo{
private:
    double base;
    double altezza;
};
```
````

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="p-3 rounded-lg border-2 border-gray-400">
<div class="text-xs uppercase opacity-60">Se fossero <code>public</code></div>

Dal `main` chiunque potrebbe scrivere `r.base = -5;` e il programma compila: un rettangolo con la base di −5 cm 😱

</div>

<div v-click="2" class="p-3 rounded-lg border-2 border-blue-500">
<div class="text-xs uppercase opacity-60">Con <code>private</code></div>

Solo i metodi della classe possono toccarli. Dal `main`:

<div class="font-mono text-xs text-red-500 mt-1">error: 'double Rettangolo::base' is private within this context</div>

</div>

<div v-click="3" class="text-center text-lg">

La scatola è chiusa 🔒<br>Ma adesso... come entrano i dati?

</div>

</div>
</div>

<!--
[click] Lo abbiamo visto nella lezione sulle classi: con i dati public nessuno controlla cosa ci finisce dentro.
[click] Gli attributi sono private: si usano solo dentro la classe.
[click] Così però abbiamo chiuso fuori anche il main, che i dati li deve pur dare: è il problema successivo.
-->

---

# Come entrano i dati?

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

````md magic-move {at:1}
```cpp
class Rettangolo{
private:
    double base;
    double altezza;
};
```

```cpp {all|6-8|9-11}
class Rettangolo{
private:
    double base;
    double altezza;
public:
    void setBase(double val_base){
        base = val_base;
    }
    void setAltezza(double val_altezza){
        altezza = val_altezza;
    }
};
```
````

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="border-l-4 border-blue-500 pl-4">

Un **setter** per ogni dato: è la **porta d'ingresso** della scatola. È `public`, perché il `main` lo deve poter usare

</div>

<div v-click="2" class="border-l-4 border-blue-500 pl-4">

Dal `main`:

```cpp
cin >> b;
r.setBase(b);
```

</div>

<div v-click="4" class="p-3 rounded-lg bg-yellow-500/15 border-2 border-yellow-500 text-sm">

Il parametro ha un nome **diverso** dall'attributo: `val_base`. Con `base = base;` il dato non entrerebbe mai (ricordate `a = a;` nella Parabola?)

</div>

</div>
</div>

<!--
[click] Aggiungiamo un metodo public per ogni dato.
[click] setBase riceve il valore dal main e lo copia nell'attributo.
[click] Stessa cosa per l'altezza.
[click] La regola dei nomi diversi, già vista nel ripasso.
-->

---

# I dati sono validi?

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

````md magic-move {at:2}
```cpp
void setBase(double val_base){
    base = val_base;
}
```

```cpp {all|2-3|4-7}
void setBase(double val_base){
    if(val_base > 0){
        base = val_base;
    }else{
        base = 1;
        cout << "Hai inserito una base negativa" << endl;
    }
}
```
````

<div v-click="2" class="text-sm opacity-70 mt-2">

`setAltezza` è uguale, con `altezza` al posto di `base`

</div>

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="border-l-4 border-gray-400 pl-4">

Alle elementari i dati erano **sempre giusti**: nessuno ti dava una base di −5 cm. Qui invece li scrive l'**utente**, e può scrivere qualsiasi cosa

</div>

<div v-click="3" class="border-l-4 border-blue-500 pl-4">

Se il valore va bene, entra nell'attributo

</div>

<div v-click="4" class="border-l-4 border-blue-500 pl-4">

Altrimenti decide la **classe**: un valore di **default** e un avviso

</div>

<div v-click="5" class="p-3 rounded-lg bg-green-500/15 border-2 border-green-500 text-sm">

Il controllo sta **nella porta d'ingresso**: si scrive una volta sola e vale per **tutti** gli oggetti. Nessun dato sbagliato può entrare nella scatola

</div>

</div>
</div>

<!--
[click] Differenza importante con le elementari: lì i dati li sceglieva la maestra, qui l'utente.
[click] Aggiungiamo il controllo nel setter.
[click] Valore valido: lo salviamo.
[click] Valore non valido: mettiamo 1 e avvisiamo.
[click] Siccome l'unica porta è il setter, il controllo non si può aggirare.
-->

---

# Il pannello, finora

<Mappa attiva="dati" />

<div class="grid grid-cols-[3fr_2fr] gap-8 mt-6 items-center">

<Scatola :pulsanti="['setBase()', 'setAltezza()']" :dentro="['base', 'altezza']" />

<div class="flex flex-col gap-4">

<div class="border-l-4 border-blue-500 pl-4">

Dal `main` si possono **mettere dentro** i dati, e solo passando dai setter

</div>

<div v-click class="border-l-4 border-orange-500 pl-4">

Però non si può ancora **chiedere** niente: nessun pulsante risponde. Tocca alla **richiesta**

</div>

</div>
</div>

<!--
Riepilogo della parte Dati: cosa vede il main dall'esterno.
[click] Una scatola che accetta dati ma non risponde a niente non serve: passiamo alla richiesta.
-->

---
layout: section
---

# Richiesta

<div class="text-left inline-block mt-6 text-lg">

1. Cosa chiede il testo?
2. Cosa deve uscire?
3. Serve rileggere un dato?

</div>

---

# Cosa chiede il testo?

<Mappa attiva="richiesta" />

<div class="quaderno text-lg mt-2">
... <span class="sott-richiesta">Calcola l'area</span> e <span class="sott-richiesta">il perimetro</span> del rettangolo e <span class="sott-richiesta">stabilisci se è un quadrato</span>.
</div>

<div class="grid grid-cols-[1fr_auto_1fr] gap-x-6 gap-y-3 mt-6 items-center text-lg">

<div v-click="1">"Calcola l'area"</div>
<div v-click="1" class="text-orange-500">→</div>
<div v-click="1" class="font-mono border-2 border-orange-500 rounded px-3 py-1">calcolaArea()</div>

<div v-click="2">"Calcola il perimetro"</div>
<div v-click="2" class="text-orange-500">→</div>
<div v-click="2" class="font-mono border-2 border-orange-500 rounded px-3 py-1">calcolaPerimetro()</div>

<div v-click="3">"Stabilisci se è un quadrato"</div>
<div v-click="3" class="text-orange-500">→</div>
<div v-click="3" class="font-mono border-2 border-orange-500 rounded px-3 py-1">isQuadrato()</div>

</div>

<div class="mt-8">
<v-clicks :at="4">

- Ogni richiesta diventa un **metodo `public`**: è un pulsante, il `main` lo deve poter premere
- I nomi: `calcola...` per un risultato, `is...` ("è...?") per una domanda **sì/no**, come `isPropria` in `frazioni.cpp`

</v-clicks>
</div>

<!--
[click] [click] [click] Una richiesta, un metodo. Far proporre i nomi agli studenti.
[click] Sono public: sono proprio i pulsanti della scatola.
[click] Convenzione sui nomi: chi legge il nome deve capire cosa fa il metodo.
-->

---

# Cosa deve uscire?

<Mappa attiva="richiesta" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

```cpp {all|7|7,10|13} {at:1}
class Rettangolo{
private:
    double base;
    double altezza;
public:
    // setBase e setAltezza come prima
    double calcolaArea(){
        // la risoluzione: dopo!
    }
    double calcolaPerimetro(){
        // la risoluzione: dopo!
    }
    bool isQuadrato(){
        // la risoluzione: dopo!
    }
};
```

</div>
<div class="flex flex-col gap-4">

<div v-click="1">

La prima riga del metodo è l'**etichetta del pulsante**:

<div class="font-mono text-2xl text-center my-3">
  <span class="text-orange-500">double</span> calcolaArea<span class="text-blue-500">()</span>
</div>

</div>

<div v-click="2" class="border-l-4 border-orange-500 pl-4">

**Cosa esce**: il tipo restituito. Sul quaderno, "A = ?" era un numero con la virgola, quindi `double`

</div>

<div v-click="2" class="border-l-4 border-blue-500 pl-4">

**Cosa entra**: niente, le parentesi sono vuote! `base` e `altezza` sono **già dentro** la scatola

</div>

<div v-click="3" class="border-l-4 border-orange-500 pl-4">

Alla domanda "è un quadrato?" si risponde **sì o no**: esce un `bool`, cioè `true` o `false`

</div>

</div>
</div>

<!--
Per ora scriviamo solo lo "scheletro": le etichette dei pulsanti, senza i calcoli.
[click] La firma dice tutto a chi usa la scatola.
[click] Tipo restituito = cosa esce. Parametri = cosa entra: qui niente, perché i dati li abbiamo già messi dentro con i setter.
[click] Per le domande sì/no il tipo giusto è bool.
-->

---

# Serve rileggere un dato?

<Mappa attiva="richiesta" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

```cpp {all|6-11} {at:2}
class Rettangolo{
private:
    double base;
    double altezza;
public:
    double getBase(){
        return base;
    }
    double getAltezza(){
        return altezza;
    }
    // ... il resto come prima
};
```

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="p-3 rounded-lg border-2 border-gray-400 text-sm">

L'utente scrive −5. Il `main` ha `b = -5`, ma il setter ha messo nella base **1**. Chi sa quanto vale **davvero** la base? Solo la scatola

</div>

<div v-click="2" class="border-l-4 border-orange-500 pl-4">

Un **getter** risponde alla domanda "quanto vale la base?". Non entra niente, esce il valore dell'attributo

</div>

<div v-click="3" class="border-l-4 border-orange-500 pl-4">

Dal `main`:

```cpp
cout << r.base;        // ❌ private
cout << r.getBase();   // ✅
```

</div>

</div>
</div>

<!--
[click] Esempio concreto: dopo setBase(-5) la variabile b del main e l'attributo base sono diversi.
[click] Il getter è anch'esso una richiesta, la più semplice: restituisce un dato.
[click] Si legge solo con il getter, mai direttamente.
-->

---

# Il pannello, finora

<Mappa attiva="richiesta" />

<div class="grid grid-cols-[3fr_2fr] gap-8 mt-6 items-center">

<Scatola
  :pulsanti="['setBase()', 'setAltezza()', 'getBase()', 'getAltezza()', 'calcolaArea()', 'calcolaPerimetro()', 'isQuadrato()']"
  :nuovi="['getBase()', 'getAltezza()', 'calcolaArea()', 'calcolaPerimetro()', 'isQuadrato()']"
  :dentro="['base', 'altezza']"
/>

<div class="flex flex-col gap-4">

<div class="border-l-4 border-blue-500 pl-4">

I pulsanti **blu** mettono dentro i dati

</div>

<div class="border-l-4 border-orange-500 pl-4">

I pulsanti **arancioni** rispondono alle richieste

</div>

<div v-click class="border-l-4 border-green-500 pl-4">

I pulsanti ci sono tutti, ma quelli delle richieste... non sanno ancora **come** rispondere. Tocca alla **risoluzione**

</div>

</div>
</div>

<!--
I pulsanti nuovi sono evidenziati.
[click] Abbiamo deciso COSA chiedere; manca il COME.
-->

---
layout: section
---

# Risoluzione

<div class="text-left inline-block mt-6 text-lg">

1. Come si calcola?
2. Come si risponde sì o no?
3. Chi vede i calcoli?

</div>

---

# Come si calcola?

<Mappa attiva="risoluzione" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

<div class="quaderno font-mono text-sm mb-4">
A = b × h<br>
P = 2 × (b + h)
</div>

````md magic-move {at:1}
```cpp
double calcolaArea(){
    // la risoluzione: dopo!
}
double calcolaPerimetro(){
    // la risoluzione: dopo!
}
```

```cpp
double calcolaArea(){
    return base * altezza;
}
double calcolaPerimetro(){
    return 2 * (base + altezza);
}
```
````

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="border-l-4 border-green-500 pl-4">

La formula del quaderno diventa il `return`: il risultato **esce** dalla scatola

</div>

<div v-click="2" class="border-l-4 border-green-500 pl-4">

Usa **direttamente** gli attributi: niente parametri, niente `cin`. I dati sono già dentro

</div>

<div v-click="3" class="p-3 rounded-lg bg-yellow-500/15 border-2 border-yellow-500 text-sm">

E niente `cout`! Il metodo **restituisce** il risultato, la risposta la scrive il `main`. Come sul quaderno: la risoluzione e la risposta sono due parti diverse

</div>

</div>
</div>

<!--
[click] Dalla formula al codice: b e h diventano gli attributi base e altezza.
[click] Il metodo lavora sui dati che stanno già nell'oggetto.
[click] Errore frequente: un metodo void che stampa il risultato. Così il main non può usarlo per nient'altro: non può salvarlo in una variabile, né usarlo in un calcolo.
-->

---

# Come si risponde sì o no?

<Mappa attiva="risoluzione" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

<div class="quaderno font-mono text-sm mb-4">
b ≠ h → non è un quadrato
</div>

````md magic-move {at:1}
```cpp
bool isQuadrato(){
    // la risoluzione: dopo!
}
```

```cpp {all|2|3|5}
bool isQuadrato(){
    if(base == altezza){
        return true;
    }else{
        return false;
    }
}
```
````

</div>
<div class="flex flex-col gap-4">

<div v-click="2" class="border-l-4 border-green-500 pl-4">

La domanda diventa una **condizione**. Per confrontare servono **due** uguali: `==`

</div>

<div v-click="3" class="border-l-4 border-green-500 pl-4">

Se la condizione è vera, la risposta è **sì**: `return true;`

</div>

<div v-click="4" class="border-l-4 border-green-500 pl-4">

Altrimenti **no**: `return false;`

</div>

<div v-click="5" class="p-3 rounded-lg border-2 border-gray-400 text-sm">

💡 Si può scrivere anche in una riga sola: `return base == altezza;`<br>Il confronto vale già `true` o `false`

</div>

</div>
</div>

<!--
[click] Lo scheletro diventa un if.
[click] La condizione: base uguale ad altezza.
[click] Sì.
[click] No.
[click] La versione corta è facoltativa: la versione con l'if va benissimo.
-->

---

# Chi vede i calcoli?

<Mappa attiva="risoluzione" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

<div class="text-xs uppercase opacity-60 mb-1">Nella classe</div>

````md magic-move {at:1}
```cpp
double calcolaPerimetro(){
    return 2 * (base + altezza);
}
```

```cpp
double calcolaPerimetro(){
    return base + base + altezza + altezza;
}
```
````

<div class="text-xs uppercase opacity-60 mb-1 mt-4">Nel <code>main</code></div>

```cpp
cout << "Il perimetro del rettangolo è "
     << r.calcolaPerimetro() << " cm" << endl;
```

<div v-click="1" class="text-sm text-green-500 mt-1">

Il `main` non cambia di una virgola

</div>

</div>
<div class="flex flex-col gap-4">

<Scatola
  :pulsanti="['setBase()', 'setAltezza()', 'getBase()', 'getAltezza()', 'calcolaArea()', 'calcolaPerimetro()', 'isQuadrato()']"
  :dentro="['base', 'altezza', 'i calcoli']"
/>

<div v-click="2" class="border-l-4 border-green-500 pl-4">

Il pannello è **identico** a prima: da fuori la risoluzione **non si vede**

</div>

<div v-click="3" class="border-l-4 border-green-500 pl-4">

Chi usa la scatola sa **cosa** chiedere, non **come** viene calcolato. E chi la scrive può cambiare i calcoli senza disturbare nessuno

</div>

</div>
</div>

<!--
[click] Cambiamo la formula del perimetro: il risultato è lo stesso e il main non se ne accorge.
[click] Dopo la risoluzione il pannello non è cambiato: abbiamo lavorato solo dentro la scatola.
[click] È il vantaggio della scatola nera.
-->

---
layout: section
---

# Risposta

<div class="text-left inline-block mt-6 text-lg">

1. Come si usa la scatola?
2. Com'è una risposta completa?

</div>

---

# Come si usa la scatola?

<Mappa attiva="risposta" />

<div class="grid grid-cols-2 gap-6" style="--slidev-code-font-size: 11px; --slidev-code-line-height: 16px">
<div>

```cpp {all|2|3|5-10|12-15|16-20} {at:1}
int main(){
    Rettangolo r;
    double b, h;

    cout << "Inserisci la base: ";
    cin >> b;
    r.setBase(b);
    cout << "Inserisci l'altezza: ";
    cin >> h;
    r.setAltezza(h);

    cout << "L'area del rettangolo è "
         << r.calcolaArea() << " cm²" << endl;
    cout << "Il perimetro del rettangolo è "
         << r.calcolaPerimetro() << " cm" << endl;
    if(r.isQuadrato()){
        cout << "Il rettangolo è un quadrato" << endl;
    }else{
        cout << "Il rettangolo non è un quadrato" << endl;
    }
    return 0;
}
```

</div>
<div class="flex flex-col gap-3 compatto">

<div v-click="1" class="border-l-4 border-gray-400 pl-4">

Si crea l'**oggetto** `r`: la scatola

</div>

<div v-click="2" class="border-l-4 border-gray-400 pl-4">

Le variabili **del main** dove l'utente scrive i dati

</div>

<div v-click="3" class="border-l-4 border-blue-500 pl-4">

**Dati**: si leggono e si mettono dentro con i setter

</div>

<div v-click="4" class="border-l-4 border-orange-500 pl-4">

**Richiesta**: si premono i pulsanti, oggetto-punto-metodo...

</div>

<div v-click="4" class="border-l-4 border-purple-500 pl-4">

**Risposta**: ...e il risultato finisce dentro una frase

</div>

<div v-click="5" class="border-l-4 border-purple-500 pl-4">

Il `bool` si usa in un `if`: a seconda della risposta si stampa una frase diversa

</div>

</div>
</div>

<!--
Il main ha la stessa scaletta del quaderno.
[click] Creiamo l'oggetto.
[click] Le variabili b e h sono del main, non della classe.
[click] I dati entrano dalla porta dei setter.
[click] Le richieste: il main chiama i metodi e scrive la risposta. La risoluzione non la vede.
[click] isQuadrato restituisce un bool: lo usiamo come condizione.
-->

---

# Com'è una risposta completa?

<Mappa attiva="risposta" />

<div class="grid grid-cols-2 gap-8 mt-6">

<div class="flex flex-col gap-4">

<div class="p-3 rounded-lg bg-red-500/15 border-2 border-red-500">

```cpp
cout << r.calcolaArea() << endl;
```

<div class="font-mono text-sm mt-2">15</div>
<div class="text-sm mt-1">15 cosa? La maestra avrebbe scritto "manca la risposta"</div>

</div>

<div v-click="2" class="p-3 rounded-lg bg-red-500/15 border-2 border-red-500">

```cpp
cout << r.isQuadrato() << endl;
```

<div class="font-mono text-sm mt-2">0</div>
<div class="text-sm mt-1"><code>cout</code> stampa un <code>bool</code> come <b>1</b> o <b>0</b>: non è una risposta!</div>

</div>

</div>

<div class="flex flex-col gap-4">

<div v-click="1" class="p-3 rounded-lg bg-green-500/15 border-2 border-green-500">

```cpp
cout << "L'area del rettangolo è "
     << r.calcolaArea() << " cm²" << endl;
```

<div class="font-mono text-sm mt-2">L'area del rettangolo è 15 cm²</div>

</div>

<div v-click="3" class="p-3 rounded-lg bg-green-500/15 border-2 border-green-500">

```cpp
if(r.isQuadrato()){
    cout << "Il rettangolo è un quadrato" << endl;
}else{
    cout << "Il rettangolo non è un quadrato" << endl;
}
```

</div>

</div>
</div>

<!--
Un risultato senza frase non è una risposta, né sul quaderno né nel programma.
[click] La frase completa, con l'unità di misura.
[click] Attenzione ai bool: cout li stampa come 1 e 0.
[click] La risposta sì/no si scrive con un if.
-->

---
layout: section
---

# E se mancano i dati?

Un problema in più: le domande senza dati

---

# Domande senza dati

<div class="grid grid-cols-2 gap-6" style="--slidev-code-font-size: 11px; --slidev-code-line-height: 16px">
<div>

```cpp {all|7-8|10-13} {at:1}
int main(){
    Rettangolo r;
    double b;

    cout << "Inserisci la base: ";
    cin >> b;
    r.setBase(b);
    // l'altezza? dimenticata!

    cout << "L'area del rettangolo è "
         << r.calcolaArea() << " cm²" << endl;
    cout << "Il perimetro del rettangolo è "
         << r.calcolaPerimetro() << " cm" << endl;
    return 0;
}
```

<div v-click="3" class="rounded-lg p-3 font-mono text-xs bg-black text-gray-200 mt-2">
Inserisci la base: 5<br>
L'area del rettangolo è 1.05827e+215 cm²<br>
Il perimetro del rettangolo è 4.23306e+214 cm
</div>

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="border-l-4 border-blue-500 pl-4">

Il `main` si **dimentica** di dare l'altezza

</div>

<div v-click="2" class="border-l-4 border-orange-500 pl-4">

...ma fa lo stesso le sue richieste. Compila senza errori!

</div>

<div v-click="3" class="p-3 rounded-lg bg-red-500/15 border-2 border-red-500 text-sm">

La scatola **risponde lo stesso**: l'altezza contiene un valore **a caso**. Qui è un numero con più di 200 cifre!

</div>

<div v-click="4" class="border-l-4 border-gray-400 pl-4 text-sm">

Alle elementari, senza l'altezza, il problema **non si poteva risolvere**. La scatola invece non se ne accorge: appena nasce, con `Rettangolo r;`, i suoi attributi contengono valori a caso

</div>

</div>
</div>

<!--
[click] Basta dimenticare un setter...
[click] ...e il compilatore non dice niente.
[click] Output vero: 1.05827e+215 vuol dire 1 seguito da 215 cifre. I valori a caso possono cambiare da un computer all'altro: a volte escono numeri piccoli e plausibili, ed è anche peggio, perché l'errore non si nota.
[click] Il problema non è il main distratto: è che la scatola, appena creata, non è in uno stato valido. Serve qualcosa che parta da solo quando l'oggetto nasce.
-->

---

# Il costruttore

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

```cpp {all|5|5|5-8} {at:1}
class Rettangolo{
private:
    double base, altezza;
public:
    Rettangolo(){
        base = 1;
        altezza = 1;
    }
    // setter, getter e metodi come prima
};
```

```cpp
Rettangolo r;   // qui parte il costruttore
```

</div>
<div class="flex flex-col gap-3">

<div class="border-l-4 border-blue-500 pl-4">

Un metodo **speciale**, che parte **da solo** quando l'oggetto nasce

</div>

<v-clicks :at="1">

- Si chiama **come la classe**: `Rettangolo`
- **Non ha tipo restituito**, nemmeno `void`: non risponde a nessuna domanda, prepara l'oggetto
- Si mette nella parte `public`

</v-clicks>

<div v-click="4" class="p-3 rounded-lg border-2 border-blue-500 text-sm">

Fa ancora parte dei **dati**. Ci sono due strade **diverse**, e se ne sceglie **una**:

1. mettere dentro dei **dati di default**
2. mettere dentro i **dati all'inizio**, appena l'oggetto nasce

</div>

</div>
</div>

<!--
[click] Il nome è uguale a quello della classe.
[click] Niente tipo restituito: è l'errore più frequente.
[click] Il corpo: qui diamo un valore iniziale agli attributi. È public, come i setter.
[click] Le due strade, una per slide.
-->

---

# Strada 1: dati di default

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

```cpp
Rettangolo(){
    base = 1;
    altezza = 1;
}
```

```cpp
int main(){
    Rettangolo r;
    cout << r.calcolaArea() << endl;
    ...
```

<div class="rounded-lg p-3 font-mono text-xs bg-black text-gray-200 mt-2">
1
</div>

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="border-l-4 border-blue-500 pl-4">

Se nessuno dice niente, il rettangolo è un **quadrato di lato 1**. Non è il rettangolo dell'utente, ma è un rettangolo **vero**

</div>

<div v-click="2" class="border-l-4 border-blue-500 pl-4">

Il default è lo stesso che usano i setter quando rifiutano un valore: 1

</div>

<div v-click="3" class="p-3 rounded-lg bg-green-500/15 border-2 border-green-500 text-sm">

Dimenticare un setter non dà più numeri a caso: l'oggetto è **sempre valido**, fin da quando nasce

</div>

</div>
</div>

<!--
Si chiama anche "costruttore di default" o "costruttore senza parametri".
[click] Il risultato ha senso anche se il main non ha ancora dato i dati.
[click] Coerenza: lo stesso valore di riserva del setter.
[click] Il programma della slide precedente ora stamperebbe un'area di 5 e un perimetro di 12: non è quello che voleva l'utente, ma non sono più numeri a caso.
-->

---

# Strada 2: i dati all'inizio

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-8 mt-2">
<div>

````md magic-move {at:3}
```cpp
Rettangolo(double val_base, double val_altezza){
    base = val_base;
    altezza = val_altezza;
}
```

```cpp
Rettangolo(double val_base, double val_altezza){
    setBase(val_base);
    setAltezza(val_altezza);
}
```
````

<div v-click="1">

```cpp
Rettangolo r(5, 3);
```

</div>

<div v-click="2">

```cpp
Rettangolo r(-5, 3);   // 😱 base = -5
```

</div>

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="border-l-4 border-blue-500 pl-4">

Il costruttore riceve i dati come **parametri**: si scrivono tra parentesi quando si crea l'oggetto

</div>

<div v-click="2" class="p-3 rounded-lg bg-red-500/15 border-2 border-red-500 text-sm">

Ma così il valore entra **senza controllo**: abbiamo aperto una seconda porta, e il controllo sta solo nella prima!

</div>

<div v-click="3" class="p-3 rounded-lg bg-green-500/15 border-2 border-green-500 text-sm">

Il costruttore **passa dai setter**: un metodo della classe può chiamare gli altri. Il controllo resta scritto in un posto solo

</div>

</div>
</div>

<!--
[click] Si crea l'oggetto e gli si danno subito i dati.
[click] Problema: base = val_base salta il controllo di setBase.
[click] Soluzione: dentro il costruttore chiamiamo i setter. Ora Rettangolo r(-5, 3) dà base 1 e l'avviso.
-->

---

# Due strade diverse: se ne sceglie una

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-6 mt-2 text-sm" style="--slidev-code-font-size: 11px; --slidev-code-line-height: 16px">

<div class="border-2 border-blue-500 rounded-lg p-3">
<div class="text-xs uppercase opacity-60">Strada 1</div>
<div class="text-lg font-bold mb-2">Dati di default</div>

```cpp
Rettangolo(){
    base = 1;
    altezza = 1;
}
```

<div v-click="1" class="mt-3">Si crea con <code>Rettangolo r;</code></div>
<div v-click="2" class="mt-2">Appena nato è un <b>quadrato di lato 1</b></div>
<div v-click="3" class="mt-2">I dati dell'utente entrano <b>dopo</b>, con i setter</div>
</div>

<div class="border-2 border-blue-500 rounded-lg p-3">
<div class="text-xs uppercase opacity-60">Strada 2</div>
<div class="text-lg font-bold mb-2">Dati all'inizio</div>

```cpp
Rettangolo(double val_base, double val_altezza){
    setBase(val_base);
    setAltezza(val_altezza);
}
```

<div v-click="1" class="mt-3">Si crea con <code>Rettangolo r(b, h);</code></div>
<div v-click="2" class="mt-2">Appena nato è già <b>il rettangolo dell'utente</b></div>
<div v-click="3" class="mt-2">I dati vanno letti <b>prima</b> di creare l'oggetto</div>
<div v-click="4" class="mt-2 p-2 rounded bg-yellow-500/15 border-2 border-yellow-500">⚠️ <code>Rettangolo r;</code> <b>non compila</b>: senza dati l'oggetto non può nascere</div>
</div>

</div>

<div v-click="5" class="mt-4 text-center">

Nel compito scegli **una** delle due strade, e scrivi il `main` di conseguenza

</div>

<!--
Le due strade a confronto, riga per riga.
[click] Come si crea l'oggetto: senza parentesi o con i dati tra parentesi.
[click] Com'è l'oggetto appena nato.
[click] Quando entrano i dati dell'utente.
[click] Conseguenza della strada 2: se la classe ha solo il costruttore con i parametri, Rettangolo r; dà errore (no matching function for call to 'Rettangolo::Rettangolo()').
[click] Una classe con tutte e due le strade insieme si può scrivere, ma non l'abbiamo vista: per ora se ne sceglie una.
-->

---

# La risposta, con la strada 2

<Mappa attiva="risposta" />

<div class="grid grid-cols-2 gap-6" style="--slidev-code-font-size: 11px; --slidev-code-line-height: 16px">
<div>

```cpp {all|4-7|9|11-14} {at:1}
int main(){
    double b, h;

    cout << "Inserisci la base: ";
    cin >> b;
    cout << "Inserisci l'altezza: ";
    cin >> h;

    Rettangolo r(b, h);

    cout << "L'area del rettangolo è "
         << r.calcolaArea() << " cm²" << endl;
    cout << "Il perimetro del rettangolo è "
         << r.calcolaPerimetro() << " cm" << endl;
    // ... e il quadrato, come prima
    return 0;
}
```

</div>
<div class="flex flex-col gap-4">

<div v-click="1" class="border-l-4 border-blue-500 pl-4">

Prima si leggono **tutti** i dati...

</div>

<div v-click="2" class="border-l-4 border-blue-500 pl-4">

...poi si crea la scatola, con i dati già dentro (strada 2). Non c'è un momento in cui l'oggetto esiste **senza** dati

</div>

<div v-click="3" class="border-l-4 border-purple-500 pl-4">

Richiesta e risposta: uguali a prima

</div>

<div v-click="4" class="p-3 rounded-lg border-2 border-gray-400 text-sm">

💡 I setter servono ancora: per **cambiare** i dati di un oggetto che esiste già

</div>

</div>
</div>

<!--
[click] Dati letti nelle variabili del main.
[click] L'oggetto nasce solo ora, già completo. I setter non si chiamano più dal main, ma il controllo c'è lo stesso: lo fa il costruttore passando dai setter.
[click] Il resto non cambia.
[click] Per esempio, per un secondo calcolo con una base diversa: r.setBase(7);
-->

---

# La classe completa

<div class="grid grid-cols-2 gap-6" style="--slidev-code-font-size: 10px; --slidev-code-line-height: 14px">
<div>

```cpp {all|3|5-8|9-24|all|all} {at:1}
class Rettangolo{
private:
    double base, altezza;
public:
    Rettangolo(double val_base, double val_altezza){
        setBase(val_base);
        setAltezza(val_altezza);
    }
    void setBase(double val_base){
        if(val_base > 0){
            base = val_base;
        }else{
            base = 1;
            cout << "Hai inserito una base negativa" << endl;
        }
    }
    void setAltezza(double val_altezza){
        if(val_altezza > 0){
            altezza = val_altezza;
        }else{
            altezza = 1;
            cout << "Hai inserito un'altezza negativa" << endl;
        }
    }
```

</div>
<div>

```cpp {all|all|all|all|1-2|3-14} {at:1}
    double getBase(){ return base; }
    double getAltezza(){ return altezza; }
    double calcolaArea(){
        return base * altezza;
    }
    double calcolaPerimetro(){
        return 2 * (base + altezza);
    }
    bool isQuadrato(){
        if(base == altezza){
            return true;
        }else{
            return false;
        }
    }
};
```

<div class="mt-4 text-sm">
<div v-if="$clicks === 1" class="border-l-4 border-blue-500 pl-3"><b>Dati</b>: gli attributi, <code>private</code></div>
<div v-if="$clicks === 2" class="border-l-4 border-blue-500 pl-3"><b>Dati</b>: il costruttore, strada 2: i dati all'inizio (con la strada 1 qui ci sarebbe <code>Rettangolo()</code>)</div>
<div v-if="$clicks === 3" class="border-l-4 border-blue-500 pl-3"><b>Dati</b>: i setter, le porte d'ingresso con il controllo</div>
<div v-if="$clicks === 4" class="border-l-4 border-orange-500 pl-3"><b>Richiesta</b>: i getter, per rileggere i dati</div>
<div v-if="$clicks === 5" class="border-l-4 border-orange-500 pl-3"><b>Richiesta</b>: le firme dei metodi · <b class="text-green-500">Risoluzione</b>: i loro corpi</div>
</div>

</div>
</div>

<!--
Ripercorrere la classe parte per parte. La Risposta non c'è: sta nel main.
-->

---

# Funziona sempre: la Parabola del ripasso

<div class="grid grid-cols-2 gap-4 mt-4 text-sm">

<div v-click="1" class="border-2 border-blue-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Dati</div>
  <code>a</code>, <code>b</code>, <code>c</code> sono <code>double</code> (o <code>float</code>, come nel ripasso) e <code>private</code>, con <code>setA</code>, <code>setB</code>, <code>setC</code> (parametro <code>val_a</code>, ...). Il controllo: <code>a ≠ 0</code>
</div>

<div v-click="2" class="border-2 border-orange-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Richiesta</div>
  "Trova il vertice": escono <b>due</b> numeri che stanno insieme, quindi <code>Punto calcolaVertice()</code>
</div>

<div v-click="3" class="border-2 border-green-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Risoluzione</div>
  <code>-b/(2*a)</code>, poi <code>delta</code>, poi <code>-delta/(4*a)</code>. L'ordine conta: <code>delta</code> va calcolato <b>prima</b> di usarlo
</div>

<div v-click="4" class="border-2 border-purple-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Risposta</div>
  Il <code>main</code> stampa i campi uno alla volta: <code>vertice_calcolato.x</code> e <code>vertice_calcolato.y</code>
</div>

</div>

<div v-click="5" class="border-2 border-blue-500 border-dashed rounded-lg p-3 mt-4 text-sm">
  <div class="text-xs uppercase opacity-60">E il costruttore?</div>
  Senza, <code>calcolaVertice()</code> chiamato troppo presto dividerebbe per un <code>a</code> a caso. Con <code>a = 1</code>, <code>b = 0</code>, <code>c = 0</code> di default la parabola è <code>y = x²</code>, con il vertice in (0; 0)
</div>

<!--
Stesso schema, classe diversa: le domande da farsi sono sempre le stesse.
[click] Dati.
[click] Richiesta: il tipo restituito è una struct, perché il risultato sono due numeri.
[click] Risoluzione: l'errore dell'ordine di delta era nel "Trova l'errore" del ripasso.
[click] Risposta.
[click] Il costruttore di default è particolarmente importante qui: con a a caso, o a = 0, le formule non hanno senso.
-->

---

# La scheda per il compito

<div class="grid grid-cols-4 gap-3 mt-4 text-sm">

<div class="border-2 border-blue-500 rounded-lg p-3">
  <div class="font-bold text-blue-500 mb-2">Dati</div>
  <div class="mb-2"><b>Quali dati servono?</b><br>attributi, con il tipo giusto (con la virgola: <code>double</code> o <code>float</code>)</div>
  <div class="mb-2"><b>Chi può toccarli?</b><br><code>private</code></div>
  <div class="mb-2"><b>Come entrano?</b><br>setter, con <code>val_...</code></div>
  <div><b>Sono validi?</b><br>controllo nel setter</div>
</div>

<div class="border-2 border-orange-500 rounded-lg p-3">
  <div class="font-bold text-orange-500 mb-2">Richiesta</div>
  <div class="mb-2"><b>Cosa chiede il testo?</b><br>un metodo <code>public</code> per ogni richiesta</div>
  <div class="mb-2"><b>Cosa deve uscire?</b><br>il tipo restituito: <code>double</code>, <code>bool</code>, <code>Punto</code>...</div>
  <div><b>Serve rileggere un dato?</b><br>getter</div>
</div>

<div class="border-2 border-green-500 rounded-lg p-3">
  <div class="font-bold text-green-500 mb-2">Risoluzione</div>
  <div class="mb-2"><b>Come si calcola?</b><br>la formula nel <code>return</code>, con gli attributi</div>
  <div class="mb-2"><b>Sì o no?</b><br><code>if</code> con <code>==</code>, <code>return true/false</code></div>
  <div><b>Niente <code>cout</code></b><br>il metodo restituisce, non stampa</div>
</div>

<div class="border-2 border-purple-500 rounded-lg p-3">
  <div class="font-bold text-purple-500 mb-2">Risposta</div>
  <div class="mb-2"><b>Il <code>main</code></b><br>legge in variabili sue, crea l'oggetto, mette dentro i dati</div>
  <div class="mb-2"><b>Le richieste</b><br><code>oggetto.metodo()</code>, con le parentesi</div>
  <div><b>Frasi complete</b><br>con l'unità di misura; il <code>bool</code> in un <code>if</code></div>
</div>

</div>

<div class="border-2 border-dashed border-blue-500 rounded-lg p-3 mt-3 text-sm">
  <b>E se mancano i dati?</b> Il costruttore: stesso nome della classe, nessun tipo restituito. Due strade, se ne sceglie una: <b>dati di default</b> oppure <b>dati all'inizio</b>, passando dai setter
</div>

<!--
La scheda riassume tutte le domande, nell'ordine in cui le abbiamo affrontate. È la scaletta da seguire nel compito.
-->

---

# Ora tocca a te: `frazioni.cpp`

<div class="grid grid-cols-2 gap-8 mt-4">

<div class="quaderno text-sm">

**ToDo list**

- Scrivere nel `main` la parte di codice per inserire i dati della frazione
- Scrivere i getter delle variabili private
- `getFloatVal()`: il valore in decimale della frazione (3/2 → 1.5)
- `isPropria()`: vero se la frazione è propria
- `isImpropria()`: vero se la frazione è impropria
- EXTRA: `isApparente()`: vero se la frazione è apparente
- EXTRA: un metodo che la riduce ai minimi termini

</div>

<div class="flex flex-col gap-4">

<div class="text-lg">

Prima di scrivere il codice, **compila la scheda**:

- quali sono i **dati**? Sono validi?
- cosa chiede il testo? Cosa **esce** da ogni metodo?
- serve un **costruttore**?

</div>

<div class="text-center text-xl border-2 border-yellow-500 rounded-lg p-4 bg-yellow-500/10">

✋ Fermati qui e prova da solo prima di andare avanti

</div>

</div>
</div>

<!--
La ToDo list è quella del file frazioni.cpp, da scaricare dall'indice.
Far compilare la scheda su carta prima di passare alla slide successiva.
-->

---

# La scheda di `frazioni.cpp`

<div class="grid grid-cols-2 gap-4 mt-4 text-sm">

<div v-click="1" class="border-2 border-blue-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Dati</div>
  <code>num</code> e <code>den</code>: <code>int</code>, <code>private</code>. I setter ci sono già, e <code>setDen</code> controlla già che <code>den ≠ 0</code> ✅
</div>

<div v-click="2" class="border-2 border-orange-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Richiesta</div>
  <code>getNum()</code>, <code>getDen()</code> → <code>int</code><br>
  <code>getFloatVal()</code> → <code>double</code> (o <code>float</code>)<br>
  <code>isPropria()</code>, <code>isImpropria()</code>, <code>isApparente()</code> → <code>bool</code><br>
  <span v-click="3">riduci ai minimi termini → <code>void</code>: non risponde a una domanda, <b>cambia</b> i dati dentro la scatola</span>
</div>

<div v-click="4" class="border-2 border-green-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Risoluzione</div>
  Tocca a te! 💡 <code>num</code> e <code>den</code> sono <code>int</code>: tra due <code>int</code>, <code>3/2</code> fa <b>1</b>, non 1.5
</div>

<div v-click="5" class="border-2 border-purple-500 rounded-lg p-3">
  <div class="text-xs uppercase opacity-60">Risposta</div>
  Il <code>main</code> legge numeratore e denominatore, li mette dentro con i setter e stampa le risposte con frasi complete
</div>

</div>

<div v-click="6" class="border-2 border-blue-500 border-dashed rounded-lg p-3 mt-4 text-sm">
  <div class="text-xs uppercase opacity-60">E il costruttore?</div>
  Se nessuno dice niente, quale frazione ha senso? Attenzione al <code>den</code>: lasciato a caso potrebbe anche valere 0!
</div>

<!--
[click] Dati: parte del lavoro è già fatta nel file.
[click] Richiesta: dal testo al tipo restituito.
[click] riduci è una richiesta diversa: non chiede un risultato, chiede di fare qualcosa. Dopo si leggono i nuovi valori con i getter.
[click] La risoluzione non la diamo: è il compito. Solo l'avviso sulla divisione intera.
[click] Risposta.
[click] Il costruttore è una domanda aperta: per esempio 0/1, oppure dati all'inizio passando dai setter.
-->

---
layout: section
---

# I sistemi fisici

Il tempo è un dato o una richiesta?

<!--
Nelle simulazioni molti hanno messo il tempo tra gli attributi private, con un setTempo. Vediamo con le formule e con i grafici perché il tempo va passato come parametro dei metodi.
-->

---

# Dalle classi alle simulazioni

<div class="grid grid-cols-2 gap-8 mt-4">
<div class="flex flex-col gap-3 compatto text-sm">

<div class="border-l-4 border-blue-500 pl-4">

Una **simulazione** rappresenta un **sistema fisico** con un oggetto: un pianeta, un sasso che cade, una molla che oscilla...

</div>

<div v-click="1" class="border-l-4 border-orange-500 pl-4">

Le domande alla scatola diventano domande di fisica: **dove** si trova? **Quanto** va veloce? **Che forza** sente?

</div>

<div v-click="2" class="border-l-4 border-orange-500 pl-4">

Ma quasi sempre la domanda ha un pezzo in più: **quando?**<br>"Dove si trova **dopo 2 secondi**?"

</div>

<div v-click="3" class="p-3 rounded-lg bg-yellow-500/15 border-2 border-yellow-500 text-sm">

Un errore frequente: mettere il tempo tra gli **attributi** `private`. Vediamo perché è meglio passarlo come **parametro** di un metodo

</div>

</div>
<div v-click="4">

<div class="text-xs uppercase opacity-60 mb-2">Come ci arriviamo</div>

<div class="flex flex-col gap-3 text-sm">
  <div class="border-2 border-gray-400 rounded-lg p-3"><b>1. Il problema</b>: un sasso che cade sulla Terra, letto con lo schema delle elementari</div>
  <div class="border-2 border-gray-400 rounded-lg p-3"><b>2. La formula</b>: quali grandezze restano ferme e quale scorre</div>
  <div class="border-2 border-gray-400 rounded-lg p-3"><b>3. Il grafico</b>: cosa decide la curva e cosa sceglie il punto</div>
  <div class="border-2 border-gray-400 rounded-lg p-3"><b>4. Il codice</b>: la classe e il <code>main</code>, prima e dopo</div>
  <div class="border-2 border-gray-400 rounded-lg p-3"><b>5. La regola</b>: vale anche per la legge di gravitazione universale</div>
</div>

</div>
</div>

<!--
Introduzione alla seconda parte: le classi che scriviamo nelle simulazioni descrivono sistemi fisici.
[click] Le richieste sono grandezze fisiche.
[click] Ma dipendono quasi sempre dal tempo: è questo il punto delicato.
[click] L'errore visto nelle simulazioni: t messo tra gli attributi, con un setTempo. Non è un errore di compilazione: il programma funziona, ma la classe è progettata male.
[click] La scaletta della parte: problema, formula, grafico, codice, regola.
-->

---

# Il problema del sasso

<div class="quaderno text-xl leading-loose mt-6">
Un sasso <span :class="{ 'sott-dati': $clicks >= 1 }">di massa 0,5 kg</span> viene lasciato cadere da <span :class="{ 'sott-dati': $clicks >= 1 }">un'altezza di 20 m</span>. Sulla Terra <span :class="{ 'sott-dati': $clicks >= 1 }">g = 9,8 m/s²</span>.
Calcola <span :class="{ 'sott-richiesta': $clicks >= 2 }">l'altezza</span>, <span :class="{ 'sott-richiesta': $clicks >= 2 }">la velocità</span> e <span :class="{ 'sott-richiesta': $clicks >= 2 }">l'energia cinetica del sasso dopo 0,5 s, 1 s, 1,5 s e 2 s</span>.
</div>

<div class="grid grid-cols-[2fr_3fr] gap-6 mt-8">

<div v-click="3" class="p-3 rounded-lg bg-yellow-500/15 border-2 border-yellow-500">

**E i tempi?** 0,5 s, 1 s, ... sono numeri, ma **non** descrivono il sasso: fanno parte della **domanda**. "Quanto va veloce il sasso **dopo 1 s**?"

</div>

<div v-click="4" class="p-3 rounded-lg border-2 border-gray-400">

Le formule:

$$
h(t) = h_0 - \frac{1}{2}\, g\, t^2 \qquad v(t) = g\, t \qquad K = \frac{1}{2}\, m\, v^2
$$

</div>

</div>

<!--
Stesso metodo delle elementari: sottolineiamo dati e richiesta.
[click] I dati: massa, altezza di partenza, accelerazione di gravità.
[click] La richiesta: tre grandezze, a quattro istanti diversi.
[click] Il punto delicato: i tempi stanno nel testo, ma sono parte della richiesta, non dei dati.
[click] Le formule della caduta libera e dell'energia cinetica.
-->

---

# Come non è bene scriverla

<Mappa attiva="dati" />

<div class="grid grid-cols-2 gap-6" style="--slidev-code-font-size: 11px; --slidev-code-line-height: 16px">
<div>

```cpp {all|4|6-18} {at:1}
class Caduta{
private:
    double h0, g, m;
    double t;
public:
    void setTempo(double val_t){
        t = val_t;
    }
    double altezza(){
        return h0 - 0.5 * g * t * t;
    }
    double velocita(){
        return g * t;
    }
    double energiaCinetica(){
        return 0.5 * m * velocita() * velocita();
    }
    // costruttore e setter ...
};
```

<div v-click="3">

```cpp
terra.setTempo(1.5);
cout << terra.altezza() << endl;
cout << terra.velocita() << endl;
cout << terra.energiaCinetica() << endl;
```

</div>

</div>
<div class="flex flex-col gap-3">

<div v-click="1" class="border-l-4 border-blue-500 pl-4">

Il tempo è finito tra gli **attributi**, come se fosse un dato del sasso, al pari della massa

</div>

<div v-click="2" class="border-l-4 border-blue-500 pl-4">

Per scriverlo serve un setter, e i metodi lo leggono da dentro la scatola: le parentesi sono vuote

</div>

<div v-click="3" class="border-l-4 border-gray-400 pl-4">

Compila e funziona! Però prima di ogni domanda bisogna **ricordarsi** di chiamare `setTempo`

</div>

<div v-click="4" class="p-3 rounded-lg bg-red-500/15 border-2 border-red-500 text-sm">

Se si dimentica `setTempo`, i metodi rispondono per il tempo **sbagliato**: quello della domanda prima, o un valore a caso. È lo stesso problema delle "domande senza dati"

</div>

</div>
</div>

<!--
È la versione che è uscita spesso nelle simulazioni.
[click] t è un attributo private.
[click] Quindi serve setTempo, e altezza(), velocita() ed energiaCinetica() hanno le parentesi vuote.
[click] Il main funziona, ma la domanda è spezzata in due: prima si fissa il tempo, poi si chiede.
[click] E l'oggetto può trovarsi con un tempo "vecchio". Nelle prossime slide vediamo perché, guardando le formule e i grafici, il tempo non è un dato del sistema.
-->

---

# Cosa dicono le formule

<div class="text-2xl mt-4">

$$
h(\textcolor{#f97316}{t}) = \textcolor{#3b82f6}{h_0} - \frac{1}{2}\, \textcolor{#3b82f6}{g}\, \textcolor{#f97316}{t}^2
\qquad
v(\textcolor{#f97316}{t}) = \textcolor{#3b82f6}{g}\, \textcolor{#f97316}{t}
\qquad
K(\textcolor{#f97316}{t}) = \frac{1}{2}\, \textcolor{#3b82f6}{m}\, v(\textcolor{#f97316}{t})^2
$$

</div>

<div class="grid grid-cols-3 gap-4 mt-6 text-sm">

<div v-click="1" class="border-2 border-blue-500 rounded-lg p-3">
  <div class="font-bold text-blue-500 mb-1">h₀, g, m</div>
  <b>Restano ferme</b> per tutta la caduta: descrivono il sistema. Sono <b>attributi</b>, cioè i <b>dati</b>
</div>

<div v-click="2" class="border-2 border-orange-500 rounded-lg p-3">
  <div class="font-bold text-orange-500 mb-1">t</div>
  <b>Scorre</b>: lo sceglie chi fa la domanda. È il <b>parametro</b> dei metodi, cioè fa parte della <b>richiesta</b>
</div>

<div v-click="3" class="border-2 border-green-500 rounded-lg p-3">
  <div class="font-bold text-green-500 mb-1">v dentro K</div>
  L'energia cinetica dipende dal tempo <b>attraverso</b> la velocità: <code>energiaCinetica(t)</code> userà <code>velocita(t)</code>
</div>

</div>

<div v-click="4" class="mt-8 text-center text-xl">

La notazione lo dice già: $h(t)$ si scrive **con le parentesi**, come un metodo → `terra.altezza(t)`

</div>

<!--
Colorare le lettere delle formule come sul quaderno.
[click] Blu: le grandezze che non cambiano durante il moto. Sono i dati del sistema.
[click] Arancione: t è la variabile. Non c'è un "tempo del sasso": c'è la domanda "com'è il sasso al tempo t?".
[click] K si scrive come funzione di v, che a sua volta è funzione di t.
[click] In matematica h(t) è una funzione di t: il parametro tra parentesi è proprio t. Lo stesso per v(t) e K(t).
-->

---

# Cosa dice il grafico

<div class="grid grid-cols-[3fr_2fr] gap-6 mt-2">
<div>

<svg viewBox="0 0 300 215" class="w-full">
  <line x1="40" y1="190" x2="292" y2="190" stroke="currentColor" stroke-opacity="0.6" />
  <line x1="40" y1="195" x2="40" y2="6" stroke="currentColor" stroke-opacity="0.6" />
  <text x="292" y="211" text-anchor="end" fill="currentColor" style="font-size: 10px">t (s)</text>
  <text x="45" y="12" fill="currentColor" style="font-size: 10px">h (m)</text>
  <g fill="currentColor" fill-opacity="0.6" style="font-size: 9px" text-anchor="middle">
    <text x="88" y="202">0,5</text><text x="136" y="202">1</text><text x="184" y="202">1,5</text><text x="232" y="202">2</text><text x="280" y="202">2,5</text>
  </g>
  <g fill="currentColor" fill-opacity="0.6" style="font-size: 9px" text-anchor="end">
    <text x="35" y="152">5</text><text x="35" y="111">10</text><text x="35" y="70">15</text><text x="35" y="29">20</text>
  </g>
  <polyline points="40.0,26.4 44.8,26.5 49.7,26.8 54.5,27.3 59.4,28.0 64.2,28.9 69.1,30.0 73.9,31.4 78.8,32.9 83.6,34.6 88.5,36.6 93.3,38.7 98.2,41.1 103.0,43.6 107.9,46.4 112.7,49.4 117.6,52.5 122.4,55.9 127.3,59.5 132.1,63.3 137.0,67.3 141.8,71.5 146.7,75.9 151.5,80.5 156.4,85.3 161.2,90.3 166.1,95.5 170.9,100.9 175.8,106.5 180.6,112.4 185.5,118.4 190.3,124.6 195.2,131.1 200.0,137.7 204.9,144.6 209.7,151.6 214.6,158.9 219.4,166.4 224.3,174.0 229.1,181.9 233.9,190.0" fill="none" stroke="#0ea5e9" stroke-width="2.5" />
  <g v-click="1">
    <line x1="88" y1="36.4" x2="88" y2="190" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="88" cy="36.4" r="4.5" fill="#f97316" />
    <text x="83" y="50" text-anchor="end" fill="#f97316" style="font-size: 10px">18,8 m</text>
  </g>
  <g v-click="2">
    <line x1="136" y1="66.5" x2="136" y2="190" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="136" cy="66.5" r="4.5" fill="#f97316" />
    <text x="131" y="80" text-anchor="end" fill="#f97316" style="font-size: 10px">15,1 m</text>
  </g>
  <g v-click="3">
    <line x1="184" y1="116.6" x2="184" y2="190" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="184" cy="116.6" r="4.5" fill="#f97316" />
    <text x="179" y="130" text-anchor="end" fill="#f97316" style="font-size: 10px">9,0 m</text>
  </g>
  <g v-click="4">
    <circle cx="232" cy="186.7" r="4.5" fill="#f97316" />
    <text x="226" y="180" text-anchor="end" fill="#f97316" style="font-size: 10px">0,4 m</text>
  </g>
</svg>

</div>
<div class="flex flex-col gap-3 text-sm">

<div class="border-l-4 border-blue-500 pl-3">

Gli **attributi** decidono **quale curva**: da dove parte ($h_0$) e quanto scende in fretta ($g$)

</div>

<div class="border-l-4 border-orange-500 pl-3 font-mono text-xs leading-relaxed">
  <div v-click="1">terra.altezza(0.5) → 18.775</div>
  <div v-click="2">terra.altezza(1) → 15.1</div>
  <div v-click="3">terra.altezza(1.5) → 8.975</div>
  <div v-click="4">terra.altezza(2) → 0.4</div>
</div>

<div v-click="5" class="p-3 rounded-lg bg-green-500/15 border-2 border-green-500">

Ogni chiamata legge **un punto**. L'oggetto è **tutta la curva**: non "sta" in un istante. Il tempo è sull'**asse orizzontale**, come la $x$ di una funzione

</div>

</div>
</div>

<!--
La curva è il grafico di h(t) con i dati del problema.
[click] [click] [click] [click] Ogni domanda è un punto della stessa curva: cambia solo il t che passiamo al metodo. I valori sono quelli stampati davvero dal programma.
[click] Con t tra gli attributi sembrerebbe che l'oggetto "si sposti" lungo la curva. Invece l'oggetto è la curva intera, e il tempo è l'asse su cui ci muoviamo noi quando facciamo le domande.
-->

---

# Tre grafici, lo stesso tempo

<div class="grid grid-cols-3 gap-4 mt-2">

<div>
<svg viewBox="0 0 200 175" class="w-full">
  <line x1="30" y1="150" x2="196" y2="150" stroke="currentColor" stroke-opacity="0.6" />
  <line x1="30" y1="154" x2="30" y2="8" stroke="currentColor" stroke-opacity="0.6" />
  <text x="35" y="12" fill="currentColor" style="font-size: 10px">h (m)</text>
  <text x="196" y="170" text-anchor="end" fill="currentColor" style="font-size: 10px">t (s)</text>
  <g fill="currentColor" fill-opacity="0.6" style="font-size: 9px">
    <text x="25" y="88" text-anchor="end">10</text><text x="25" y="23" text-anchor="end">20</text>
    <text x="110" y="161" text-anchor="middle">1</text><text x="190" y="161" text-anchor="middle">2</text>
  </g>
  <polyline points="30.0,20.0 35.4,20.1 40.8,20.6 46.2,21.3 51.5,22.3 56.9,23.6 62.3,25.2 67.7,27.1 73.1,29.2 78.5,31.7 83.9,34.4 89.3,37.5 94.6,40.8 100.0,44.4 105.4,48.3 110.8,52.5 116.2,57.0 121.6,61.7 127.0,66.8 132.4,72.1 137.7,77.8 143.1,83.7 148.5,89.9 153.9,96.4 159.3,103.2 164.7,110.3 170.1,117.6 175.5,125.3 180.8,133.2 186.2,141.5 191.6,150.0" fill="none" stroke="#0ea5e9" stroke-width="2.5" />
  <g v-click="1">
    <line x1="150" y1="8" x2="150" y2="150" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="150" cy="91.7" r="4.5" fill="#f97316" />
  </g>
</svg>
<div v-click="1" class="font-mono text-xs text-center">altezza(1.5) → 8.975</div>
</div>

<div>
<svg viewBox="0 0 200 175" class="w-full">
  <line x1="30" y1="150" x2="196" y2="150" stroke="currentColor" stroke-opacity="0.6" />
  <line x1="30" y1="154" x2="30" y2="8" stroke="currentColor" stroke-opacity="0.6" />
  <text x="35" y="12" fill="currentColor" style="font-size: 10px">v (m/s)</text>
  <text x="196" y="170" text-anchor="end" fill="currentColor" style="font-size: 10px">t (s)</text>
  <g fill="currentColor" fill-opacity="0.6" style="font-size: 9px">
    <text x="25" y="88" text-anchor="end">10</text><text x="25" y="23" text-anchor="end">20</text>
    <text x="110" y="161" text-anchor="middle">1</text><text x="190" y="161" text-anchor="middle">2</text>
  </g>
  <polyline points="30,150 191.6,21.3" fill="none" stroke="#0ea5e9" stroke-width="2.5" />
  <g v-click="1">
    <line x1="150" y1="8" x2="150" y2="150" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="150" cy="54.4" r="4.5" fill="#f97316" />
  </g>
</svg>
<div v-click="1" class="font-mono text-xs text-center">velocita(1.5) → 14.7</div>
</div>

<div>
<svg viewBox="0 0 200 175" class="w-full">
  <line x1="30" y1="150" x2="196" y2="150" stroke="currentColor" stroke-opacity="0.6" />
  <line x1="30" y1="154" x2="30" y2="8" stroke="currentColor" stroke-opacity="0.6" />
  <text x="35" y="12" fill="currentColor" style="font-size: 10px">K (J)</text>
  <text x="196" y="170" text-anchor="end" fill="currentColor" style="font-size: 10px">t (s)</text>
  <g fill="currentColor" fill-opacity="0.6" style="font-size: 9px">
    <text x="25" y="88" text-anchor="end">50</text><text x="25" y="23" text-anchor="end">100</text>
    <text x="110" y="161" text-anchor="middle">1</text><text x="190" y="161" text-anchor="middle">2</text>
  </g>
  <polyline points="30.0,150.0 35.4,149.9 40.8,149.4 46.2,148.7 51.5,147.7 56.9,146.5 62.3,144.9 67.7,143.1 73.1,140.9 78.5,138.5 83.9,135.8 89.3,132.9 94.6,129.6 100.0,126.1 105.4,122.3 110.8,118.1 116.2,113.8 121.6,109.1 127.0,104.1 132.4,98.9 137.7,93.4 143.1,87.6 148.5,81.5 153.9,75.1 159.3,68.5 164.7,61.5 170.1,54.3 175.5,46.8 180.8,39.0 186.2,31.0 191.6,22.6" fill="none" stroke="#0ea5e9" stroke-width="2.5" />
  <g v-click="1">
    <line x1="150" y1="8" x2="150" y2="150" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="150" cy="79.8" r="4.5" fill="#f97316" />
  </g>
</svg>
<div v-click="1" class="font-mono text-xs text-center">energiaCinetica(1.5) → 54.0225</div>
</div>

</div>

<div class="grid grid-cols-2 gap-6 mt-6 text-sm">

<div v-click="2" class="border-l-4 border-orange-500 pl-3">

Una sola domanda, "**dopo 1,5 s?**", e tre risposte. Il tempo è l'**asse comune** a tutti e tre i grafici: è lo stesso parametro per tutti e tre i metodi

</div>

<div v-click="3" class="border-l-4 border-blue-500 pl-3">

Le tre curve hanno forme diverse (una parabola che scende, una retta, una parabola che sale), ma la decidono sempre gli **attributi**: $h_0$, $g$ e $m$

</div>

</div>

<!--
Tre grandezze del sistema, tre grafici con lo stesso asse orizzontale.
[click] La stessa linea verticale t = 1,5 s taglia tutti e tre i grafici: ogni metodo legge il suo punto. Valori stampati davvero dal programma.
[click] Il tempo non appartiene a nessuna delle tre grandezze: è la variabile comune.
[click] Le forme sono diverse, ma dipendono solo dai dati del sistema.
-->

---

# Due pianeti, due curve

<div class="grid grid-cols-[3fr_2fr] gap-6 mt-2">
<div>

<svg viewBox="0 0 300 215" class="w-full">
  <line x1="40" y1="190" x2="292" y2="190" stroke="currentColor" stroke-opacity="0.6" />
  <line x1="40" y1="195" x2="40" y2="6" stroke="currentColor" stroke-opacity="0.6" />
  <text x="292" y="211" text-anchor="end" fill="currentColor" style="font-size: 10px">t (s)</text>
  <text x="45" y="12" fill="currentColor" style="font-size: 10px">h (m)</text>
  <g fill="currentColor" fill-opacity="0.6" style="font-size: 9px" text-anchor="middle">
    <text x="83.6" y="202">1</text><text x="127.3" y="202">2</text><text x="170.9" y="202">3</text><text x="214.5" y="202">4</text><text x="258.2" y="202">5</text>
  </g>
  <g fill="currentColor" fill-opacity="0.6" style="font-size: 9px" text-anchor="end">
    <text x="35" y="152">5</text><text x="35" y="111">10</text><text x="35" y="70">15</text><text x="35" y="29">20</text>
  </g>
  <polyline points="40.0,26.4 42.9,26.5 45.9,27.1 48.8,28.0 51.8,29.3 54.7,30.9 57.6,32.9 60.6,35.3 63.5,38.0 66.4,41.1 69.4,44.5 72.3,48.4 75.3,52.5 78.2,57.1 81.1,62.0 84.1,67.3 87.0,72.9 90.0,78.9 92.9,85.3 95.8,92.0 98.8,99.1 101.7,106.5 104.6,114.4 107.6,122.5 110.5,131.1 113.5,140.0 116.4,149.3 119.3,158.9 122.3,168.9 125.2,179.3 128.2,190.0" fill="none" stroke="#0ea5e9" stroke-width="2.5" />
  <text x="80" y="120" text-anchor="end" fill="#0ea5e9" style="font-size: 11px; font-weight: bold">Terra</text>
  <g v-click="1">
    <polyline points="40.0,26.4 45.4,26.5 50.8,26.8 56.3,27.3 61.7,28.0 67.1,28.9 72.5,30.0 77.9,31.4 83.4,32.9 88.8,34.6 94.2,36.6 99.6,38.7 105.0,41.1 110.5,43.6 115.9,46.4 121.3,49.4 126.7,52.5 132.2,55.9 137.6,59.5 143.0,63.3 148.4,67.3 153.8,71.5 159.3,75.9 164.7,80.5 170.1,85.3 175.5,90.3 180.9,95.5 186.4,100.9 191.8,106.5 197.2,112.4 202.6,118.4 208.0,124.6 213.5,131.1 218.9,137.7 224.3,144.6 229.7,151.6 235.1,158.9 240.6,166.4 246.0,174.0 251.4,181.9 256.8,190.0" fill="none" stroke="#9ca3af" stroke-width="2.5" />
    <text x="236" y="130" fill="#9ca3af" style="font-size: 11px; font-weight: bold">Luna</text>
  </g>
  <g v-click="2">
    <line x1="127.3" y1="20" x2="127.3" y2="190" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="127.3" cy="186.7" r="4.5" fill="#f97316" />
    <circle cx="127.3" cy="52.9" r="4.5" fill="#f97316" />
    <text x="133" y="183" fill="#f97316" style="font-size: 10px">0,4 m</text>
    <text x="133" y="48" fill="#f97316" style="font-size: 10px">16,8 m</text>
  </g>
</svg>

</div>
<div class="flex flex-col gap-3 text-sm">

```cpp
Caduta terra(20, 9.8, 0.5);
Caduta luna(20, 1.62, 0.5);
```

<div v-click="1" class="border-l-4 border-blue-500 pl-3">

Stessa classe, **un attributo diverso**: sulla Luna $g$ vale 1,62 m/s². **Curva diversa**: il sasso arriva a terra dopo quasi 5 secondi

</div>

<div v-click="2">

```cpp
terra.altezza(2)   // → 0.4
luna.altezza(2)    // → 16.76
```

</div>

<div v-click="3" class="p-3 rounded-lg bg-green-500/15 border-2 border-green-500">

Lo **stesso** t vale per tutti e due: il tempo non appartiene a nessun oggetto, è l'asse comune. Con t tra gli attributi servirebbero due orologi, `terra.setTempo(2)` e `luna.setTempo(2)`, da tenere d'accordo

</div>

</div>
</div>

<!--
[click] Due oggetti della stessa classe: cambia g, quindi cambia la curva.
[click] La stessa domanda, "dove si trova dopo 2 secondi?", fatta a tutti e due gli oggetti.
[click] Il tempo è lo stesso per tutti: non ha senso che ogni oggetto ne abbia una copia.
-->

---

# La classe, con il tempo come parametro

<Mappa attiva="richiesta" />

<div class="grid grid-cols-2 gap-6" style="--slidev-code-font-size: 11px; --slidev-code-line-height: 16px">
<div>

```cpp {all|3|6-8|9-11|12-15} {at:1}
class Caduta{
private:
    double h0, g, m;
public:
    // costruttore e setter come per il Rettangolo
    double altezza(double t){
        return h0 - 0.5 * g * t * t;
    }
    double velocita(double t){
        return g * t;
    }
    double energiaCinetica(double t){
        double v = velocita(t);
        return 0.5 * m * v * v;
    }
};
```

</div>
<div class="flex flex-col gap-3 text-sm">

<div v-click="1" class="border-l-4 border-blue-500 pl-3">

Tra gli attributi solo ciò che **resta fermo**: $h_0$, $g$ e $m$. Niente `t`

</div>

<div v-click="2" class="border-l-4 border-orange-500 pl-3">

`altezza(double t)`: il tempo **entra con la domanda**. Nel Rettangolo le parentesi erano vuote perché la richiesta non dipendeva da niente; qui la domanda è "**dopo quanti secondi?**"

</div>

<div v-click="3" class="border-l-4 border-orange-500 pl-3">

`velocita(double t)`: stessa idea, $v(t) = g \cdot t$

</div>

<div v-click="4" class="border-l-4 border-green-500 pl-3">

`energiaCinetica(double t)` chiama `velocita(t)` e **passa avanti** lo stesso tempo: un metodo può chiamarne un altro, come $K$ usa $v$ nella formula

</div>

</div>
</div>

<!--
[click] Gli attributi: le grandezze che descrivono il sistema.
[click] Il tempo è un parametro. Collegare alla slide "Cosa deve uscire?": la firma dice cosa entra e cosa esce. Qui entra un double, il tempo, ed esce un double, l'altezza.
[click] v(t) = g·t.
[click] K = ½ m v²: la variabile locale v evita di chiamare velocita(t) due volte.
-->

---

# Il `main`, prima e dopo

<div class="grid grid-cols-2 gap-6 mt-2" style="--slidev-code-font-size: 11px; --slidev-code-line-height: 16px">

<div class="flex flex-col gap-3">
<div class="text-xs uppercase opacity-60">❌ Il tempo tra gli attributi</div>

```cpp
for(double t = 0; t <= 2; t = t + 0.5){
    terra.setTempo(t);
    cout << terra.altezza() << " "
         << terra.velocita() << " "
         << terra.energiaCinetica() << endl;
}
```

<div v-click="2">

```cpp
terra.setTempo(1);
double h1 = terra.altezza();
terra.setTempo(2);
double h2 = terra.altezza();
cout << h1 - h2 << endl;
```

</div>
</div>

<div class="flex flex-col gap-3">
<div class="text-xs uppercase opacity-60">✅ Il tempo come parametro</div>

<div v-click="1">

```cpp
for(double t = 0; t <= 2; t = t + 0.5){
    cout << "t = " << t << " s: h = " << terra.altezza(t)
         << " m, v = " << terra.velocita(t)
         << " m/s, K = " << terra.energiaCinetica(t)
         << " J" << endl;
}
```

<div class="rounded-lg p-2 font-mono text-xs bg-black text-gray-200 mt-1 leading-snug">
t = 0 s: h = 20 m, v = 0 m/s, K = 0 J<br>
t = 0.5 s: h = 18.775 m, v = 4.9 m/s, K = 6.0025 J<br>
t = 1 s: h = 15.1 m, v = 9.8 m/s, K = 24.01 J<br>
t = 1.5 s: h = 8.975 m, v = 14.7 m/s, K = 54.0225 J<br>
t = 2 s: h = 0.4 m, v = 19.6 m/s, K = 96.04 J
</div>

</div>

<div v-click="3">

```cpp
cout << terra.altezza(1) - terra.altezza(2) << endl;
```

<div class="rounded-lg p-2 font-mono text-xs bg-black text-gray-200 mt-1">14.7</div>

</div>
</div>

</div>

<div v-click="2" class="mt-3 text-center">

"**Di quanti metri cade il sasso tra 1 s e 2 s?**" &nbsp; <span v-click="4" class="text-sm opacity-80">Con il parametro si scrive **come la formula**: $h(1) - h(2)$</span>

</div>

<!--
[click] Lo stesso ciclo: il tempo passa direttamente ai tre metodi, e la risposta è completa. Output vero del programma.
[click] Una domanda con due istanti diversi: con il tempo tra gli attributi bisogna cambiare il tempo, salvare, cambiare di nuovo...
[click] ...con il parametro è una riga sola.
[click] Il codice assomiglia alla matematica: h(1) − h(2) = 14,7 m.
-->

---

# Anche senza tempo: la gravitazione universale

<div class="grid grid-cols-[3fr_2fr] gap-6 mt-2">
<div>

<svg viewBox="0 0 300 215" class="w-full">
  <line x1="40" y1="190" x2="292" y2="190" stroke="currentColor" stroke-opacity="0.6" />
  <line x1="40" y1="195" x2="40" y2="6" stroke="currentColor" stroke-opacity="0.6" />
  <text x="292" y="211" text-anchor="end" fill="currentColor" style="font-size: 10px">r</text>
  <text x="45" y="12" fill="currentColor" style="font-size: 10px">F</text>
  <g fill="currentColor" fill-opacity="0.6" style="font-size: 9px" text-anchor="middle">
    <text x="88" y="202">R</text><text x="136" y="202">2R</text><text x="184" y="202">3R</text><text x="232" y="202">4R</text><text x="280" y="202">5R</text>
  </g>
  <polyline points="88.0,30.0 92.8,57.8 97.6,78.9 102.4,95.3 107.2,108.4 112.0,118.9 116.8,127.5 121.6,134.6 126.4,140.6 131.2,145.7 136.0,150.0 140.8,153.7 145.6,156.9 150.4,159.8 155.2,162.2 160.0,164.4 164.8,166.3 169.6,168.1 174.4,169.6 179.2,171.0 184.0,172.2 188.8,173.4 193.6,174.4 198.4,175.3 203.2,176.2 208.0,176.9 212.8,177.7 217.6,178.3 222.4,178.9 227.2,179.5 232.0,180.0 236.8,180.5 241.6,180.9 246.4,181.3 251.2,181.7 256.0,182.1 260.8,182.4 265.6,182.8 270.4,183.1 275.2,183.3 280.0,183.6" fill="none" stroke="#0ea5e9" stroke-width="2.5" />
  <g v-click="2">
    <line x1="88" y1="30" x2="88" y2="190" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="88" cy="30" r="4.5" fill="#f97316" />
    <text x="95" y="28" fill="#f97316" style="font-size: 10px">forza(R)</text>
  </g>
  <g v-click="3">
    <line x1="136" y1="150" x2="136" y2="190" stroke="#f97316" stroke-dasharray="3 3" />
    <circle cx="136" cy="150" r="4.5" fill="#f97316" />
    <text x="142" y="142" fill="#f97316" style="font-size: 10px">forza(2R) = forza(R) / 4</text>
  </g>
</svg>

</div>
<div class="flex flex-col gap-3 text-sm">

<div class="text-2xl">

$$
F(\textcolor{#f97316}{r}) = \frac{\textcolor{#9ca3af}{G} \cdot \textcolor{#3b82f6}{m_1} \cdot \textcolor{#3b82f6}{m_2}}{\textcolor{#f97316}{r}^2}
$$

</div>

<div v-click="1" class="border-l-4 border-blue-500 pl-3">

Le **masse** decidono la curva: sono **attributi**

</div>

<div v-click="1" class="border-l-4 border-orange-500 pl-3">

La **distanza** $r$ è sull'asse orizzontale: è il **parametro**, `double forza(double r)`

</div>

<div v-click="3" class="p-3 rounded-lg bg-green-500/15 border-2 border-green-500">

A distanza **doppia**, la forza è **un quarto**: si legge confrontando due chiamate dello stesso metodo

</div>

</div>
</div>

<!--
Il ragionamento vale per qualsiasi grandezza che faccia da variabile, non solo per il tempo.
[click] Masse = attributi, r = parametro.
[click] La forza sulla superficie del pianeta.
[click] A distanza 2R: un quarto. È la legge dell'inverso del quadrato, e nel codice è il confronto tra forza(R) e forza(2R).
-->

---
zoom: 0.9
---

# La regola: guarda l'asse orizzontale

<div class="mt-2 text-sm">

| Formula | Attributi: la curva | Parametro: l'asse orizzontale | Metodo |
|---|---|---|---|
| $y(x) = ax^2 + bx + c$ | $a$, $b$, $c$ | $x$ | `double y(double x)` |
| $h(t) = h_0 - \frac{1}{2} g t^2$ | $h_0$, $g$ | $t$ | `double altezza(double t)` |
| $K(t) = \frac{1}{2} m\, v(t)^2$ | $m$, $g$ | $t$ | `double energiaCinetica(double t)` |
| $F(r) = G \cdot m_1 m_2 / r^2$ | $m_1$, $m_2$ | $r$ | `double forza(double r)` |

</div>

<div v-click="1" class="mt-2 text-sm opacity-80">

Nella Parabola del ripasso nessuno avrebbe messo `x` tra gli attributi: il tempo è la `x` del moto

</div>

<div v-click="2" class="mt-3 grid grid-cols-2 gap-6 text-sm">

<div class="border-2 border-blue-500 rounded-lg p-3">
  Quello che decide la <b>forma della curva</b> e resta fermo è un <b>attributo</b>
</div>

<div class="border-2 border-orange-500 rounded-lg p-3">
  Quello che sta sull'<b>asse orizzontale</b> è un <b>parametro</b> del metodo
</div>

</div>

<div v-click="3" class="mt-3 p-3 rounded-lg border-2 border-dashed border-orange-500 text-sm">

📝 **Da aggiungere alla scheda**, nella **richiesta**: la domanda dipende da una variabile ($t$, $x$, $r$...)? Allora quella variabile è un **parametro** del metodo, non un attributo

</div>

<!--
Riepilogo: tre formule, la stessa regola.
[click] Collegamento con la Parabola: lì era ovvio che x non fosse un attributo. Il tempo nel moto ha lo stesso ruolo.
[click] La regola, in termini di grafico.
[click] La domanda in più da farsi quando si scrive una classe per una simulazione.
-->

---

# Il sasso, come alle elementari

<div class="quaderno grid grid-cols-2 gap-x-10 gap-y-4 mt-2 text-base">

<div v-click="1">
  <div class="text-sm font-bold uppercase text-blue-600">Dati</div>
  <div class="font-mono">m = 0,5 kg</div>
  <div class="font-mono">h₀ = 20 m</div>
  <div class="font-mono">g = 9,8 m/s²</div>
</div>

<div v-click="2">
  <div class="text-sm font-bold uppercase text-orange-600">Richiesta</div>
  <div class="font-mono">h<span class="text-orange-600 font-bold">(t)</span> = ?</div>
  <div class="font-mono">v<span class="text-orange-600 font-bold">(t)</span> = ?</div>
  <div class="font-mono">K<span class="text-orange-600 font-bold">(t)</span> = ?</div>
  <div class="font-mono text-orange-600">per t = 0,5 s · 1 s · 1,5 s · 2 s</div>
</div>

<div v-click="3">
  <div class="text-sm font-bold uppercase text-green-600">Risoluzione</div>
  <div class="font-mono text-sm">h(t) = h₀ − 1/2 · g · t²</div>
  <div class="font-mono text-sm">v(t) = g · t</div>
  <div class="font-mono text-sm">K(t) = 1/2 · m · v(t)²</div>
  <div class="font-mono text-xs mt-1 opacity-80">t = 1,5 s: h = 20 − 1/2 · 9,8 · 1,5² = 8,975 m</div>
  <div class="font-mono text-xs opacity-80">v = 9,8 · 1,5 = 14,7 m/s · K = 1/2 · 0,5 · 14,7² ≈ 54 J</div>
</div>

<div v-click="4">
  <div class="text-sm font-bold uppercase text-purple-600">Risposta</div>
  <div>Dopo 1,5 s il sasso è a 8,975 m da terra, cade a 14,7 m/s e ha un'energia cinetica di circa 54 J.</div>
  <div class="text-sm opacity-70 mt-1">(e così per gli altri istanti)</div>
</div>

</div>

<div class="grid grid-cols-2 gap-6 mt-5 text-sm">

<div v-click="5" class="border-l-4 border-orange-500 pl-3">

Sul quaderno le incognite si scrivono già **con le parentesi**: $h(t)$, $v(t)$, $K(t)$

</div>

<div v-click="6" class="border-l-4 border-orange-500 pl-3">

I tempi stanno nella **richiesta**, non nei dati: sono gli istanti in cui facciamo la domanda

</div>

</div>

<!--
Ultimo giro: il problema del sasso svolto come il rettangolo all'inizio.
[click] I dati: le grandezze che descrivono il sasso e il pianeta.
[click] La richiesta: tre incognite, ognuna funzione di t, e gli istanti in cui calcolarle.
[click] La risoluzione: le formule, e un esempio di calcolo a 1,5 s.
[click] La risposta completa, con le unità di misura.
[click] Prima osservazione: la notazione h(t) ci dice già che sarà un metodo con un parametro.
[click] Seconda osservazione: i tempi non sono dati del sistema.
-->

---

# Dal quaderno alla classe: il sasso

<div class="grid grid-cols-[2fr_3fr] gap-6 mt-1 items-start">

<div class="quaderno flex flex-col gap-2 text-sm">

<div class="rounded p-1 transition-all" :class="[1, 2].includes($clicks) ? 'ring-3 ring-blue-500' : ($clicks === 0 ? '' : 'opacity-30')">
  <div class="text-xs font-bold uppercase text-blue-600">Dati</div>
  <div class="font-mono" :class="{ 'opacity-30': $clicks === 2 }">m = 0,5 kg · h₀ = 20 m · g = 9,8 m/s²</div>
</div>

<div class="rounded p-1 transition-all" :class="[3, 4].includes($clicks) ? 'ring-3 ring-orange-500' : ($clicks === 0 ? '' : 'opacity-30')">
  <div class="text-xs font-bold uppercase text-orange-600">Richiesta</div>
  <div class="font-mono" :class="{ 'opacity-30': $clicks === 4 }">h(t) = ? · v(t) = ? · K(t) = ?</div>
  <div class="font-mono text-orange-600" :class="{ 'opacity-30': $clicks === 3 }">per t = 0,5 s · 1 s · 1,5 s · 2 s</div>
</div>

<div class="rounded p-1 transition-all" :class="$clicks === 5 ? 'ring-3 ring-green-500' : ($clicks === 0 ? '' : 'opacity-30')">
  <div class="text-xs font-bold uppercase text-green-600">Risoluzione</div>
  <div class="font-mono">h = h₀ − 1/2·g·t²</div>
  <div class="font-mono">v = g·t · K = 1/2·m·v²</div>
</div>

<div class="rounded p-1 transition-all" :class="$clicks === 6 ? 'ring-3 ring-purple-500' : ($clicks === 0 ? '' : 'opacity-30')">
  <div class="text-xs font-bold uppercase text-purple-600">Risposta</div>
  <div>Dopo 1,5 s il sasso è a 8,975 m...</div>
</div>

</div>

<div style="--slidev-code-font-size: 10px; --slidev-code-line-height: 14px">

```cpp {all|3|19|6,9,12|20|7,10,13-14|21-22} {at:1}
class Caduta{
private:
    double h0, g, m;
public:
    // costruttore e setter
    double altezza(double t){
        return h0 - 0.5 * g * t * t;
    }
    double velocita(double t){
        return g * t;
    }
    double energiaCinetica(double t){
        double v = velocita(t);
        return 0.5 * m * v * v;
    }
};

int main(){
    Caduta sasso(20, 9.8, 0.5);
    for(double t = 0.5; t <= 2; t = t + 0.5){
        cout << "Dopo " << t << " s il sasso è a "
             << sasso.altezza(t) << " m" << endl;
        // ... e così per velocità ed energia cinetica
    }
    return 0;
}
```

</div>
</div>

<div class="mt-3 text-sm">
<div v-if="$clicks === 1" class="border-l-4 border-blue-500 pl-3"><b>Dati</b> → gli <b>attributi</b>: per ogni grandezza un nome e un tipo, <code>double</code></div>
<div v-if="$clicks === 2" class="border-l-4 border-blue-500 pl-3">I <b>valori</b> dei dati non stanno nella classe: li dà il <code>main</code> quando crea l'oggetto</div>
<div v-if="$clicks === 3" class="border-l-4 border-orange-500 pl-3"><b>Richiesta</b> → i <b>metodi</b>: la lettera tra parentesi diventa il <b>parametro</b>, <code>h(t)</code> → <code>altezza(double t)</code></div>
<div v-if="$clicks === 4" class="border-l-4 border-orange-500 pl-3">I <b>tempi</b> del testo non entrano nella classe: è il <code>main</code> a sceglierli, quando fa la domanda</div>
<div v-if="$clicks === 5" class="border-l-4 border-green-500 pl-3"><b>Risoluzione</b> → il corpo dei metodi: ogni formula diventa un <code>return</code></div>
<div v-if="$clicks === 6" class="border-l-4 border-purple-500 pl-3"><b>Risposta</b> → il <code>main</code>: chiama i metodi con il tempo scelto e scrive una frase completa</div>
</div>

<!--
Lo stesso schema dell'inizio, applicato al sistema fisico.
[click] Dati: m, h0 e g diventano attributi private.
[click] I loro valori arrivano dal main, con il costruttore (strada 2).
[click] Richiesta: tre incognite, tre metodi. La (t) del quaderno diventa (double t).
[click] Gli istanti del testo diventano il ciclo del main: è qui che si sceglie t.
[click] Risoluzione: le formule nei return.
[click] Risposta: il main stampa la frase completa.
Messaggio finale: per trovare attributi e metodi basta leggere il problema come alle elementari. Quello che sta nei dati diventa un attributo, quello che si chiede diventa un metodo, e la variabile da cui dipende la domanda diventa il suo parametro.
-->
